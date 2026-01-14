import React, { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, Alert } from "react-native";
import { Image } from "expo-image";
import { networkDiagnostics } from "../utils/networkDiagnostics";

export default function NetworkTest() {
  const [testResults, setTestResults] = useState([]);
  const [wasmResults, setWasmResults] = useState([]);
  const [uploadResults, setUploadResults] = useState([]);
  const [doubaoResults, setDoubaoResults] = useState([]);
  const [imageResults, setImageResults] = useState([]);
  const [testing, setTesting] = useState(false);
  const [wasmTesting, setWasmTesting] = useState(false);
  const [uploadTesting, setUploadTesting] = useState(false);
  const [doubaoTesting, setDoubaoTesting] = useState(false);
  const [imageTesting, setImageTesting] = useState(false);

  // 新增：专门的图片URL测试
  const runImageUrlTest = async () => {
    setImageTesting(true);
    setImageResults([]);

    try {
      console.log("🖼️ Starting image URL accessibility test...");

      // 1. 获取衣物数据
      const response = await fetch("/api/clothing");
      if (!response.ok) {
        throw new Error("无法获取衣物数据");
      }
      const data = await response.json();

      // 🔧 修复：安全检查数据结构
      if (!data || !Array.isArray(data.items)) {
        throw new Error("获取到的衣物数据格式不正确");
      }

      // 2. 筛选有图片的衣物 - 添加安全检查
      const itemsWithImages = data.items
        .filter((item) => {
          if (!item) return false;
          return (
            (item.processed_image_url &&
              typeof item.processed_image_url === "string") ||
            (item.image_url && typeof item.image_url === "string") ||
            (item.background_removal?.processed_image_url &&
              typeof item.background_removal.processed_image_url === "string")
          );
        })
        .slice(0, 5); // 只测试前5个

      if (itemsWithImages.length === 0) {
        Alert.alert("无测试数据", "没有找到包含图片URL的衣物");
        setImageTesting(false);
        return;
      }

      console.log(
        `🔍 Found ${itemsWithImages.length} items with images to test`,
      );

      const results = [];

      // 3. 对每个衣物的每个图片URL进行测试
      for (const item of itemsWithImages) {
        // 🔧 修复：安全检查每个item
        if (!item) continue;

        const urls = [
          { type: "抠图URL", url: item.processed_image_url },
          { type: "原图URL", url: item.image_url },
          {
            type: "背景移除URL",
            url: item.background_removal?.processed_image_url,
          },
        ].filter((u) => u.url && typeof u.url === "string");

        for (const urlInfo of urls) {
          console.log(
            `🧪 Testing ${urlInfo.type} for item ${item.id}: ${urlInfo.url}`,
          );

          const result = {
            test: `${item.name || "未命名"} - ${urlInfo.type}`,
            itemId: item.id,
            itemName: item.name || "未命名",
            urlType: urlInfo.type,
            url: urlInfo.url,
            shortUrl: urlInfo.url.substring(0, 60) + "...",
            timestamp: new Date().toLocaleTimeString(),
          };

          try {
            // 测试1: HTTP HEAD 请求
            const headResponse = await fetch(urlInfo.url, {
              method: "HEAD",
              headers: {
                Accept: "image/*",
                "Cache-Control": "no-cache",
              },
            });

            result.headStatus = headResponse.status;
            result.headOk = headResponse.ok;
            result.contentType = headResponse.headers.get("content-type");
            result.contentLength = headResponse.headers.get("content-length");

            // 测试2: 如果HEAD成功，测试实际图片加载
            if (headResponse.ok) {
              result.imageLoadTest = await testImageComponentLoad(urlInfo.url);
            }

            result.success = headResponse.ok;
            result.status = `HTTP ${headResponse.status}`;

            if (result.contentLength) {
              result.details = `大小: ${(parseInt(result.contentLength) / 1024).toFixed(1)} KB`;
              if (result.contentType) {
                result.details += `, 类型: ${result.contentType}`;
              }
            }

            if (result.imageLoadTest) {
              result.details += `, 组件加载: ${result.imageLoadTest}`;
            }
          } catch (error) {
            console.error(`❌ Image URL test failed for ${item.id}:`, error);
            result.success = false;
            // 🔧 修复：安全访问error.message
            result.error =
              error && error.message
                ? error.message
                : error
                  ? error.toString()
                  : "未知错误";
            result.status = "网络错误";
          }

          results.push(result);

          // 实时更新结果显示
          setImageResults([...results]);

          // 避免请求过于频繁
          await new Promise((resolve) => setTimeout(resolve, 300));
        }
      }

      // 4. 显示总结
      const successful = results.filter((r) => r.success).length;
      const failed = results.filter((r) => !r.success).length;

      Alert.alert(
        "图片URL测试完成",
        `✅ 成功: ${successful} 个\n❌ 失败: ${failed} 个\n\n请查看详细结果找出问题。`,
        [{ text: "确定" }],
      );
    } catch (error) {
      console.error("❌ Image URL test failed:", error);
      // 🔧 修复：安全访问error.message
      const errorMessage =
        error && error.message ? error.message : "图片URL测试发生未知错误";
      Alert.alert("图片URL测试失败", errorMessage);
    } finally {
      setImageTesting(false);
    }
  };

  // 测试expo-image组件是否能加载图片
  const testImageComponentLoad = (url) => {
    return new Promise((resolve) => {
      let resolved = false;

      // 设置超时
      const timeout = setTimeout(() => {
        if (!resolved) {
          resolved = true;
          resolve("超时");
        }
      }, 8000);

      // 创建一个隐藏的Image组件进行测试
      const testLoad = () => {
        try {
          // 这是一个简化的测试，实际的expo-image加载测试比较复杂
          // 我们通过其他方式来验证
          fetch(url, { method: "GET", headers: { Range: "bytes=0-1023" } })
            .then((response) => {
              if (!resolved) {
                resolved = true;
                clearTimeout(timeout);
                if (response.ok) {
                  resolve("成功");
                } else {
                  resolve(`失败(${response.status})`);
                }
              }
            })
            .catch((error) => {
              if (!resolved) {
                resolved = true;
                clearTimeout(timeout);
                // 🔧 修复：安全访问error.message
                const errorMsg =
                  error && error.message
                    ? error.message.substring(0, 20)
                    : "未知错误";
                resolve(`错误: ${errorMsg}`);
              }
            });
        } catch (error) {
          if (!resolved) {
            resolved = true;
            clearTimeout(timeout);
            // 🔧 修复：安全访问error.message
            const errorMsg =
              error && error.message
                ? error.message.substring(0, 20)
                : "未知异常";
            resolve(`异常: ${errorMsg}`);
          }
        }
      };

      testLoad();
    });
  };

  const runNetworkTest = async () => {
    setTesting(true);
    setTestResults([]);

    try {
      console.log("🔍 Starting manual network test...");
      networkDiagnostics.logEnvironmentInfo();

      const results = await networkDiagnostics.testConnection();
      setTestResults(results);

      const failedTests = results.filter((r) => !r.success);
      if (failedTests.length > 0) {
        Alert.alert(
          "网络测试完成",
          `${failedTests.length} 个测试失败。请查看详细结果。`,
        );
      } else {
        Alert.alert("网络测试完成", "所有测试通过！");
      }
    } catch (error) {
      console.error("❌ Network test failed:", error);
      // 🔧 修复：安全访问error.message
      const errorMessage =
        error && error.message ? error.message : "网络测试发生未知错误";
      Alert.alert("测试失败", errorMessage);
    } finally {
      setTesting(false);
    }
  };

  const runWasmTest = async () => {
    setWasmTesting(true);
    setWasmResults([]);

    try {
      console.log("🔍 Starting WASM diagnostics...");
      networkDiagnostics.logEnvironmentInfo();

      const results = await networkDiagnostics.testWasmIssues();
      setWasmResults(results);

      const failedTests = results.filter((r) => !r.success);
      if (failedTests.length > 0) {
        Alert.alert(
          "WASM 诊断完成",
          `发现 ${failedTests.length} 个潜在问题。请查看详细结果。`,
        );
      } else {
        Alert.alert("WASM 诊断完成", "未发现明显问题！");
      }
    } catch (error) {
      console.error("❌ WASM test failed:", error);
      // 🔧 修复：安全访问error.message
      const errorMessage =
        error && error.message ? error.message : "WASM测试发生未知错误";
      Alert.alert("WASM 测试失败", errorMessage);
    } finally {
      setWasmTesting(false);
    }
  };

  const runUploadTest = async () => {
    setUploadTesting(true);
    setUploadResults([]);

    try {
      console.log("📤 Starting upload connectivity test...");
      networkDiagnostics.logEnvironmentInfo();

      const results = await networkDiagnostics.testUploadConnectivity();
      setUploadResults(results.tests);

      const summary = results.summary;
      const statusEmoji =
        summary.overallStatus === "healthy"
          ? "✅"
          : summary.overallStatus === "critical"
            ? "❌"
            : "⚠️";

      Alert.alert(
        "上传连接测试完成",
        `${statusEmoji} 测试状态: ${summary.overallStatus}\n通过测试: ${summary.passedTests}/${summary.totalTests}\n\n📋 建议:\n${summary.recommendations.join("\n")}`,
      );
    } catch (error) {
      console.error("❌ Upload test failed:", error);
      // 🔧 修复：安全访问error.message
      const errorMessage =
        error && error.message ? error.message : "上传测试发生未知错误";
      Alert.alert("上传测试失败", errorMessage);
    } finally {
      setUploadTesting(false);
    }
  };

  // 新增：专门的 Doubao API 测试
  const runDoubaoApiTest = async () => {
    setDoubaoTesting(true);
    setDoubaoResults([]);

    const tests = [
      {
        name: "Doubao API 连接测试",
        test: async () => {
          const response = await fetch("/api/doubao-test");
          const data = await response.json();
          if (!response.ok) {
            // 🔧 修复：安全访问data.error
            const errorMsg =
              data && data.error ? data.error : response.statusText;
            throw new Error(`HTTP ${response.status}: ${errorMsg}`);
          }
          return data;
        },
      },
      {
        name: "视频生成API端点测试",
        test: async () => {
          const response = await fetch("/api/video-generation", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              userPhotoUrl:
                "https://via.placeholder.com/400x600/cccccc/666666?text=Test+Person",
              clothingItems: [
                {
                  id: 1,
                  name: "测试衣物",
                  image_url:
                    "https://via.placeholder.com/300x400/ffcccc/ff6666?text=Test+Clothing",
                  category: "上衣",
                },
              ],
              prompt: "简单的试衣测试视频，展示人物穿着衣物",
              options: {
                ratio: "9:16",
                resolution: "720p",
                duration: 6,
                framerate: 24,
                watermark: false,
              },
            }),
          });

          const data = await response.json();
          if (!response.ok) {
            // 🔧 修复：安全访问data属性
            const errorMsg =
              data && (data.error || data.message)
                ? data.error || data.message
                : response.statusText;
            throw new Error(`HTTP ${response.status}: ${errorMsg}`);
          }
          return data;
        },
      },
    ];

    const results = [];

    for (const test of tests) {
      try {
        console.log(`🔍 开始测试: ${test.name}`);
        const startTime = Date.now();

        const result = await test.test();
        const endTime = Date.now();

        results.push({
          test: test.name,
          success: true,
          status: "成功",
          responseTime: `${endTime - startTime}ms`,
          details: JSON.stringify(result, null, 2).substring(0, 300) + "...",
          data: result,
        });

        console.log(`✅ ${test.name} 测试成功`);
      } catch (error) {
        console.error(`❌ ${test.name} 测试失败:`, error);
        // 🔧 修复：安全访问error属性
        const errorMessage =
          error && error.message ? error.message : "未知错误";
        const errorType =
          error && error.constructor && error.constructor.name
            ? error.constructor.name
            : "Error";

        results.push({
          test: test.name,
          success: false,
          status: "失败",
          error: errorMessage,
          errorType: errorType,
          details: `错误详情: ${errorMessage}`,
        });
      }
    }

    setDoubaoResults(results);

    const failedTests = results.filter((r) => !r.success);
    if (failedTests.length > 0) {
      Alert.alert(
        "Doubao API 测试完成",
        `${failedTests.length} 个测试失败。请查看详细结果。`,
      );
    } else {
      Alert.alert(
        "Doubao API 测试完成",
        "✅ 所有测试通过！视频生成API可以正常工作。",
      );
    }

    setDoubaoTesting(false);
  };

  const renderTestResult = (result, index) => (
    <View
      key={index}
      style={{
        backgroundColor: "white",
        padding: 15,
        marginBottom: 10,
        borderRadius: 10,
        borderLeftWidth: 4,
        borderLeftColor: result.success ? "#4CAF50" : "#F44336",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
      }}
    >
      <Text style={{ fontSize: 16, fontWeight: "600", marginBottom: 5 }}>
        {result.test}
      </Text>
      <Text
        style={{
          color: result.success ? "#4CAF50" : "#F44336",
          marginBottom: 5,
          fontWeight: "500",
        }}
      >
        状态: {result.success ? "✅ 成功" : "❌ 失败"}
      </Text>
      {result.status && (
        <Text style={{ color: "#666", marginBottom: 5 }}>
          HTTP状态: {result.status}
        </Text>
      )}
      {result.responseTime && (
        <Text style={{ color: "#666", marginBottom: 5 }}>
          响应时间: {result.responseTime}
        </Text>
      )}
      {result.details && (
        <Text style={{ color: "#666", marginBottom: 5, fontSize: 12 }}>
          详情: {result.details}
        </Text>
      )}
      {result.url && (
        <Text style={{ color: "#666", marginBottom: 5, fontSize: 12 }}>
          URL: {result.url}
        </Text>
      )}
      {result.error && (
        <Text style={{ color: "#F44336", fontSize: 12 }}>
          错误: {result.error}
        </Text>
      )}
      {result.errorType && (
        <Text style={{ color: "#F44336", fontSize: 10 }}>
          错误类型: {result.errorType}
        </Text>
      )}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#f8fafc" }}>
      {/* 头部标题区 - 进一步压缩高度 */}
      <View
        style={{
          backgroundColor: "white",
          paddingHorizontal: 20,
          paddingVertical: 8,
          borderBottomWidth: 1,
          borderBottomColor: "#e2e8f0",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.05,
          shadowRadius: 3,
          elevation: 2,
        }}
      >
        <Text
          style={{
            fontSize: 18,
            fontWeight: "bold",
            textAlign: "center",
            color: "#1e293b",
          }}
        >
          网络连接诊断
        </Text>
      </View>

      {/* 按钮区域 - 更紧凑的布局 */}
      <View
        style={{
          backgroundColor: "white",
          paddingHorizontal: 15,
          paddingVertical: 8,
          marginHorizontal: 10,
          marginTop: 6,
          borderRadius: 12,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.05,
          shadowRadius: 3,
          elevation: 2,
        }}
      >
        {/* 第一行按钮 */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 6,
          }}
        >
          <TouchableOpacity
            onPress={runNetworkTest}
            disabled={testing}
            style={{
              backgroundColor: testing ? "#cbd5e1" : "#3b82f6",
              paddingHorizontal: 10,
              paddingVertical: 8,
              borderRadius: 8,
              flex: 0.48,
            }}
          >
            <Text
              style={{
                color: "white",
                textAlign: "center",
                fontSize: 12,
                fontWeight: "600",
              }}
            >
              {testing ? "测试中..." : "🔍 基础网络"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={runUploadTest}
            disabled={uploadTesting}
            style={{
              backgroundColor: uploadTesting ? "#cbd5e1" : "#10b981",
              paddingHorizontal: 10,
              paddingVertical: 8,
              borderRadius: 8,
              flex: 0.48,
            }}
          >
            <Text
              style={{
                color: "white",
                textAlign: "center",
                fontSize: 12,
                fontWeight: "600",
              }}
            >
              {uploadTesting ? "上传测试中..." : "📤 上传连接"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* 第二行按钮 */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 6,
          }}
        >
          <TouchableOpacity
            onPress={runImageUrlTest}
            disabled={imageTesting}
            style={{
              backgroundColor: imageTesting ? "#cbd5e1" : "#059669",
              paddingHorizontal: 10,
              paddingVertical: 8,
              borderRadius: 8,
              flex: 0.48,
            }}
          >
            <Text
              style={{
                color: "white",
                textAlign: "center",
                fontSize: 12,
                fontWeight: "600",
              }}
            >
              {imageTesting ? "图片测试中..." : "🖼️ 图片URL"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={runDoubaoApiTest}
            disabled={doubaoTesting}
            style={{
              backgroundColor: doubaoTesting ? "#cbd5e1" : "#8b5cf6",
              paddingHorizontal: 10,
              paddingVertical: 8,
              borderRadius: 8,
              flex: 0.48,
            }}
          >
            <Text
              style={{
                color: "white",
                textAlign: "center",
                fontSize: 12,
                fontWeight: "600",
              }}
            >
              {doubaoTesting ? "视频测试中..." : "🎬 视频生成"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* WASM测试按钮 */}
        <TouchableOpacity
          onPress={runWasmTest}
          disabled={wasmTesting}
          style={{
            backgroundColor: wasmTesting ? "#cbd5e1" : "#f59e0b",
            paddingHorizontal: 10,
            paddingVertical: 8,
            borderRadius: 8,
            width: "100%",
          }}
        >
          <Text
            style={{
              color: "white",
              textAlign: "center",
              fontSize: 12,
              fontWeight: "600",
            }}
          >
            {wasmTesting ? "诊断中..." : "⚡ WASM 错误诊断"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* 测试结果显示区域 - 显著扩大，占用剩余所有空间 */}
      <View
        style={{
          flex: 1,
          marginHorizontal: 10,
          marginTop: 6,
          marginBottom: 6,
          backgroundColor: "white",
          borderRadius: 12,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.05,
          shadowRadius: 4,
          elevation: 3,
        }}
      >
        <View
          style={{
            paddingHorizontal: 15,
            paddingVertical: 10,
            borderBottomWidth: 1,
            borderBottomColor: "#e2e8f0",
          }}
        >
          <Text
            style={{
              fontSize: 15,
              fontWeight: "600",
              color: "#1e293b",
            }}
          >
            📊 测试结果
          </Text>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 15, paddingBottom: 20 }}
          showsVerticalScrollIndicator={true}
        >
          {/* 图片URL测试结果 */}
          {imageResults.length > 0 && (
            <>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "bold",
                  marginBottom: 12,
                  color: "#059669",
                  paddingLeft: 4,
                }}
              >
                🖼️ 图片URL测试结果
              </Text>
              {imageResults.map(renderTestResult)}
              <View style={{ height: 16 }} />
            </>
          )}

          {/* Doubao API 测试结果 */}
          {doubaoResults.length > 0 && (
            <>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "bold",
                  marginBottom: 12,
                  color: "#8b5cf6",
                  paddingLeft: 4,
                }}
              >
                🎬 Doubao API 测试结果
              </Text>
              {doubaoResults.map(renderTestResult)}
              <View style={{ height: 16 }} />
            </>
          )}

          {/* 上传测试结果 */}
          {uploadResults.length > 0 && (
            <>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "bold",
                  marginBottom: 12,
                  color: "#10b981",
                  paddingLeft: 4,
                }}
              >
                📤 上传连接测试结果
              </Text>
              {uploadResults.map(renderTestResult)}
              <View style={{ height: 16 }} />
            </>
          )}

          {/* WASM 测试结果 */}
          {wasmResults.length > 0 && (
            <>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "bold",
                  marginBottom: 12,
                  color: "#f59e0b",
                  paddingLeft: 4,
                }}
              >
                🔧 WASM 诊断结果
              </Text>
              {wasmResults.map(renderTestResult)}
              <View style={{ height: 16 }} />
            </>
          )}

          {/* 基础网络测试结果 */}
          {testResults.length > 0 && (
            <>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "bold",
                  marginBottom: 12,
                  color: "#3b82f6",
                  paddingLeft: 4,
                }}
              >
                🌐 网络测试结果
              </Text>
              {testResults.map(renderTestResult)}
            </>
          )}

          {/* 空状态提示 */}
          {testResults.length === 0 &&
            wasmResults.length === 0 &&
            uploadResults.length === 0 &&
            doubaoResults.length === 0 &&
            imageResults.length === 0 && (
              <View
                style={{
                  flex: 1,
                  justifyContent: "center",
                  alignItems: "center",
                  paddingVertical: 40,
                }}
              >
                <Text
                  style={{
                    fontSize: 16,
                    color: "#64748b",
                    textAlign: "center",
                    marginBottom: 8,
                  }}
                >
                  📋 选择上方测试按钮开始诊断
                </Text>
                <Text
                  style={{
                    fontSize: 14,
                    color: "#94a3b8",
                    textAlign: "center",
                  }}
                >
                  测试结果将在此处显示
                </Text>
              </View>
            )}
        </ScrollView>
      </View>

      {/* 底部信息区域 - 压缩高度 */}
      <View
        style={{
          marginHorizontal: 10,
          marginBottom: 8,
        }}
      >
        {/* 环境信息 */}
        <View
          style={{
            backgroundColor: "white",
            paddingHorizontal: 15,
            paddingVertical: 12,
            borderRadius: 10,
            marginBottom: 8,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 3,
            elevation: 2,
          }}
        >
          <Text
            style={{
              fontSize: 13,
              fontWeight: "600",
              marginBottom: 8,
              color: "#1e293b",
            }}
          >
            🔍 环境信息:
          </Text>
          <Text style={{ fontSize: 11, color: "#64748b", marginBottom: 3 }}>
            UPLOADCARE_KEY:{" "}
            {process.env.EXPO_PUBLIC_UPLOADCARE_PUBLIC_KEY
              ? "✅ 已配置"
              : "❌ 未配置"}
          </Text>
          <Text style={{ fontSize: 11, color: "#64748b", marginBottom: 3 }}>
            NODE_ENV: {process.env.NODE_ENV || "未设置"}
          </Text>
          <Text style={{ fontSize: 11, color: "#64748b" }}>
            WebAssembly:{" "}
            {typeof WebAssembly !== "undefined" ? "✅ 支持" : "❌ 不支持"}
          </Text>
        </View>

        {/* 错误解决建议 */}
        <View
          style={{
            backgroundColor: "#fefce8",
            paddingHorizontal: 15,
            paddingVertical: 12,
            borderRadius: 10,
            borderLeftWidth: 4,
            borderLeftColor: "#eab308",
          }}
        >
          <Text
            style={{
              fontSize: 13,
              fontWeight: "600",
              marginBottom: 6,
              color: "#a16207",
            }}
          >
            💡 上传失败常见解决方案:
          </Text>
          <Text style={{ fontSize: 11, color: "#a16207", marginBottom: 2 }}>
            • 点击"📤 上传连接"获取详细诊断
          </Text>
          <Text style={{ fontSize: 11, color: "#a16207", marginBottom: 2 }}>
            • 检查 Uploadcare API 密钥配置
          </Text>
          <Text style={{ fontSize: 11, color: "#a16207", marginBottom: 2 }}>
            • 尝试切换网络环境（WiFi/移动数据）
          </Text>
          <Text style={{ fontSize: 11, color: "#a16207" }}>
            • 重启应用程序和开发服务器
          </Text>
        </View>
      </View>
    </View>
  );
}
