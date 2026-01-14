"use client";

import { useState } from "react";

export default function ApiTestSimple() {
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState([]);

  const testSimpleApi = async () => {
    setTesting(true);
    setResults([]);

    // 创建一个简单的测试图片 (1x1 像素的红色PNG)
    const testImageBase64 =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==";

    const addResult = (step, status, data) => {
      setResults((prev) => [
        ...prev,
        { step, status, data, timestamp: new Date().toISOString() },
      ]);
    };

    try {
      addResult("开始测试", "info", "测试简化版背景移除API");

      // 1. 测试GET请求（健康检查）
      addResult("GET请求", "testing", "检查API健康状态...");
      try {
        const getResponse = await fetch("/api/rembg-simple");
        const getData = await getResponse.json();

        if (getResponse.ok) {
          addResult("GET请求", "success", `API状态正常: ${getData.status}`);
        } else {
          addResult("GET请求", "error", `GET请求失败: ${getResponse.status}`);
        }
      } catch (getError) {
        addResult("GET请求", "error", `GET请求异常: ${getError.message}`);
      }

      // 2. 测试POST请求（实际处理）
      addResult("POST请求", "testing", "测试图片处理...");
      try {
        const postResponse = await fetch("/api/rembg-simple", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            image: testImageBase64,
            model: "simple",
          }),
        });

        const postData = await postResponse.json();

        if (postResponse.ok && postData.success) {
          addResult("POST请求", "success", `处理成功: ${postData.message}`);
          addResult("处理结果", "info", {
            processing_type: postData.processing_type,
            model_used: postData.analysis?.model_used,
            processing_time: postData.analysis?.processing_time,
            has_result_image: !!postData.segmented_image_url,
          });
        } else {
          addResult(
            "POST请求",
            "error",
            `处理失败: ${postData.error || "未知错误"}`,
          );
        }
      } catch (postError) {
        addResult("POST请求", "error", `POST请求异常: ${postError.message}`);
      }

      // 3. 测试错误处理
      addResult("错误处理测试", "testing", "测试无效输入...");
      try {
        const errorResponse = await fetch("/api/rembg-simple", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            // 故意不提供image字段
            model: "simple",
          }),
        });

        const errorData = await errorResponse.json();

        if (!errorResponse.ok && errorData.error) {
          addResult(
            "错误处理测试",
            "success",
            `正确处理错误: ${errorData.error}`,
          );
        } else {
          addResult("错误处理测试", "warning", "错误处理可能有问题");
        }
      } catch (errorTestError) {
        addResult(
          "错误处理测试",
          "error",
          `错误测试异常: ${errorTestError.message}`,
        );
      }

      addResult("测试完成", "success", "所有测试已完成");
    } catch (error) {
      addResult("测试失败", "error", `整体测试失败: ${error.message}`);
    } finally {
      setTesting(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "success":
        return "text-green-600 bg-green-100";
      case "error":
        return "text-red-600 bg-red-100";
      case "warning":
        return "text-yellow-600 bg-yellow-100";
      case "testing":
        return "text-blue-600 bg-blue-100";
      case "info":
        return "text-gray-600 bg-gray-100";
      default:
        return "text-gray-600 bg-gray-100";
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
      case "testing":
        return "⏳";
      case "info":
        return "ℹ️";
      default:
        return "❓";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
            🧪 简化版背景移除API测试
          </h1>

          <div className="mb-6 text-center">
            <button
              onClick={testSimpleApi}
              disabled={testing}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200"
            >
              {testing ? "⏳ 测试中..." : "🚀 开始测试"}
            </button>
          </div>

          {/* 测试结果 */}
          {results.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900">📊 测试结果</h2>

              {results.map((result, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-lg">{result.step}</h3>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(result.status)}`}
                    >
                      {getStatusIcon(result.status)} {result.status}
                    </span>
                  </div>

                  <div className="text-sm text-gray-600 mb-2">
                    时间: {new Date(result.timestamp).toLocaleTimeString()}
                  </div>

                  <div className="bg-gray-50 p-3 rounded">
                    {typeof result.data === "string" ? (
                      <p>{result.data}</p>
                    ) : (
                      <pre className="text-xs overflow-auto">
                        {JSON.stringify(result.data, null, 2)}
                      </pre>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 说明信息 */}
          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <h3 className="text-lg font-semibold mb-3">📋 测试说明</h3>
            <div className="text-sm space-y-2">
              <p>
                <strong>这个测试会验证:</strong>
              </p>
              <ul className="list-disc ml-5 space-y-1">
                <li>API健康检查 (GET /api/rembg-simple)</li>
                <li>图片处理功能 (POST /api/rembg-simple)</li>
                <li>错误处理机制</li>
                <li>响应格式和数据完整性</li>
              </ul>

              <p className="mt-3">
                <strong>如果测试失败:</strong>
              </p>
              <ul className="list-disc ml-5 space-y-1">
                <li>检查浏览器控制台错误</li>
                <li>确认后端服务正在运行</li>
                <li>查看网络请求详情</li>
              </ul>
            </div>
          </div>

          {/* 快速诊断 */}
          <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
            <h3 className="text-lg font-semibold mb-3">🔍 快速诊断</h3>
            <div className="text-sm space-y-2">
              <p>
                <strong>如果看到 "Failed to fetch" 错误:</strong>
              </p>
              <ul className="list-disc ml-5 space-y-1">
                <li>API端点不存在或无法访问</li>
                <li>网络连接问题</li>
                <li>CORS配置问题</li>
                <li>后端服务未启动</li>
              </ul>

              <p className="mt-3">
                <strong>如果API返回500错误:</strong>
              </p>
              <ul className="list-disc ml-5 space-y-1">
                <li>后端代码有语法错误</li>
                <li>依赖包缺失</li>
                <li>环境变量配置问题</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
