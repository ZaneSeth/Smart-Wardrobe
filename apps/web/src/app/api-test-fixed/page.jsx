"use client";

import { useState } from "react";

export default function APITestPage() {
  const [testResults, setTestResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTest, setSelectedTest] = useState("test");

  const runTest = async (testType) => {
    setIsLoading(true);
    setTestResults(null);

    const testData = {
      userPhotoUrl: "https://example.com/test-photo.jpg",
      clothingItems: [
        { name: "白色T恤", id: 1 },
        { name: "蓝色牛仔裤", id: 2 },
      ],
      prompt: "时尚模特展示服装，专业摄影风格",
      options: {
        ratio: "9:16",
        resolution: "720p",
        duration: 5,
      },
    };

    try {
      let endpoint, method;

      if (testType === "test") {
        endpoint = "/api/video-generation-test";
        method = "POST";
      } else if (testType === "generate") {
        endpoint = "/api/video-generation";
        method = "POST";
      } else {
        endpoint = "/api/video-generation-test";
        method = "GET";
      }

      console.log(`🧪 开始测试: ${testType}`);
      console.log(`📍 端点: ${endpoint}`);
      console.log(`📦 数据:`, testData);

      const startTime = Date.now();

      const response = await fetch(endpoint, {
        method,
        headers:
          method === "POST"
            ? {
                "Content-Type": "application/json",
              }
            : {},
        body: method === "POST" ? JSON.stringify(testData) : undefined,
      });

      const responseTime = Date.now() - startTime;
      const responseText = await response.text();

      let responseData;
      try {
        responseData = JSON.parse(responseText);
      } catch (e) {
        responseData = { rawResponse: responseText };
      }

      setTestResults({
        success: response.ok,
        status: response.status,
        statusText: response.statusText,
        responseTime,
        headers: Object.fromEntries(response.headers.entries()),
        data: responseData,
        endpoint,
        method,
        testType,
      });
    } catch (error) {
      console.error("测试错误:", error);
      setTestResults({
        success: false,
        error: {
          name: error.name,
          message: error.message,
          stack: error.stack,
        },
        endpoint:
          testType === "test"
            ? "/api/video-generation-test"
            : "/api/video-generation",
        testType,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* 头部 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            🎬 豆包视频生成API修复测试
          </h1>
          <p className="text-gray-600 mb-2">
            使用官方正确端点:{" "}
            <code className="bg-green-100 text-green-800 px-2 py-1 rounded">
              /contents/generations/tasks
            </code>
          </p>
          <p className="text-sm text-gray-500">
            支持模型: doubao-seedance-1.0-lite, doubao-seedance-1.0-pro
            或接入点ID
          </p>
        </div>

        {/* 测试按钮 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">🧪 选择测试类型</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* 端点测试 */}
            <button
              onClick={() => runTest("test")}
              disabled={isLoading}
              className={`p-4 rounded-lg border-2 transition-all ${
                selectedTest === "test"
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-blue-300"
              } ${isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <div className="text-2xl mb-2">🔍</div>
              <div className="font-medium">端点测试</div>
              <div className="text-sm text-gray-600 mt-1">
                测试3种豆包API格式
              </div>
            </button>

            {/* 视频生成测试 */}
            <button
              onClick={() => runTest("generate")}
              disabled={isLoading}
              className={`p-4 rounded-lg border-2 transition-all ${
                selectedTest === "generate"
                  ? "border-green-500 bg-green-50"
                  : "border-gray-200 hover:border-green-300"
              } ${isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <div className="text-2xl mb-2">🎬</div>
              <div className="font-medium">视频生成</div>
              <div className="text-sm text-gray-600 mt-1">
                测试实际视频生成API
              </div>
            </button>

            {/* 连通性测试 */}
            <button
              onClick={() => runTest("connectivity")}
              disabled={isLoading}
              className={`p-4 rounded-lg border-2 transition-all ${
                selectedTest === "connectivity"
                  ? "border-purple-500 bg-purple-50"
                  : "border-gray-200 hover:border-purple-300"
              } ${isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <div className="text-2xl mb-2">🌐</div>
              <div className="font-medium">连通性测试</div>
              <div className="text-sm text-gray-600 mt-1">检查基本API连接</div>
            </button>
          </div>

          {isLoading && (
            <div className="mt-4 flex items-center justify-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-gray-600">测试中...</span>
            </div>
          )}
        </div>

        {/* 测试结果 */}
        {testResults && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-4">
              📊 测试结果
              <span
                className={`ml-2 px-2 py-1 rounded text-sm ${
                  testResults.success
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {testResults.success ? "✅ 成功" : "❌ 失败"}
              </span>
            </h2>

            {/* 基本信息 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-gray-50 p-3 rounded">
                <div className="text-sm text-gray-600">状态码</div>
                <div className="font-mono text-lg">
                  {testResults.status || "N/A"}
                </div>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <div className="text-sm text-gray-600">响应时间</div>
                <div className="font-mono text-lg">
                  {testResults.responseTime || "N/A"}ms
                </div>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <div className="text-sm text-gray-600">端点</div>
                <div className="font-mono text-sm">{testResults.endpoint}</div>
              </div>
            </div>

            {/* 详细响应 */}
            <div className="space-y-4">
              {/* 成功情况 - 显示关键信息 */}
              {testResults.success && testResults.data && (
                <div>
                  <h3 className="font-medium text-green-700 mb-2">
                    ✅ 成功响应
                  </h3>

                  {/* 测试结果摘要 */}
                  {testResults.data.summary && (
                    <div className="bg-green-50 p-4 rounded mb-4">
                      <div className="text-sm text-green-800">
                        总共测试 {testResults.data.summary.total} 个端点， 成功{" "}
                        {testResults.data.summary.successful} 个， 失败{" "}
                        {testResults.data.summary.failed} 个
                      </div>
                      {testResults.data.recommendation && (
                        <div className="mt-2 text-sm font-medium text-green-900">
                          推荐: {testResults.data.recommendation}
                        </div>
                      )}
                    </div>
                  )}

                  {/* 详细测试结果 */}
                  {testResults.data.testResults && (
                    <div className="space-y-2">
                      <h4 className="font-medium text-gray-700">
                        详细测试结果:
                      </h4>
                      {testResults.data.testResults.map((result, index) => (
                        <div
                          key={index}
                          className={`p-3 rounded-lg border-l-4 ${
                            result.success
                              ? "border-green-500 bg-green-50"
                              : "border-red-500 bg-red-50"
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="font-medium text-gray-900">
                                {result.config}
                              </div>
                              <div className="text-sm text-gray-600">
                                {result.endpoint}
                              </div>
                            </div>
                            <div
                              className={`px-2 py-1 rounded text-xs ${
                                result.success
                                  ? "bg-green-200 text-green-800"
                                  : "bg-red-200 text-red-800"
                              }`}
                            >
                              {result.success
                                ? `✅ ${result.status}`
                                : `❌ ${result.status || "ERROR"}`}
                            </div>
                          </div>

                          {result.error && (
                            <div className="mt-2 text-sm text-red-700">
                              错误:{" "}
                              {result.error.message ||
                                JSON.stringify(result.error)}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 失败情况 */}
              {!testResults.success && (
                <div>
                  <h3 className="font-medium text-red-700 mb-2">❌ 错误详情</h3>
                  <div className="bg-red-50 p-4 rounded">
                    <div className="text-red-800 font-mono text-sm">
                      {testResults.error ? (
                        <div>
                          <div>错误类型: {testResults.error.name}</div>
                          <div>错误信息: {testResults.error.message}</div>
                        </div>
                      ) : testResults.data ? (
                        <pre>{JSON.stringify(testResults.data, null, 2)}</pre>
                      ) : (
                        "未知错误"
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* 原始响应数据 */}
              <details className="border rounded">
                <summary className="p-3 bg-gray-50 cursor-pointer font-medium text-gray-700">
                  🔍 查看完整响应数据
                </summary>
                <div className="p-4 bg-gray-900 text-green-400 text-sm overflow-auto">
                  <pre>{JSON.stringify(testResults, null, 2)}</pre>
                </div>
              </details>
            </div>
          </div>
        )}

        {/* 提示信息 */}
        <div className="mt-6 bg-blue-50 p-4 rounded-lg">
          <h3 className="font-medium text-blue-900 mb-2">📝 更新说明</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>
              • ✅ <strong>已修复</strong>: 使用正确的官方端点{" "}
              <code>/contents/generations/tasks</code>
            </li>
            <li>
              • ✅ <strong>已修复</strong>: 使用正确的content格式（image_url +
              text）
            </li>
            <li>
              • ✅ <strong>已修复</strong>: 支持多种模型（lite, pro, 接入点ID）
            </li>
            <li>
              • 🎯 <strong>端点测试</strong>: 验证不同模型配置的工作状态
            </li>
            <li>
              • 🎬 <strong>视频生成</strong>: 测试实际的视频生成流程
            </li>
            <li>
              • 🌐 <strong>连通性测试</strong>: 检查基本API连接和可用模型
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
