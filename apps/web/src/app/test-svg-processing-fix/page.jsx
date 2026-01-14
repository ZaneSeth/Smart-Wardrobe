"use client";

import { useState, useRef } from "react";

export default function TestSVGProcessingFixPage() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [originalSize, setOriginalSize] = useState(null);
  const [testResults, setTestResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [processedResults, setProcessedResults] = useState({
    transparent: null, // 抠图结果
    svg: null, // SVG处理结果
  });
  const [selectedBgColor, setSelectedBgColor] = useState("#F8F9FA");
  const fileInputRef = useRef(null);

  // 背景颜色选项
  const bgColors = [
    { name: "淡灰色", color: "#F8F9FA" },
    { name: "纯白色", color: "#FFFFFF" },
    { name: "浅蓝色", color: "#E3F2FD" },
    { name: "浅绿色", color: "#E8F5E8" },
    { name: "浅粉色", color: "#FCE4EC" },
    { name: "浅黄色", color: "#FFF8E1" },
  ];

  // 处理文件选择
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setSelectedFile(file);
    setTestResults([]);
    setProcessedResults({
      transparent: null,
      svg: null,
    });

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      setPreviewUrl(dataUrl);

      // 获取原始图片尺寸
      const img = new Image();
      img.onload = () => {
        const size = { width: img.width, height: img.height };
        setOriginalSize(size);
        addTestResult(
          "📷 原始图片加载完成",
          `尺寸: ${size.width}×${size.height}px`,
          "success",
        );
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  // 添加测试结果
  const addTestResult = (step, message, status = "info", details = null) => {
    const timestamp = new Date().toLocaleTimeString();
    setTestResults((prev) => [
      ...prev,
      {
        step,
        message,
        status,
        details,
        timestamp,
        id: Date.now() + Math.random(),
      },
    ]);
  };

  // 清除文件
  const clearFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setOriginalSize(null);
    setTestResults([]);
    setProcessedResults({
      transparent: null,
      svg: null,
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Replicate抠图步骤
  const testBackgroundRemoval = async () => {
    if (!selectedFile) return null;

    addTestResult("🚀 第1步：Replicate抠图", "使用u2netcloth模型抠图", "info");

    try {
      const reader = new FileReader();
      return new Promise((resolve, reject) => {
        reader.onload = async (e) => {
          try {
            const base64Data = e.target.result;

            const response = await fetch(
              "/api/test-background-removal-simple",
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  image_url: base64Data,
                  model: "u2netcloth",
                  alpha_matting: false,
                  test_mode: true,
                }),
              },
            );

            const result = await response.json();

            if (result.success) {
              addTestResult(
                "✅ 抠图成功",
                `模型: ${result.model_used}`,
                "success",
              );

              // 验证抠图结果尺寸
              const transparentImg = new Image();
              transparentImg.onload = () => {
                const size = {
                  width: transparentImg.width,
                  height: transparentImg.height,
                };
                const sizeMatch =
                  originalSize.width === size.width &&
                  originalSize.height === size.height;

                addTestResult(
                  "📏 抠图结果尺寸验证",
                  `${size.width}×${size.height}px`,
                  sizeMatch ? "success" : "warning",
                );

                setProcessedResults((prev) => ({
                  ...prev,
                  transparent: result.processed_url,
                }));
              };
              transparentImg.src = result.processed_url;

              resolve(result.processed_url);
            } else {
              addTestResult("❌ 抠图失败", result.error || "未知错误", "error");
              reject(new Error(result.error || "抠图失败"));
            }
          } catch (error) {
            addTestResult("❌ 抠图处理出错", error.message, "error");
            reject(error);
          }
        };

        reader.onerror = () => {
          const error = new Error("文件读取失败");
          addTestResult("❌ 文件读取失败", "无法转换图片为base64", "error");
          reject(error);
        };

        reader.readAsDataURL(selectedFile);
      });
    } catch (error) {
      addTestResult("❌ 抠图测试失败", error.message, "error");
      throw error;
    }
  };

  // SVG背景添加处理
  const testSVGProcessing = async (transparentImageUrl) => {
    if (!transparentImageUrl) {
      addTestResult("⚠️ SVG测试", "需要先完成抠图", "warning");
      return;
    }

    addTestResult(
      "🎨 第2步：SVG背景添加",
      `使用无Canvas依赖的SVG处理，背景色: ${selectedBgColor}`,
      "info",
    );

    try {
      let imageBase64;
      if (transparentImageUrl.startsWith("data:image/")) {
        imageBase64 = transparentImageUrl.split(",")[1];
      } else {
        // 如果是URL，需要先获取并转换
        const response = await fetch(transparentImageUrl);
        const blob = await response.blob();
        const reader = new FileReader();
        return new Promise((resolve) => {
          reader.onload = async () => {
            imageBase64 = reader.result.split(",")[1];
            await performSVGTest(imageBase64);
            resolve();
          };
          reader.readAsDataURL(blob);
        });
      }

      await performSVGTest(imageBase64);
    } catch (error) {
      addTestResult("❌ SVG处理出错", error.message, "error");
    }
  };

  // 执行SVG测试的具体逻辑
  const performSVGTest = async (imageBase64) => {
    try {
      addTestResult("📷 透明图片准备完成", "开始SVG背景添加", "info");

      const startTime = performance.now();

      const response = await fetch("/api/clothing/segment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: imageBase64,
          processing_type: "svg_fix_test",
          options: {
            background_color: selectedBgColor,
            force_svg_only: true,
            no_canvas_dependency: true,
            size_info: originalSize,
          },
        }),
      });

      const endTime = performance.now();
      const processingTime = Math.round(endTime - startTime);

      const result = await response.json();

      if (result.success && result.segmented_image_url) {
        addTestResult(
          "✅ SVG背景添加成功",
          `耗时: ${processingTime}ms`,
          "success",
          {
            processing_method: result.analysis?.processing_method,
            final_size: result.analysis?.final_size,
            canvas_dependency_removed:
              result.analysis?.canvas_dependency_removed,
            output_format: result.analysis?.output_format,
          },
        );

        // 验证结果图片尺寸
        const resultImg = new Image();
        resultImg.onload = () => {
          const resultSize = {
            width: resultImg.width,
            height: resultImg.height,
          };
          const sizeMatch =
            originalSize.width === resultSize.width &&
            originalSize.height === resultSize.height;

          addTestResult(
            "📏 SVG结果尺寸验证",
            `结果尺寸: ${resultSize.width}×${resultSize.height}px`,
            sizeMatch ? "success" : "error",
            {
              original: `${originalSize.width}×${originalSize.height}`,
              result: `${resultSize.width}×${resultSize.height}`,
              match: sizeMatch,
            },
          );

          const isCanvasFree = result.analysis?.canvas_dependency_removed;
          addTestResult(
            "🔧 Canvas依赖检查",
            isCanvasFree ? "已成功移除Canvas依赖" : "可能仍有Canvas依赖",
            isCanvasFree ? "success" : "warning",
          );

          const outputFormat = result.analysis?.output_format || "Unknown";
          addTestResult(
            "📋 数据类型检查",
            `输出格式: ${outputFormat}`,
            outputFormat === "png" ? "success" : "info",
          );

          setProcessedResults((prev) => ({
            ...prev,
            svg: result.segmented_image_url,
          }));
        };

        resultImg.onerror = () => {
          addTestResult(
            "❌ SVG结果图片加载失败",
            "生成的图片数据可能有问题",
            "error",
          );
        };

        resultImg.src = result.segmented_image_url;
      } else {
        addTestResult(
          "❌ SVG处理失败",
          result.error || result.details || "未知错误",
          "error",
          result,
        );
      }
    } catch (error) {
      addTestResult("❌ SVG处理出错", error.message, "error");
    }
  };

  // 运行完整SVG测试流程
  const runFullSVGTest = async () => {
    if (!selectedFile) return;

    setTestResults([]);
    setProcessedResults({
      transparent: null,
      svg: null,
    });
    setLoading(true);

    try {
      addTestResult(
        "🚀 开始完整SVG处理验证",
        "流程：抠图 → SVG背景添加（无Canvas依赖）",
        "info",
      );

      // 第1步：抠图
      const transparentImageUrl = await testBackgroundRemoval();
      if (!transparentImageUrl) {
        throw new Error("抠图失败，无法继续");
      }

      await new Promise((resolve) => setTimeout(resolve, 1000));

      // 第2步：SVG背景添加
      await testSVGProcessing(transparentImageUrl);

      addTestResult(
        "🏁 完整SVG测试结束",
        "请查看SVG处理结果和尺寸验证",
        "success",
      );
    } catch (error) {
      addTestResult("❌ 完整测试失败", error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  // 单独的SVG处理测试
  const testSVGOnly = async () => {
    if (!selectedFile) return;
    setLoading(true);

    try {
      addTestResult("🎨 开始SVG处理测试", "先抠图，再添加背景", "info");

      const transparentImageUrl = await testBackgroundRemoval();
      if (transparentImageUrl) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        await testSVGProcessing(transparentImageUrl);
      }
    } catch (error) {
      addTestResult("❌ SVG测试失败", error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "success":
        return "✅";
      case "error":
        return "❌";
      case "warning":
        return "⚠️";
      default:
        return "ℹ️";
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "success":
        return "text-green-600 bg-green-50 border-green-200";
      case "error":
        return "text-red-600 bg-red-50 border-red-200";
      case "warning":
        return "text-yellow-600 bg-yellow-50 border-yellow-200";
      default:
        return "text-blue-600 bg-blue-50 border-blue-200";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          {/* 页面标题 */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              🎨 SVG处理完整验证测试
            </h1>
            <p className="text-gray-600 mb-4">
              验证完整的抠图+SVG背景添加流程：使用Replicate抠图，然后用无Canvas依赖的SVG方法添加背景
            </p>

            {/* 处理说明 */}
            <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4 mb-6">
              <h3 className="text-lg font-semibold text-green-800 mb-2">
                🔧 SVG处理流程
              </h3>
              <ul className="text-sm text-green-700 space-y-1">
                <li>
                  🚀 <strong>第1步：Replicate抠图</strong>
                  ：使用u2netcloth模型移除原背景
                </li>
                <li>
                  🎨 <strong>第2步：SVG背景添加</strong>
                  ：对透明图片添加新背景（完全无Canvas依赖）
                </li>
                <li>
                  ✅ <strong>验证要点</strong>
                  ：Canvas依赖已移除、尺寸保持一致、PNG格式输出
                </li>
                <li>
                  🚫 <strong>已移除</strong>：Canvas相关的处理和对比功能
                </li>
              </ul>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* 左侧：控制面板 */}
            <div className="lg:col-span-1 space-y-6">
              {/* 文件选择 */}
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-3">📷 选择测试图片</h3>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 mb-3"
                />

                {originalSize && (
                  <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                    <strong>原始尺寸：</strong> {originalSize.width} ×{" "}
                    {originalSize.height}px
                  </div>
                )}

                {selectedFile && (
                  <button
                    onClick={clearFile}
                    className="mt-2 text-sm text-red-600 hover:text-red-700"
                  >
                    🗑️ 清除文件
                  </button>
                )}
              </div>

              {/* 背景颜色选择 */}
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-3">🎨 选择背景颜色</h3>
                <div className="grid grid-cols-2 gap-2">
                  {bgColors.map((bg, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedBgColor(bg.color)}
                      className={`flex items-center gap-2 p-2 rounded border text-sm ${
                        selectedBgColor === bg.color
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded border border-gray-300"
                        style={{ backgroundColor: bg.color }}
                      ></span>
                      <span className="text-xs">{bg.name}</span>
                    </button>
                  ))}
                </div>
                <div className="mt-2 text-xs text-gray-500">
                  当前: {selectedBgColor}
                </div>
              </div>

              {/* 测试按钮 */}
              <div className="space-y-3">
                <button
                  onClick={runFullSVGTest}
                  disabled={!selectedFile || loading}
                  className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-3 px-4 rounded-lg transition-all"
                >
                  {loading ? "🔄 测试进行中..." : "🚀 运行完整SVG测试"}
                </button>

                <button
                  onClick={testSVGOnly}
                  disabled={!selectedFile || loading}
                  className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-medium py-2 px-3 rounded text-sm"
                >
                  🎨 仅SVG处理测试
                </button>

                <div className="text-xs text-gray-500 mt-2 p-2 bg-green-50 border border-green-200 rounded">
                  ✅ 已专注于SVG处理，移除Canvas相关功能
                </div>
              </div>
            </div>

            {/* 中间：原图和结果预览 */}
            <div className="lg:col-span-1 space-y-4">
              {/* 原图预览 */}
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-3">📷 原始图片</h3>
                {previewUrl ? (
                  <div className="text-center">
                    <img
                      src={previewUrl}
                      alt="原始图片"
                      className="max-w-full h-auto rounded border"
                      style={{ maxHeight: "200px" }}
                    />
                    {originalSize && (
                      <p className="text-sm text-gray-600 mt-2">
                        {originalSize.width} × {originalSize.height}px
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-500">
                    请选择图片
                  </div>
                )}
              </div>

              {/* SVG处理结果 */}
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-3">🎨 SVG处理结果</h3>
                <div className="space-y-3">
                  {processedResults.transparent && (
                    <div className="border rounded p-2">
                      <p className="text-sm font-medium text-purple-600 mb-1">
                        🚀 抠图结果（透明背景）
                      </p>
                      <img
                        src={processedResults.transparent}
                        alt="抠图结果"
                        className="max-w-full h-auto rounded bg-gray-100"
                        style={{ maxHeight: "120px" }}
                      />
                    </div>
                  )}

                  {processedResults.svg && (
                    <div className="border rounded p-2">
                      <p className="text-sm font-medium text-green-600 mb-1">
                        🎨 SVG处理最终结果
                      </p>
                      <img
                        src={processedResults.svg}
                        alt="SVG处理结果"
                        className="max-w-full h-auto rounded"
                        style={{ maxHeight: "120px" }}
                      />
                    </div>
                  )}

                  {!processedResults.svg && !processedResults.transparent && (
                    <p className="text-sm text-gray-500 text-center py-4">
                      暂无处理结果
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* 右侧：详细测试日志 */}
            <div className="lg:col-span-1">
              <div className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold">📊 详细测试日志</h3>
                  <button
                    onClick={() => setTestResults([])}
                    className="text-xs text-gray-500 hover:text-gray-700"
                  >
                    🗑️ 清除
                  </button>
                </div>

                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {testResults.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-4">
                      暂无测试日志
                    </p>
                  ) : (
                    testResults.map((result) => (
                      <div
                        key={result.id}
                        className={`p-3 rounded border text-sm ${getStatusColor(result.status)}`}
                      >
                        <div className="flex items-start gap-2">
                          <span className="flex-shrink-0">
                            {getStatusIcon(result.status)}
                          </span>
                          <div className="flex-1">
                            <div className="font-medium">{result.step}</div>
                            <div className="mt-1">{result.message}</div>
                            {result.details && (
                              <details className="mt-2">
                                <summary className="cursor-pointer text-xs">
                                  📋 详细信息
                                </summary>
                                <pre className="text-xs bg-gray-100 p-2 rounded mt-1 overflow-auto">
                                  {typeof result.details === "string"
                                    ? result.details
                                    : JSON.stringify(result.details, null, 2)}
                                </pre>
                              </details>
                            )}
                            <div className="text-xs opacity-75 mt-1">
                              {result.timestamp}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 底部：测试说明和期望结果 */}
          <div className="mt-8 border-t pt-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">🎯 验证目标</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• 完整的抠图+SVG背景添加流程正常工作</li>
                  <li>• 背景确实被替换（不是叠加）</li>
                  <li>• SVG处理不再出现Canvas依赖错误</li>
                  <li>• 图片尺寸在处理过程中保持一致</li>
                  <li>• 输出高质量的PNG格式图片</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">✅ 期望结果</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>
                    • <span className="text-green-600">抠图成功</span>
                    ：获得透明背景图片
                  </li>
                  <li>
                    • <span className="text-green-600">背景替换</span>
                    ：新背景色成功应用
                  </li>
                  <li>
                    • <span className="text-green-600">Canvas依赖检查</span>
                    ：显示 "已成功移除Canvas依赖"
                  </li>
                  <li>
                    • <span className="text-green-600">尺寸验证</span>：原始尺寸
                    = 结果尺寸
                  </li>
                  <li>
                    • <span className="text-green-600">数据类型</span>
                    ：输出格式为 PNG
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
