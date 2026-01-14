"use client";

import { useState, useRef } from "react";

export default function TestProcessedImageUpload() {
  const [testResults, setTestResults] = useState({});
  const [loading, setLoading] = useState({});
  const [originalImage, setOriginalImage] = useState(null);
  const [processedImage, setProcessedImage] = useState(null);
  const [originalPreview, setOriginalPreview] = useState("");
  const [processedPreview, setProcessedPreview] = useState("");
  const fileInputRef = useRef();

  // 处理原图上传
  const handleOriginalImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setOriginalImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setOriginalPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // 处理抠图上传
  const handleProcessedImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProcessedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setProcessedPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // 测试API端点
  const testEndpoint = async (testName, url, options = {}) => {
    setLoading((prev) => ({ ...prev, [testName]: true }));

    try {
      console.log(`🧪 Testing ${testName}:`, url, options);
      const startTime = performance.now();

      const response = await fetch(url, {
        method: options.method || "GET",
        headers: options.headers || {},
        body: options.body || null,
      });

      const endTime = performance.now();
      const duration = Math.round(endTime - startTime);

      let result;
      try {
        result = await response.json();
      } catch {
        result = { rawResponse: await response.text() };
      }

      setTestResults((prev) => ({
        ...prev,
        [testName]: {
          success: response.ok,
          status: response.status,
          data: result,
          duration: `${duration}ms`,
          timestamp: new Date().toLocaleTimeString(),
        },
      }));

      console.log(`✅ ${testName} result:`, result);
    } catch (error) {
      console.error(`❌ ${testName} error:`, error);

      setTestResults((prev) => ({
        ...prev,
        [testName]: {
          success: false,
          error: error.message,
          timestamp: new Date().toLocaleTimeString(),
        },
      }));
    } finally {
      setLoading((prev) => ({ ...prev, [testName]: false }));
    }
  };

  // 生成模拟抠图（简单的背景移除）
  const generateMockProcessedImage = async () => {
    if (!originalImage) {
      alert("请先选择原图！");
      return;
    }

    setLoading((prev) => ({ ...prev, generate_processed: true }));

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64Image = e.target.result;

        await testEndpoint("generate_processed", "/api/clothing/segment", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            image_url: base64Image,
            processing_type: "rembg",
            options: {
              model: "isnet-general-use",
            },
          }),
        });

        // 如果成功，将结果设为processed image
        const result = testResults.generate_processed;
        if (result?.success && result?.data?.segmented_image_url) {
          setProcessedPreview(result.data.segmented_image_url);

          // 将URL转换为File对象以便测试上传
          try {
            const response = await fetch(result.data.segmented_image_url);
            const blob = await response.blob();
            const file = new File([blob], "processed-image.png", {
              type: "image/png",
            });
            setProcessedImage(file);
          } catch (error) {
            console.warn(
              "Failed to convert processed image URL to file:",
              error,
            );
          }
        }
      };
      reader.readAsDataURL(originalImage);
    } catch (error) {
      console.error("生成抠图失败:", error);
    } finally {
      setLoading((prev) => ({ ...prev, generate_processed: false }));
    }
  };

  // 测试不同的上传策略
  const testUploadStrategy = async (strategy) => {
    if (!processedImage) {
      alert("请先选择或生成抠图！");
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64Image = e.target.result;

      let uploadConfig;
      switch (strategy) {
        case "no_compression":
          uploadConfig = {
            enabled: false,
            reason: "no-compression-test",
          };
          break;
        case "high_quality":
          uploadConfig = {
            enabled: true,
            maxSizeKB: 1024,
            preserveQuality: true,
            reason: "high-quality-1mb-test",
          };
          break;
        case "standard":
          uploadConfig = {
            enabled: true,
            maxSizeKB: 512,
            preserveQuality: false,
            reason: "standard-512kb-test",
          };
          break;
        case "aggressive":
          uploadConfig = {
            enabled: true,
            maxSizeKB: 256,
            preserveQuality: false,
            reason: "aggressive-256kb-test",
          };
          break;
        case "ultra":
          uploadConfig = {
            enabled: true,
            maxSizeKB: 128,
            preserveQuality: false,
            reason: "ultra-128kb-test",
          };
          break;
      }

      await testEndpoint(`upload_${strategy}`, "/api/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          base64: base64Image,
          type: processedImage.type || "image/png",
          name: `processed-${strategy}-${Date.now()}.png`,
          compressionConfig: uploadConfig,
          metadata: {
            source: "processed-image-test",
            strategy: strategy,
            originalSize: Math.round(processedImage.size / 1024) + "KB",
          },
        }),
      });
    };
    reader.readAsDataURL(processedImage);
  };

  // 测试完整的衣物保存流程
  const testFullClothingSave = async () => {
    if (!originalImage || !processedImage) {
      alert("请准备原图和抠图！");
      return;
    }

    setLoading((prev) => ({ ...prev, full_save: true }));

    try {
      // 模拟完整的衣物保存流程
      const originalReader = new FileReader();
      originalReader.onload = async (e) => {
        const originalBase64 = e.target.result;

        const processedReader = new FileReader();
        processedReader.onload = async (e) => {
          const processedBase64 = e.target.result;

          // 1. 上传原图
          console.log("📤 上传原图...");
          const originalUploadResponse = await fetch("/api/upload", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              base64: originalBase64,
              type: "image/jpeg",
              name: `original-${Date.now()}.jpg`,
              compressionConfig: {
                enabled: false,
                reason: "original-image-preserve-quality",
              },
            }),
          });

          const originalUploadResult = await originalUploadResponse.json();

          // 2. 上传抠图（使用多层压缩策略）
          console.log("📤 上传抠图...");
          let processedUploadResult = null;
          let uploadError = null;

          const strategies = [
            { maxSizeKB: 1024, preserveQuality: true, name: "高质量1MB" },
            { maxSizeKB: 512, preserveQuality: false, name: "标准512KB" },
            { maxSizeKB: 256, preserveQuality: false, name: "激进256KB" },
            { maxSizeKB: 128, preserveQuality: false, name: "极致128KB" },
          ];

          for (const strategy of strategies) {
            try {
              console.log(`🔄 尝试策略: ${strategy.name}`);
              const response = await fetch("/api/upload", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  base64: processedBase64,
                  type: "image/png",
                  name: `processed-${strategy.maxSizeKB}kb-${Date.now()}.png`,
                  compressionConfig: {
                    enabled: true,
                    maxSizeKB: strategy.maxSizeKB,
                    preserveQuality: strategy.preserveQuality,
                    reason: `processed-image-${strategy.name}-test`,
                  },
                }),
              });

              if (response.ok) {
                processedUploadResult = await response.json();
                console.log(`✅ ${strategy.name} 上传成功`);
                break;
              } else {
                const errorText = await response.text();
                console.warn(`⚠️ ${strategy.name} 失败:`, errorText);
                uploadError = errorText;
              }
            } catch (error) {
              console.warn(`⚠️ ${strategy.name} 异常:`, error.message);
              uploadError = error.message;
            }
          }

          // 3. 保存到数据库
          if (originalUploadResult.success) {
            console.log("💾 保存到数据库...");
            const clothingData = {
              name: `测试衣物_${new Date().toLocaleTimeString()}`,
              category_id: 1, // 假设分类ID
              image_url: originalUploadResult.url,
              background_removal_applied: !!processedUploadResult?.success,
              processed_image_url: processedUploadResult?.success
                ? processedUploadResult.url
                : null,
              color: "测试颜色",
              brand: "测试品牌",
              season: "spring_summer",
              tags: ["测试标签"],
            };

            const saveResponse = await fetch("/api/clothing", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(clothingData),
            });

            const saveResult = await saveResponse.json();

            setTestResults((prev) => ({
              ...prev,
              full_save: {
                success: saveResponse.ok,
                data: {
                  originalUpload: originalUploadResult,
                  processedUpload: processedUploadResult,
                  processedUploadError: uploadError,
                  databaseSave: saveResult,
                  summary: {
                    originalUploaded: originalUploadResult.success,
                    processedUploaded: processedUploadResult?.success || false,
                    savedToDatabase: saveResponse.ok,
                    finalResult: saveResponse.ok
                      ? processedUploadResult?.success
                        ? "✅ 原图和抠图都成功"
                        : "⚠️ 只有原图成功"
                      : "❌ 保存失败",
                  },
                },
                timestamp: new Date().toLocaleTimeString(),
              },
            }));
          }
        };
        processedReader.readAsDataURL(processedImage);
      };
      originalReader.readAsDataURL(originalImage);
    } catch (error) {
      console.error("完整测试失败:", error);
      setTestResults((prev) => ({
        ...prev,
        full_save: {
          success: false,
          error: error.message,
          timestamp: new Date().toLocaleTimeString(),
        },
      }));
    } finally {
      setLoading((prev) => ({ ...prev, full_save: false }));
    }
  };

  const renderTestResult = (testName, result) => {
    if (!result) return null;

    return (
      <div
        className={`p-4 rounded-lg border-2 ${
          result.success
            ? "border-green-500 bg-green-50"
            : "border-red-500 bg-red-50"
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <h4
            className={`font-bold ${
              result.success ? "text-green-800" : "text-red-800"
            }`}
          >
            {result.success ? "✅" : "❌"} {testName}
          </h4>
          <div className="text-sm text-gray-500 text-right">
            <div>{result.timestamp}</div>
            {result.duration && <div>{result.duration}</div>}
          </div>
        </div>

        {result.success && (
          <div className="bg-white p-3 rounded border">
            <pre className="text-sm overflow-auto max-h-60">
              {JSON.stringify(result.data, null, 2)}
            </pre>
          </div>
        )}

        {result.error && (
          <div className="bg-white p-3 rounded border">
            <p className="text-red-600 font-mono text-sm">{result.error}</p>
          </div>
        )}

        {result.data?.url && (
          <div className="mt-3">
            <p className="text-sm font-medium mb-2">🎯 上传结果:</p>
            <img
              src={result.data.url}
              alt="Upload result"
              className="max-w-xs rounded border"
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🎯 抠图上传测试中心
          </h1>
          <p className="text-gray-600">测试各种抠图上传策略和压缩方案</p>
        </div>

        {/* 图片准备区域 */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">📸 图片准备</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 原图上传 */}
            <div className="border-2 border-dashed border-blue-300 rounded-lg p-6">
              <h3 className="text-lg font-bold mb-3 text-blue-700">
                1. 原图上传
              </h3>
              <input
                type="file"
                accept="image/*"
                onChange={handleOriginalImageUpload}
                className="mb-3"
              />
              {originalPreview && (
                <div className="mt-3">
                  <p className="text-sm text-gray-600 mb-2">原图预览:</p>
                  <img
                    src={originalPreview}
                    alt="Original preview"
                    className="max-w-full max-h-48 rounded border"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    大小:{" "}
                    {originalImage
                      ? Math.round(originalImage.size / 1024) + "KB"
                      : "未知"}
                  </p>
                </div>
              )}
            </div>

            {/* 抠图上传 */}
            <div className="border-2 border-dashed border-purple-300 rounded-lg p-6">
              <h3 className="text-lg font-bold mb-3 text-purple-700">
                2. 抠图上传
              </h3>
              <div className="space-y-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProcessedImageUpload}
                  className="mb-3"
                />
                <button
                  onClick={generateMockProcessedImage}
                  disabled={loading.generate_processed || !originalImage}
                  className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50 transition-all w-full"
                >
                  {loading.generate_processed
                    ? "🔄 生成中..."
                    : "🎨 自动生成抠图"}
                </button>
              </div>
              {processedPreview && (
                <div className="mt-3">
                  <p className="text-sm text-gray-600 mb-2">抠图预览:</p>
                  <img
                    src={processedPreview}
                    alt="Processed preview"
                    className="max-w-full max-h-48 rounded border bg-gray-100"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    大小:{" "}
                    {processedImage
                      ? Math.round(processedImage.size / 1024) + "KB"
                      : "未知"}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 上传策略测试 */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">
            🎯 上传策略测试
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
            <button
              onClick={() => testUploadStrategy("no_compression")}
              disabled={loading.upload_no_compression || !processedImage}
              className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-4 rounded-lg disabled:opacity-50 transition-all text-sm"
            >
              {loading.upload_no_compression ? "🔄" : "📷"} 无压缩
            </button>

            <button
              onClick={() => testUploadStrategy("high_quality")}
              disabled={loading.upload_high_quality || !processedImage}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg disabled:opacity-50 transition-all text-sm"
            >
              {loading.upload_high_quality ? "🔄" : "✨"} 高质量1MB
            </button>

            <button
              onClick={() => testUploadStrategy("standard")}
              disabled={loading.upload_standard || !processedImage}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg disabled:opacity-50 transition-all text-sm"
            >
              {loading.upload_standard ? "🔄" : "⚖️"} 标准512KB
            </button>

            <button
              onClick={() => testUploadStrategy("aggressive")}
              disabled={loading.upload_aggressive || !processedImage}
              className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 px-4 rounded-lg disabled:opacity-50 transition-all text-sm"
            >
              {loading.upload_aggressive ? "🔄" : "🔥"} 激进256KB
            </button>

            <button
              onClick={() => testUploadStrategy("ultra")}
              disabled={loading.upload_ultra || !processedImage}
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg disabled:opacity-50 transition-all text-sm"
            >
              {loading.upload_ultra ? "🔄" : "⚡"} 极致128KB
            </button>
          </div>

          <div className="border-t pt-4">
            <button
              onClick={testFullClothingSave}
              disabled={loading.full_save || !originalImage || !processedImage}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-8 rounded-lg disabled:opacity-50 transition-all text-lg w-full"
            >
              {loading.full_save ? "🔄 完整测试中..." : "🎯 完整衣物保存测试"}
            </button>
          </div>
        </div>

        {/* 测试结果展示 */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-800">📊 测试结果</h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {renderTestResult("生成抠图", testResults.generate_processed)}
            {renderTestResult("无压缩上传", testResults.upload_no_compression)}
            {renderTestResult("高质量1MB", testResults.upload_high_quality)}
            {renderTestResult("标准512KB", testResults.upload_standard)}
            {renderTestResult("激进256KB", testResults.upload_aggressive)}
            {renderTestResult("极致128KB", testResults.upload_ultra)}
          </div>

          {testResults.full_save && (
            <div className="col-span-full">
              {renderTestResult("完整衣物保存测试", testResults.full_save)}
            </div>
          )}
        </div>

        {/* 使用指南 */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mt-8">
          <h3 className="text-xl font-bold mb-4 text-blue-800">📖 使用指南</h3>
          <div className="space-y-3 text-blue-700">
            <div>
              <strong>1. 准备测试图片:</strong>
              <p className="ml-4">• 上传一张原始衣物图片</p>
              <p className="ml-4">
                • 上传或自动生成对应的抠图（PNG格式，有透明背景）
              </p>
            </div>

            <div>
              <strong>2. 测试上传策略:</strong>
              <p className="ml-4">• 无压缩：保持原始质量和大小</p>
              <p className="ml-4">• 高质量1MB：轻微压缩，保持视觉质量</p>
              <p className="ml-4">• 标准512KB：平衡质量与大小</p>
              <p className="ml-4">• 激进256KB：明显压缩，较小文件</p>
              <p className="ml-4">• 极致128KB：最大压缩，最小文件</p>
            </div>

            <div>
              <strong>3. 完整测试:</strong>
              <p className="ml-4">• 模拟真实的衣物保存流程</p>
              <p className="ml-4">• 测试多层压缩策略的回退机制</p>
              <p className="ml-4">• 验证数据库保存功能</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
