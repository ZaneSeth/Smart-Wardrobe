"use client";

import { useState } from "react";

export default function DebugVideoPage() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const testVideoGeneration = async () => {
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/video-generation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userPhotoUrl: "https://example.com/test-photo.jpg",
          clothingItems: [
            {
              id: 1,
              name: "Test Shirt",
              image_url: "https://example.com/shirt.jpg",
            },
          ],
          prompt: "测试提示词",
          options: {
            ratio: "9:16",
            resolution: "720p",
            duration: 5,
            framerate: 24,
            watermark: false,
          },
        }),
      });

      const data = await response.json();

      setResult({
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        data: data,
        success: response.ok,
        type: "original_api",
      });
    } catch (error) {
      setResult({
        error: true,
        name: error.name,
        message: error.message,
        stack: error.stack,
        type: "original_api",
      });
    } finally {
      setLoading(false);
    }
  };

  // 新增：测试API格式验证
  const testAPIFormats = async () => {
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/video-generation-test", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userPhotoUrl: "https://example.com/test-photo.jpg",
          clothingItems: [
            {
              id: 1,
              name: "Test Shirt",
              image_url: "https://example.com/shirt.jpg",
            },
          ],
          prompt: "测试提示词",
          options: {
            ratio: "9:16",
            resolution: "720p",
            duration: 5,
            framerate: 24,
            watermark: false,
          },
        }),
      });

      const data = await response.json();

      setResult({
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        data: data,
        success: response.ok,
        type: "format_test",
      });
    } catch (error) {
      setResult({
        error: true,
        name: error.name,
        message: error.message,
        stack: error.stack,
        type: "format_test",
      });
    } finally {
      setLoading(false);
    }
  };

  // 新增：基本连通性测试
  const testConnectivity = async () => {
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/video-generation-test", {
        method: "GET",
      });

      const data = await response.json();

      setResult({
        status: response.status,
        statusText: response.statusText,
        data: data,
        success: response.ok,
        type: "connectivity_test",
      });
    } catch (error) {
      setResult({
        error: true,
        name: error.name,
        message: error.message,
        stack: error.stack,
        type: "connectivity_test",
      });
    } finally {
      setLoading(false);
    }
  };

  const checkEnvironment = async () => {
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/test", {
        method: "GET",
      });

      const data = await response.json();

      setResult({
        status: response.status,
        statusText: response.statusText,
        data: data,
        success: response.ok,
        type: "environment_check",
      });
    } catch (error) {
      setResult({
        error: true,
        name: error.name,
        message: error.message,
        stack: error.stack,
        type: "environment_check",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          视频生成调试页面
        </h1>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">🧪 测试功能</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <button
              onClick={checkEnvironment}
              disabled={loading}
              className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-medium"
            >
              {loading ? "检查中..." : "🔧 检查环境配置"}
            </button>

            <button
              onClick={testConnectivity}
              disabled={loading}
              className="bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-medium"
            >
              {loading ? "测试中..." : "🌐 测试API连通性"}
            </button>

            <button
              onClick={testAPIFormats}
              disabled={loading}
              className="bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-medium"
            >
              {loading ? "测试中..." : "🎯 测试API格式"}
            </button>

            <button
              onClick={testVideoGeneration}
              disabled={loading}
              className="bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-medium"
            >
              {loading ? "测试中..." : "🎬 原始API测试"}
            </button>
          </div>

          <div className="text-sm text-gray-600 space-y-1">
            <p>
              <strong>🔧 环境配置</strong>：检查API密钥等基本配置
            </p>
            <p>
              <strong>🌐 API连通性</strong>：测试与豆包服务器的基本连接
            </p>
            <p>
              <strong>🎯 API格式测试</strong>：尝试不同的API端点和格式
            </p>
            <p>
              <strong>🎬 原始API</strong>：测试当前的video-generation接口
            </p>
          </div>
        </div>

        {result && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">
              {result.type === "environment_check" && "🔧 环境检查结果"}
              {result.type === "connectivity_test" && "🌐 连通性测试结果"}
              {result.type === "format_test" && "🎯 API格式测试结果"}
              {result.type === "original_api" && "🎬 原始API测试结果"}
            </h2>

            <div className="space-y-4">
              {result.error ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h3 className="text-red-800 font-semibold">❌ 错误信息</h3>
                  <p className="text-red-700 mt-2">
                    <strong>类型:</strong> {result.name}
                  </p>
                  <p className="text-red-700">
                    <strong>消息:</strong> {result.message}
                  </p>
                  {result.stack && (
                    <details className="mt-2">
                      <summary className="text-red-600 cursor-pointer">
                        查看堆栈跟踪
                      </summary>
                      <pre className="text-xs text-red-600 mt-2 whitespace-pre-wrap bg-red-100 p-2 rounded max-h-40 overflow-y-auto">
                        {result.stack}
                      </pre>
                    </details>
                  )}
                </div>
              ) : (
                <>
                  <div
                    className={`border rounded-lg p-4 ${result.success ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}
                  >
                    <h3
                      className={`font-semibold ${result.success ? "text-green-800" : "text-red-800"}`}
                    >
                      {result.success ? "✅" : "❌"} HTTP 状态: {result.status}{" "}
                      {result.statusText}
                    </h3>
                    <p
                      className={
                        result.success ? "text-green-700" : "text-red-700"
                      }
                    >
                      请求{result.success ? "成功" : "失败"}
                    </p>
                  </div>

                  {/* 特殊处理格式测试结果 */}
                  {result.type === "format_test" &&
                    result.data?.testResults && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h3 className="text-blue-800 font-semibold mb-3">
                          🎯 API格式测试详情
                        </h3>

                        <div className="mb-4 text-sm">
                          <span className="font-medium">测试总结:</span>{" "}
                          {result.data.summary.total} 个配置，
                          <span className="text-green-600 font-medium">
                            {result.data.summary.successful} 成功
                          </span>
                          ，
                          <span className="text-red-600 font-medium">
                            {result.data.summary.failed} 失败
                          </span>
                        </div>

                        {result.data.recommendation && (
                          <div className="bg-yellow-100 border border-yellow-300 rounded p-3 mb-4">
                            <strong>💡 建议:</strong>{" "}
                            {result.data.recommendation}
                          </div>
                        )}

                        <div className="space-y-3">
                          {result.data.testResults.map((test, index) => (
                            <div
                              key={index}
                              className={`border rounded p-3 ${test.success ? "border-green-300 bg-green-50" : "border-red-300 bg-red-50"}`}
                            >
                              <div className="flex items-center justify-between mb-2">
                                <strong
                                  className={
                                    test.success
                                      ? "text-green-800"
                                      : "text-red-800"
                                  }
                                >
                                  {test.success ? "✅" : "❌"} {test.config}
                                </strong>
                                <span className="text-sm text-gray-600">
                                  {test.status}
                                </span>
                              </div>
                              <div className="text-sm text-gray-600 mb-1">
                                <strong>端点:</strong> {test.endpoint}
                              </div>
                              {test.error && (
                                <div className="text-sm text-red-600">
                                  <strong>错误:</strong>{" "}
                                  {JSON.stringify(test.error, null, 2)}
                                </div>
                              )}
                              {test.success && test.data && (
                                <div className="text-sm text-green-600">
                                  <strong>响应数据:</strong>
                                  <pre className="mt-1 text-xs bg-green-100 p-2 rounded max-h-32 overflow-y-auto">
                                    {JSON.stringify(test.data, null, 2)}
                                  </pre>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  {result.headers && (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <h3 className="text-gray-800 font-semibold mb-2">
                        📋 响应头
                      </h3>
                      <pre className="text-xs text-gray-600 whitespace-pre-wrap">
                        {JSON.stringify(result.headers, null, 2)}
                      </pre>
                    </div>
                  )}

                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <h3 className="text-gray-800 font-semibold mb-2">
                      📄 响应数据
                    </h3>
                    <pre className="text-xs text-gray-600 whitespace-pre-wrap max-h-96 overflow-y-auto">
                      {JSON.stringify(result.data, null, 2)}
                    </pre>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
