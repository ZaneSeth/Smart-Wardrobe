/**
 * 🧪 Sharp vs Skia 背景合成对比测试页面
 * 最小可行性测试：验证Sharp服务端方案的可行性
 */

"use client";

import { useState, useRef } from "react";

export default function SharpVsSkiaTestPage() {
  const [testImage, setTestImage] = useState(null);
  const [backgroundColor, setBackgroundColor] = useState("#F8F9FA");
  const [isLoading, setIsLoading] = useState(false);
  const [sharpResult, setSharpResult] = useState(null);
  const [skiaResult, setSkiaResult] = useState(null);
  const fileInputRef = useRef(null);

  // 🎨 预设背景颜色
  const backgroundColors = [
    { name: "浅灰", color: "#F8F9FA" },
    { name: "纯白", color: "#FFFFFF" },
    { name: "淡蓝", color: "#E3F2FD" },
    { name: "淡粉", color: "#FCE4EC" },
    { name: "淡绿", color: "#E8F5E8" },
    { name: "淡黄", color: "#FFFDE7" },
    { name: "米色", color: "#F5F5DC" },
    { name: "深灰", color: "#E5E5E5" },
  ];

  // 📸 选择图片
  const handleImageSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setTestImage(e.target.result);
        // 清除之前的测试结果
        setSharpResult(null);
        setSkiaResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  // 🔄 测试Sharp背景合成
  const testSharp = async () => {
    if (!testImage) {
      alert("请先选择一张透明背景图片");
      return;
    }

    setIsLoading(true);

    try {
      console.log("🎨 开始测试Sharp背景合成...");

      const response = await fetch("/api/test-sharp-background", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transparent_image: testImage,
          background_color: backgroundColor,
          options: {
            quality: 90,
            format: "webp",
            effort: 4,
          },
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSharpResult(data);
        console.log("✅ Sharp测试成功:", data.summary);
      } else {
        setSharpResult({
          success: false,
          error: data.error,
          fallback_suggestion: data.fallback_suggestion,
        });
        console.error("❌ Sharp测试失败:", data.error);
      }
    } catch (error) {
      console.error("❌ Sharp测试请求失败:", error);
      setSharpResult({
        success: false,
        error: `网络错误: ${error.message}`,
        fallback_suggestion: "检查网络连接和API可用性",
      });
    }

    setIsLoading(false);
  };

  // 🧪 测试Skia背景合成（模拟）
  const testSkia = async () => {
    if (!testImage) {
      alert("请先选择一张透明背景图片");
      return;
    }

    setIsLoading(true);

    try {
      console.log("🎭 模拟Skia背景合成测试...");

      // 模拟Skia处理时间
      await new Promise((resolve) => setTimeout(resolve, 800));

      // 简单的Canvas处理作为Skia模拟
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      const img = new Image();
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;

        // 设置背景色
        ctx.fillStyle = backgroundColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 绘制图片
        ctx.drawImage(img, 0, 0);

        const resultDataUrl = canvas.toDataURL("image/webp", 0.9);

        // 构造模拟结果
        setSkiaResult({
          success: true,
          method: "skia_simulation",
          background_color: backgroundColor,
          result_image: resultDataUrl,
          performance: {
            total_time: 800,
            processing_time: 600,
            canvas_render_time: 200,
          },
          analysis: {
            original_size: Math.round((testImage.length * 0.75) / 1024),
            processed_size: Math.round((resultDataUrl.length * 0.75) / 1024),
            compression_ratio: "0.85",
          },
          steps: [
            {
              step: "Canvas环境检查",
              status: "success",
              details: { platform: "browser" },
            },
            {
              step: "Canvas背景合成",
              status: "success",
              details: { processing_time: 600 },
            },
            {
              step: "DataURL生成",
              status: "success",
              details: { format: "webp" },
            },
          ],
          summary: {
            total_steps: 3,
            successful_steps: 3,
            performance_score: 95,
          },
          message: "Skia模拟测试成功（实际效果需要在移动端测试）",
        });
      };

      img.src = testImage;
    } catch (error) {
      console.error("❌ Skia模拟测试失败:", error);
      setSkiaResult({
        success: false,
        error: `Canvas处理失败: ${error.message}`,
        fallback_suggestion: "在移动端使用真正的Skia库测试",
      });
    }

    setIsLoading(false);
  };

  // 📊 性能评分颜色
  const getPerformanceColor = (score) => {
    if (score >= 90) return "text-green-600 bg-green-100";
    if (score >= 70) return "text-blue-600 bg-blue-100";
    if (score >= 50) return "text-yellow-600 bg-yellow-100";
    return "text-red-600 bg-red-100";
  };

  // 🎯 状态颜色
  const getStatusColor = (status) => {
    switch (status) {
      case "success":
        return "text-green-600";
      case "error":
        return "text-red-600";
      case "warning":
        return "text-yellow-600";
      default:
        return "text-blue-600";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* 页面标题 */}
        <div className="bg-white rounded-xl p-6 mb-6 shadow-sm">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            🧪 Sharp vs Skia 背景合成对比测试
          </h1>
          <p className="text-gray-600 mb-4">
            最小可行性测试：验证Sharp服务端背景合成方案的性能和效果
          </p>
          <div className="flex flex-wrap gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Sharp: 服务端处理</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
              <span>Skia: 客户端处理（模拟）</span>
            </div>
          </div>
        </div>

        {/* 测试控制面板 */}
        <div className="bg-white rounded-xl p-6 mb-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4">📸 测试设置</h2>

          {/* 图片上传 */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              选择透明背景图片
            </label>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageSelect}
              accept="image/*"
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            {testImage && (
              <div className="mt-4 flex justify-center">
                <div className="border rounded-lg p-2 bg-gray-50">
                  <img
                    src={testImage}
                    alt="测试图片"
                    className="h-32 object-contain"
                    style={{ backgroundColor: "transparent" }}
                  />
                  <p className="text-center text-xs text-gray-500 mt-2">
                    原始透明图
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* 背景色选择 */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              背景颜色
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {backgroundColors.map((item, index) => (
                <button
                  key={index}
                  onClick={() => setBackgroundColor(item.color)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm ${
                    backgroundColor === item.color
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <div
                    className="w-4 h-4 rounded border"
                    style={{ backgroundColor: item.color }}
                  ></div>
                  {item.name}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">自定义:</span>
              <input
                type="color"
                value={backgroundColor}
                onChange={(e) => setBackgroundColor(e.target.value)}
                className="w-8 h-8 rounded border"
              />
              <span className="text-sm text-gray-500">{backgroundColor}</span>
            </div>
          </div>

          {/* 测试按钮 */}
          <div className="flex gap-4">
            <button
              onClick={testSharp}
              disabled={isLoading || !testImage}
              className={`px-6 py-3 rounded-lg font-semibold text-white ${
                isLoading || !testImage
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {isLoading ? "🔄 测试中..." : "🚀 测试Sharp方案"}
            </button>

            <button
              onClick={testSkia}
              disabled={isLoading || !testImage}
              className={`px-6 py-3 rounded-lg font-semibold text-white ${
                isLoading || !testImage
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-purple-600 hover:bg-purple-700"
              }`}
            >
              {isLoading ? "🔄 模拟中..." : "🎭 模拟Skia方案"}
            </button>
          </div>
        </div>

        {/* 测试结果对比 */}
        {(sharpResult || skiaResult) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Sharp结果 */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-blue-700 mb-4 flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                Sharp方案结果
              </h3>

              {sharpResult ? (
                <div>
                  {/* 成功状态 */}
                  <div
                    className={`mb-4 p-3 rounded-lg ${
                      sharpResult.success
                        ? "bg-green-50 border border-green-200"
                        : "bg-red-50 border border-red-200"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-lg ${sharpResult.success ? "text-green-600" : "text-red-600"}`}
                      >
                        {sharpResult.success ? "✅" : "❌"}
                      </span>
                      <span
                        className={`font-medium ${sharpResult.success ? "text-green-800" : "text-red-800"}`}
                      >
                        {sharpResult.message ||
                          (sharpResult.success
                            ? "Sharp测试成功"
                            : "Sharp测试失败")}
                      </span>
                    </div>
                    {sharpResult.error && (
                      <p className="text-red-600 text-sm mt-1">
                        {sharpResult.error}
                      </p>
                    )}
                    {sharpResult.fallback_suggestion && (
                      <p className="text-gray-600 text-sm mt-1">
                        💡 {sharpResult.fallback_suggestion}
                      </p>
                    )}
                  </div>

                  {sharpResult.success && (
                    <>
                      {/* 性能摘要 */}
                      {sharpResult.summary && (
                        <div className="mb-4 grid grid-cols-2 gap-4 text-sm">
                          <div className="bg-gray-50 p-3 rounded-lg">
                            <div className="font-medium text-gray-700">
                              处理时间
                            </div>
                            <div className="text-lg font-bold text-blue-600">
                              {(
                                sharpResult.performance?.total_time / 1000 || 0
                              ).toFixed(2)}
                              s
                            </div>
                          </div>
                          <div className="bg-gray-50 p-3 rounded-lg">
                            <div className="font-medium text-gray-700">
                              性能评分
                            </div>
                            <div
                              className={`text-lg font-bold px-2 py-1 rounded ${getPerformanceColor(sharpResult.summary.performance_score || 0)}`}
                            >
                              {sharpResult.summary.performance_score || 0}分
                            </div>
                          </div>
                        </div>
                      )}

                      {/* 结果图片 */}
                      {sharpResult.result_image && (
                        <div className="mb-4">
                          <div className="border rounded-lg p-2 bg-gray-50 text-center">
                            <img
                              src={sharpResult.result_image}
                              alt="Sharp处理结果"
                              className="h-32 object-contain mx-auto"
                            />
                            <p className="text-xs text-gray-500 mt-2">
                              Sharp处理结果
                            </p>
                          </div>
                        </div>
                      )}

                      {/* 处理步骤 */}
                      {sharpResult.steps && sharpResult.steps.length > 0 && (
                        <div className="mb-4">
                          <h4 className="font-medium text-gray-700 mb-2">
                            处理步骤
                          </h4>
                          <div className="space-y-2 max-h-40 overflow-y-auto">
                            {sharpResult.steps.map((step, index) => (
                              <div
                                key={index}
                                className="flex items-center gap-2 text-sm"
                              >
                                <span className={getStatusColor(step.status)}>
                                  {step.status === "success"
                                    ? "✅"
                                    : step.status === "error"
                                      ? "❌"
                                      : step.status === "warning"
                                        ? "⚠️"
                                        : "ℹ️"}
                                </span>
                                <span className="text-gray-700">
                                  {step.step}
                                </span>
                                {step.duration > 0 && (
                                  <span className="text-gray-400 text-xs">
                                    ({step.duration}ms)
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ) : (
                <div className="text-gray-500 text-center py-8">
                  等待Sharp测试结果...
                </div>
              )}
            </div>

            {/* Skia结果 */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-purple-700 mb-4 flex items-center gap-2">
                <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                Skia方案结果（模拟）
              </h3>

              {skiaResult ? (
                <div>
                  {/* 成功状态 */}
                  <div
                    className={`mb-4 p-3 rounded-lg ${
                      skiaResult.success
                        ? "bg-green-50 border border-green-200"
                        : "bg-red-50 border border-red-200"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-lg ${skiaResult.success ? "text-green-600" : "text-red-600"}`}
                      >
                        {skiaResult.success ? "✅" : "❌"}
                      </span>
                      <span
                        className={`font-medium ${skiaResult.success ? "text-green-800" : "text-red-800"}`}
                      >
                        {skiaResult.message ||
                          (skiaResult.success
                            ? "Skia模拟成功"
                            : "Skia模拟失败")}
                      </span>
                    </div>
                    {skiaResult.error && (
                      <p className="text-red-600 text-sm mt-1">
                        {skiaResult.error}
                      </p>
                    )}
                    {skiaResult.fallback_suggestion && (
                      <p className="text-gray-600 text-sm mt-1">
                        💡 {skiaResult.fallback_suggestion}
                      </p>
                    )}
                  </div>

                  {skiaResult.success && (
                    <>
                      {/* 性能摘要 */}
                      {skiaResult.summary && (
                        <div className="mb-4 grid grid-cols-2 gap-4 text-sm">
                          <div className="bg-gray-50 p-3 rounded-lg">
                            <div className="font-medium text-gray-700">
                              处理时间
                            </div>
                            <div className="text-lg font-bold text-purple-600">
                              {(
                                skiaResult.performance?.total_time / 1000 || 0
                              ).toFixed(2)}
                              s
                            </div>
                          </div>
                          <div className="bg-gray-50 p-3 rounded-lg">
                            <div className="font-medium text-gray-700">
                              性能评分
                            </div>
                            <div
                              className={`text-lg font-bold px-2 py-1 rounded ${getPerformanceColor(skiaResult.summary.performance_score || 0)}`}
                            >
                              {skiaResult.summary.performance_score || 0}分
                            </div>
                          </div>
                        </div>
                      )}

                      {/* 结果图片 */}
                      {skiaResult.result_image && (
                        <div className="mb-4">
                          <div className="border rounded-lg p-2 bg-gray-50 text-center">
                            <img
                              src={skiaResult.result_image}
                              alt="Skia处理结果"
                              className="h-32 object-contain mx-auto"
                            />
                            <p className="text-xs text-gray-500 mt-2">
                              Skia模拟结果
                            </p>
                          </div>
                        </div>
                      )}

                      {/* 处理步骤 */}
                      {skiaResult.steps && skiaResult.steps.length > 0 && (
                        <div className="mb-4">
                          <h4 className="font-medium text-gray-700 mb-2">
                            处理步骤
                          </h4>
                          <div className="space-y-2">
                            {skiaResult.steps.map((step, index) => (
                              <div
                                key={index}
                                className="flex items-center gap-2 text-sm"
                              >
                                <span className={getStatusColor(step.status)}>
                                  {step.status === "success"
                                    ? "✅"
                                    : step.status === "error"
                                      ? "❌"
                                      : step.status === "warning"
                                        ? "⚠️"
                                        : "ℹ️"}
                                </span>
                                <span className="text-gray-700">
                                  {step.step}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ) : (
                <div className="text-gray-500 text-center py-8">
                  等待Skia测试结果...
                </div>
              )}
            </div>
          </div>
        )}

        {/* 对比分析 */}
        {sharpResult && skiaResult && (
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-4">📊 方案对比分析</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* 性能对比 */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium text-gray-700 mb-3">⚡ 性能对比</h3>

                {sharpResult.success && skiaResult.success && (
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Sharp处理时间:</span>
                      <span className="font-medium">
                        {(
                          sharpResult.performance?.total_time / 1000 || 0
                        ).toFixed(2)}
                        s
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Skia处理时间:</span>
                      <span className="font-medium">
                        {(
                          skiaResult.performance?.total_time / 1000 || 0
                        ).toFixed(2)}
                        s
                      </span>
                    </div>
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between font-medium">
                        <span>性能优势:</span>
                        <span
                          className={
                            sharpResult.performance?.total_time <
                            skiaResult.performance?.total_time
                              ? "text-blue-600"
                              : "text-purple-600"
                          }
                        >
                          {sharpResult.performance?.total_time <
                          skiaResult.performance?.total_time
                            ? "Sharp更快"
                            : "Skia更快"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 功能对比 */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium text-gray-700 mb-3">🔧 功能对比</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Sharp支持:</span>
                    <span className="text-green-600">✅ 服务端</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Skia支持:</span>
                    <span className="text-purple-600">✅ 客户端</span>
                  </div>
                  <div className="flex justify-between">
                    <span>图片质量:</span>
                    <span className="text-gray-600">两者相当</span>
                  </div>
                  <div className="flex justify-between">
                    <span>网络依赖:</span>
                    <span className="text-blue-600">Sharp需要</span>
                  </div>
                </div>
              </div>

              {/* 推荐方案 */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium text-gray-700 mb-3">💡 推荐建议</h3>
                <div className="text-sm">
                  {sharpResult.success && skiaResult.success && (
                    <div>
                      {sharpResult.performance?.total_time < 2000 ? (
                        <div className="text-blue-700 font-medium mb-2">
                          ✅ 推荐Sharp方案
                        </div>
                      ) : (
                        <div className="text-purple-700 font-medium mb-2">
                          ✅ 推荐Skia方案
                        </div>
                      )}
                      <ul className="space-y-1 text-gray-600">
                        <li>• 性能满足要求</li>
                        <li>• 处理质量良好</li>
                        <li>• 可扩展至批量处理</li>
                      </ul>
                    </div>
                  )}

                  {!sharpResult.success && skiaResult.success && (
                    <div>
                      <div className="text-purple-700 font-medium mb-2">
                        ⚠️ 建议使用Skia方案
                      </div>
                      <p className="text-gray-600">
                        Sharp方案在当前环境下不可用
                      </p>
                    </div>
                  )}

                  {sharpResult.success && !skiaResult.success && (
                    <div>
                      <div className="text-blue-700 font-medium mb-2">
                        ✅ 使用Sharp方案
                      </div>
                      <p className="text-gray-600">Sharp方案运行良好</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 使用说明 */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mt-6">
          <h2 className="text-lg font-semibold text-blue-800 mb-3">
            📖 测试说明
          </h2>
          <div className="text-blue-700 text-sm space-y-2">
            <p>
              1. <strong>选择图片</strong>：上传一张PNG格式的透明背景图片
            </p>
            <p>
              2. <strong>设置背景色</strong>：选择要合成的背景颜色
            </p>
            <p>
              3. <strong>运行测试</strong>：分别测试Sharp和Skia两种方案
            </p>
            <p>
              4. <strong>对比结果</strong>：查看性能数据和处理效果
            </p>
            <p>
              5. <strong>决策依据</strong>：基于测试结果选择最适合的方案
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
