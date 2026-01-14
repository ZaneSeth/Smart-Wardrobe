"use client";

import { useState } from "react";

export default function TestSmartBackgroundPage() {
  const [testResult, setTestResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [backgroundRemovalResult, setBackgroundRemovalResult] = useState(null);
  const [smartBackgroundResult, setSmartBackgroundResult] = useState(null);

  // 测试用例
  const testCases = [
    {
      name: "黑色T恤",
      color: "黑色",
      category: "上衣",
      expected_bg: "#FEFEFE", // 深色衣物应该用淡白色背景
      expected_desc: "深色衣物 → 淡白色背景",
    },
    {
      name: "白色衬衫",
      color: "白色",
      category: "上衣",
      expected_bg: "#F8F9FA", // 浅色衣物应该用淡灰色背景
      expected_desc: "浅色衣物 → 淡灰色背景",
    },
    {
      name: "深蓝色牛仔裤",
      color: "深蓝色",
      category: "下装",
      expected_bg: "#FEFEFE", // 深色衣物应该用淡白色背景
      expected_desc: "深色衣物 → 淡白色背景",
    },
    {
      name: "浅粉色连衣裙",
      color: "浅粉色",
      category: "连衣裙",
      expected_bg: "#F8F9FA", // 浅色衣物应该用淡灰色背景
      expected_desc: "浅色衣物 → 淡灰色背景",
    },
    {
      name: "深灰色外套",
      color: "深灰色",
      category: "外套",
      expected_bg: "#FEFEFE", // 深色衣物应该用淡白色背景
      expected_desc: "深色衣物 → 淡白色背景",
    },
    {
      name: "淡黄色T恤",
      color: "淡黄色",
      category: "上衣",
      expected_bg: "#F8F9FA", // 浅色衣物应该用淡灰色背景
      expected_desc: "浅色衣物 → 淡灰色背景",
    },
  ];

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      setSelectedImage(e.target.result);
      setBackgroundRemovalResult(null);
      setSmartBackgroundResult(null);
    };
    reader.readAsDataURL(file);
  };

  const testBackgroundRemoval = async () => {
    if (!selectedImage) {
      alert("请先选择图片");
      return;
    }

    setLoading(true);
    setTestResult(null);

    try {
      console.log("🧪 开始测试Remove.bg背景移除...");

      const response = await fetch("/api/removebg", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: selectedImage,
          size: "auto",
        }),
      });

      const result = await response.json();
      console.log("📊 Remove.bg结果:", result);

      if (result.success) {
        setBackgroundRemovalResult(result);
        setTestResult({
          status: "✅ Remove.bg测试成功",
          details: `处理时间: ${result.analysis?.processing_time || "未知"}秒`,
          data: result,
        });
      } else {
        setTestResult({
          status: "❌ Remove.bg测试失败",
          details: result.error || "未知错误",
          data: result,
        });
      }
    } catch (error) {
      console.error("❌ 测试失败:", error);
      setTestResult({
        status: "❌ 测试出错",
        details: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const testSmartBackground = async (clothingInfo) => {
    if (!backgroundRemovalResult) {
      alert("请先完成背景移除测试");
      return;
    }

    setLoading(true);

    try {
      console.log("🎨 开始测试智能背景添加...");

      const response = await fetch("/api/clothing/segment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: selectedImage,
          processing_type: "rembg",
          clothing_info: clothingInfo,
          options: {
            add_smart_background: true,
            size: "auto",
          },
        }),
      });

      const result = await response.json();
      console.log("🎨 智能背景结果:", result);

      if (result.success) {
        setSmartBackgroundResult(result);
        setTestResult({
          status: "✅ 智能背景测试成功",
          details: `背景色: ${result.smart_background?.background_color}\n原因: ${result.smart_background?.reasoning}`,
          data: result,
        });
      } else {
        setTestResult({
          status: "❌ 智能背景测试失败",
          details: result.error || "未知错误",
          data: result,
        });
      }
    } catch (error) {
      console.error("❌ 智能背景测试失败:", error);
      setTestResult({
        status: "❌ 智能背景测试出错",
        details: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const testQuickColorAnalysis = async (clothingInfo) => {
    setLoading(true);

    try {
      console.log("⚡ 开始快速颜色分析测试:", clothingInfo);

      // 创建一个1x1透明像素的测试图片
      const testImage =
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

      const response = await fetch("/api/clothing/segment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: testImage,
          processing_type: "ai_simulation", // 使用模拟处理，避免实际抠图
          clothing_info: clothingInfo,
          options: {
            add_smart_background: true,
            quick_analysis: true, // 快速分析模式
          },
        }),
      });

      const result = await response.json();
      console.log("⚡ 快速分析结果:", result);

      if (result.success || result.analysis) {
        // 检查背景色是否符合预期
        const actualBg = result.analysis?.smart_background?.background_color;
        const expectedBg = clothingInfo.expected_bg;
        const isCorrect = actualBg === expectedBg;

        setTestResult({
          status: isCorrect
            ? "✅ 快速分析成功"
            : "⚠️ 快速分析完成（背景色不符预期）",
          details:
            `衣物: ${clothingInfo.name} (${clothingInfo.color})\n` +
            `实际背景色: ${actualBg}\n` +
            `预期背景色: ${expectedBg}\n` +
            `结果: ${isCorrect ? "✅ 符合预期" : "❌ 不符预期"}\n` +
            `分析原因: ${result.analysis?.smart_background?.background_reason || "无"}`,
          data: result,
        });

        // 显示简化的结果
        setSmartBackgroundResult({
          smart_background: result.analysis?.smart_background,
          analysis: result.analysis,
        });
      } else {
        setTestResult({
          status: "❌ 快速分析失败",
          details: result.error || "未知错误",
          data: result,
        });
      }
    } catch (error) {
      console.error("❌ 快速分析失败:", error);
      setTestResult({
        status: "❌ 快速分析出错",
        details: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">
            🧪 智能背景功能测试
          </h1>

          {/* 快速智能背景分析测试 */}
          <div className="mb-8 p-6 bg-blue-50 rounded-lg border border-blue-200">
            <h3 className="text-lg font-semibold mb-4 text-blue-800">
              ⚡ 快速智能背景分析测试
            </h3>
            <p className="text-sm text-blue-600 mb-4">
              无需上传图片，直接测试颜色分析逻辑：深色衣物→淡白色背景，浅色衣物→淡灰色背景
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {testCases.map((testCase, index) => (
                <div key={`quick-${index}`} className="text-center">
                  <button
                    onClick={() => testQuickColorAnalysis(testCase)}
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white text-sm font-medium py-2 px-3 rounded transition-colors mb-2"
                  >
                    {testCase.name}
                  </button>
                  <div className="text-xs text-gray-600">
                    <div>预期: {testCase.expected_desc}</div>
                    <div className="flex items-center justify-center mt-1">
                      <span
                        className="inline-block w-4 h-4 border border-gray-300 rounded mr-1"
                        style={{ backgroundColor: testCase.expected_bg }}
                      ></span>
                      <span>{testCase.expected_bg}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 分割线 */}
          <div className="border-t border-gray-200 mb-8">
            <h2 className="text-xl font-semibold text-gray-700 mt-8 mb-4">
              📷 完整抠图+智能背景测试
            </h2>
          </div>

          {/* 文件上传 */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              📷 选择测试图片
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>

          {/* 预览图片 */}
          {selectedImage && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-4">📷 原始图片</h3>
              <img
                src={selectedImage}
                alt="原始图片"
                className="max-w-xs rounded border"
              />
            </div>
          )}

          {/* 测试按钮 */}
          <div className="space-y-4 mb-8">
            <button
              onClick={testBackgroundRemoval}
              disabled={!selectedImage || loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 px-6 rounded-lg transition-colors"
            >
              {loading ? "🔄 测试中..." : "🎯 1. 测试Remove.bg背景移除"}
            </button>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {testCases.map((testCase, index) => (
                <button
                  key={index}
                  onClick={() => testSmartBackground(testCase)}
                  disabled={!backgroundRemovalResult || loading}
                  className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-3 px-6 rounded-lg transition-colors"
                >
                  🎨 测试: {testCase.name}
                </button>
              ))}
            </div>
          </div>

          {/* 测试结果 */}
          {testResult && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-4">📊 测试结果</h3>
              <div
                className={`p-4 rounded border-l-4 ${
                  testResult.status.includes("✅")
                    ? "bg-green-50 border-green-500 text-green-700"
                    : "bg-red-50 border-red-500 text-red-700"
                }`}
              >
                <div className="font-semibold mb-2">{testResult.status}</div>
                <div className="whitespace-pre-line">{testResult.details}</div>
                {testResult.data && (
                  <details className="mt-4">
                    <summary className="cursor-pointer text-sm font-medium">
                      🔍 详细数据
                    </summary>
                    <pre className="mt-2 text-xs bg-gray-100 p-2 rounded overflow-auto">
                      {JSON.stringify(testResult.data, null, 2)}
                    </pre>
                  </details>
                )}
              </div>
            </div>
          )}

          {/* 背景移除结果 */}
          {backgroundRemovalResult && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-4">🎯 抠图结果</h3>
              {backgroundRemovalResult.segmented_image_url && (
                <img
                  src={backgroundRemovalResult.segmented_image_url}
                  alt="抠图结果"
                  className="max-w-xs rounded border"
                />
              )}
            </div>
          )}

          {/* 智能背景结果 */}
          {smartBackgroundResult && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-4">🎨 智能背景结果</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {smartBackgroundResult.mask_image_url && (
                  <div>
                    <h4 className="text-sm font-medium mb-2">透明抠图</h4>
                    <img
                      src={smartBackgroundResult.mask_image_url}
                      alt="透明抠图"
                      className="max-w-full rounded border bg-gray-100"
                    />
                  </div>
                )}
                {smartBackgroundResult.segmented_image_url && (
                  <div>
                    <h4 className="text-sm font-medium mb-2">
                      带智能背景
                      {smartBackgroundResult.smart_background
                        ?.background_color && (
                        <span
                          className="inline-block w-4 h-4 ml-2 rounded"
                          style={{
                            backgroundColor:
                              smartBackgroundResult.smart_background
                                .background_color,
                          }}
                        ></span>
                      )}
                    </h4>
                    <img
                      src={smartBackgroundResult.segmented_image_url}
                      alt="智能背景结果"
                      className="max-w-full rounded border"
                    />
                  </div>
                )}
              </div>

              {smartBackgroundResult.smart_background && (
                <div className="mt-4 p-4 bg-gray-50 rounded">
                  <h4 className="text-sm font-semibold mb-2">
                    🧠 智能分析详情
                  </h4>
                  <ul className="text-sm space-y-1">
                    <li>
                      <strong>背景色:</strong>{" "}
                      {smartBackgroundResult.smart_background.background_color}
                    </li>
                    <li>
                      <strong>分析原因:</strong>{" "}
                      {smartBackgroundResult.smart_background.reasoning}
                    </li>
                    <li>
                      <strong>处理时间:</strong>{" "}
                      {smartBackgroundResult.smart_background.processing_time}秒
                    </li>
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* API状态检查 */}
          <div className="border-t pt-8">
            <h3 className="text-lg font-semibold mb-4">🔧 API状态</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <APIStatusChecker name="Remove.bg API" endpoint="/api/removebg" />
              <APIStatusChecker
                name="智能抠图API"
                endpoint="/api/clothing/segment"
              />
              <APIStatusChecker
                name="背景添加API"
                endpoint="/api/add-background"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function APIStatusChecker({ name, endpoint }) {
  const [status, setStatus] = useState("未检查");
  const [loading, setLoading] = useState(false);

  const checkAPI = async () => {
    setLoading(true);
    try {
      const response = await fetch(endpoint, {
        method: "GET",
      });
      const result = await response.json();

      if (response.ok) {
        setStatus("✅ 正常");
      } else {
        setStatus("❌ 异常");
      }
    } catch (error) {
      setStatus("❌ 错误");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 border rounded">
      <h4 className="font-semibold mb-2">{name}</h4>
      <div className="text-sm mb-2">状态: {status}</div>
      <button
        onClick={checkAPI}
        disabled={loading}
        className="text-xs bg-gray-200 hover:bg-gray-300 px-2 py-1 rounded"
      >
        {loading ? "检查中..." : "检查状态"}
      </button>
    </div>
  );
}
