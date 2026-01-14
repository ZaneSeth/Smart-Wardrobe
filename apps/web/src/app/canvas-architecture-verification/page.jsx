"use client";

import { useState } from "react";

export default function CanvasArchitectureVerificationPage() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [testResults, setTestResults] = useState(null);

  // 🔍 测试Canvas环境
  const testCanvasEnvironment = async () => {
    setLoading(true);
    try {
      console.log("🧪 开始测试Canvas环境...");

      const response = await fetch("/api/add-background?action=test", {
        method: "GET",
      });

      const data = await response.json();
      console.log("📊 Canvas环境测试结果:", data);

      setTestResults(data);
      setStatus(response.ok ? "success" : "error");
    } catch (error) {
      console.error("❌ Canvas环境测试失败:", error);
      setStatus("error");
      setTestResults({
        status: "❌ 测试失败",
        error: error.message,
        canvas_available: false,
      });
    } finally {
      setLoading(false);
    }
  };

  // 🎯 测试完整的Canvas化流程
  const testCanvasFlow = async () => {
    setLoading(true);
    try {
      console.log("🧪 开始测试Canvas化流程...");

      // 创建测试图片（透明PNG）
      const testImage = createTestTransparentImage();

      const response = await fetch("/api/add-background", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transparent_image: testImage,
          background_color: "#F8F9FA",
          size_info: { width: 400, height: 400 },
        }),
      });

      const data = await response.json();
      console.log("📊 Canvas流程测试结果:", data);

      setTestResults(data);
      setStatus(response.ok ? "success" : "error");
    } catch (error) {
      console.error("❌ Canvas流程测试失败:", error);
      setStatus("error");
      setTestResults({
        success: false,
        error: error.message,
        method: "canvas_flow_test_failed",
      });
    } finally {
      setLoading(false);
    }
  };

  // 📊 获取API信息
  const getApiInfo = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/add-background?action=info");
      const data = await response.json();
      setTestResults(data);
      setStatus("success");
    } catch (error) {
      console.error("❌ 获取API信息失败:", error);
      setStatus("error");
      setTestResults({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  // 🎨 创建测试透明图片
  const createTestTransparentImage = () => {
    // 创建一个简单的透明PNG base64
    // 这是一个50x50透明像素的PNG
    return "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            🎨 Canvas架构验证中心
          </h1>
          <p className="text-lg text-gray-600">
            验证Canvas专用架构，确保移除SVG降级成功
          </p>
        </div>

        {/* 架构状态卡片 */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            🏗️ 架构状态概览
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-medium text-blue-900">Canvas处理</h3>
              <p className="text-blue-700 text-sm mt-1">
                ✅ 专用Canvas处理
                <br />🚫 已移除SVG降级
              </p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-medium text-green-900">格式保证</h3>
              <p className="text-green-700 text-sm mt-1">
                ✅ 始终输出PNG
                <br />✅ React Native兼容
              </p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="font-medium text-purple-900">错误处理</h3>
              <p className="text-purple-700 text-sm mt-1">
                ✅ 清晰错误信息
                <br />💡 Canvas库安装提示
              </p>
            </div>
          </div>
        </div>

        {/* 测试按钮 */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">🧪 测试功能</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={testCanvasEnvironment}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors"
            >
              {loading ? "🔄 测试中..." : "🔧 测试Canvas环境"}
            </button>

            <button
              onClick={testCanvasFlow}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors"
            >
              {loading ? "🔄 测试中..." : "🎨 测试Canvas流程"}
            </button>

            <button
              onClick={getApiInfo}
              disabled={loading}
              className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors"
            >
              {loading ? "🔄 获取中..." : "📊 获取API信息"}
            </button>
          </div>
        </div>

        {/* 测试结果 */}
        {testResults && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              📋 测试结果
              {status === "success" && (
                <span className="ml-2 text-green-600">✅</span>
              )}
              {status === "error" && (
                <span className="ml-2 text-red-600">❌</span>
              )}
            </h2>

            {/* 状态指示器 */}
            <div className="mb-4">
              <div
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  status === "success"
                    ? "bg-green-100 text-green-800"
                    : status === "error"
                      ? "bg-red-100 text-red-800"
                      : "bg-gray-100 text-gray-800"
                }`}
              >
                {status === "success" && "✅ 测试通过"}
                {status === "error" && "❌ 测试失败"}
                {!status && "⏳ 等待测试"}
              </div>
            </div>

            {/* 详细结果 */}
            <div className="space-y-4">
              {/* 基本信息 */}
              {testResults.status && (
                <div className="border-l-4 border-blue-500 pl-4">
                  <h3 className="font-medium text-gray-900">状态</h3>
                  <p className="text-gray-700">{testResults.status}</p>
                </div>
              )}

              {/* Canvas可用性 */}
              {typeof testResults.canvas_available !== "undefined" && (
                <div className="border-l-4 border-green-500 pl-4">
                  <h3 className="font-medium text-gray-900">Canvas可用性</h3>
                  <p
                    className={`${testResults.canvas_available ? "text-green-700" : "text-red-700"}`}
                  >
                    {testResults.canvas_available
                      ? "✅ Canvas库可用"
                      : "❌ Canvas库不可用"}
                  </p>
                </div>
              )}

              {/* 处理方法 */}
              {testResults.method && (
                <div className="border-l-4 border-purple-500 pl-4">
                  <h3 className="font-medium text-gray-900">处理方法</h3>
                  <p className="text-gray-700 font-mono text-sm">
                    {testResults.method}
                  </p>
                </div>
              )}

              {/* 版本信息 */}
              {testResults.version && (
                <div className="border-l-4 border-yellow-500 pl-4">
                  <h3 className="font-medium text-gray-900">版本</h3>
                  <p className="text-gray-700">{testResults.version}</p>
                </div>
              )}

              {/* 错误信息 */}
              {testResults.error && (
                <div className="border-l-4 border-red-500 pl-4">
                  <h3 className="font-medium text-gray-900">错误信息</h3>
                  <p className="text-red-700 font-mono text-sm">
                    {testResults.error}
                  </p>
                  {testResults.suggestion && (
                    <p className="text-red-600 text-sm mt-1">
                      💡 建议: {testResults.suggestion}
                    </p>
                  )}
                </div>
              )}

              {/* 功能特性 */}
              {testResults.features && (
                <div className="border-l-4 border-indigo-500 pl-4">
                  <h3 className="font-medium text-gray-900">功能特性</h3>
                  <ul className="list-disc list-inside text-gray-700 text-sm space-y-1">
                    {testResults.features.map((feature, index) => (
                      <li key={index}>{feature}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 改进项 */}
              {testResults.improvements && (
                <div className="border-l-4 border-green-500 pl-4">
                  <h3 className="font-medium text-gray-900">架构改进</h3>
                  <ul className="list-disc list-inside text-green-700 text-sm space-y-1">
                    {testResults.improvements.map((improvement, index) => (
                      <li key={index}>{improvement}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 原始JSON数据 */}
              <details className="border border-gray-200 rounded">
                <summary className="p-3 bg-gray-50 cursor-pointer font-medium">
                  查看原始数据
                </summary>
                <pre className="p-3 text-xs bg-gray-100 overflow-auto">
                  {JSON.stringify(testResults, null, 2)}
                </pre>
              </details>
            </div>
          </div>
        )}

        {/* 架构说明 */}
        <div className="bg-white rounded-lg shadow-md p-6 mt-8">
          <h2 className="text-xl font-semibold mb-4">📚 架构说明</h2>
          <div className="space-y-4 text-gray-700">
            <div>
              <h3 className="font-medium text-gray-900">🎯 Canvas专用架构</h3>
              <p className="text-sm mt-1">
                移除了SVG降级处理，确保所有背景处理都通过Canvas完成，输出格式始终为PNG。
              </p>
            </div>
            <div>
              <h3 className="font-medium text-gray-900">
                ✅ React Native兼容性
              </h3>
              <p className="text-sm mt-1">
                PNG格式确保在React Native中完美显示，避免SVG兼容性问题。
              </p>
            </div>
            <div>
              <h3 className="font-medium text-gray-900">🔧 错误处理</h3>
              <p className="text-sm mt-1">
                Canvas环境不可用时提供清晰的错误信息和解决方案。
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
