"use client";

import { useState, useEffect } from "react";

export default function DebugBackgroundRemoval() {
  const [services, setServices] = useState({});
  const [loading, setLoading] = useState(true);
  const [testResults, setTestResults] = useState({});

  useEffect(() => {
    checkAllServices();
  }, []);

  const checkAllServices = async () => {
    setLoading(true);
    const serviceEndpoints = [
      { name: "Remove.bg", endpoint: "/api/removebg", action: "info" },
      { name: "rembg完整版", endpoint: "/api/rembg", action: "info" },
      { name: "简化版处理", endpoint: "/api/rembg-simple", action: null },
    ];

    const results = {};

    for (const service of serviceEndpoints) {
      try {
        const url = service.action
          ? `${service.endpoint}?action=${service.action}`
          : service.endpoint;
        const response = await fetch(url);
        const data = await response.json();

        // 特殊处理503状态（服务未配置）
        if (response.status === 503 && data.error?.includes("not configured")) {
          results[service.name] = {
            status: "not_configured",
            data: data,
            error: null,
          };
        } else if (response.ok) {
          results[service.name] = {
            status: "available",
            data: data,
            error: null,
          };
        } else {
          results[service.name] = {
            status: "error",
            data: data,
            error: `HTTP ${response.status}: ${data.error || response.statusText}`,
          };
        }
      } catch (error) {
        results[service.name] = {
          status: "error",
          data: null,
          error: error.message,
        };
      }
    }

    setServices(results);
    setLoading(false);
  };

  const testService = async (serviceName, endpoint) => {
    setTestResults((prev) => ({
      ...prev,
      [serviceName]: { status: "testing", result: null },
    }));

    // 创建一个简单的测试图片 (1x1 像素的红色PNG)
    const testImageBase64 =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==";

    try {
      let payload = { image: testImageBase64 };

      if (endpoint === "/api/removebg") {
        payload.size = "auto";
      } else if (endpoint === "/api/rembg") {
        payload.model = "isnet-general-use";
      } else if (endpoint === "/api/rembg-simple") {
        payload.model = "simple";
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      setTestResults((prev) => ({
        ...prev,
        [serviceName]: {
          status: response.ok ? "success" : "error",
          result: result,
          httpStatus: response.status,
        },
      }));
    } catch (error) {
      setTestResults((prev) => ({
        ...prev,
        [serviceName]: {
          status: "error",
          result: null,
          error: error.message,
        },
      }));
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "available":
        return "text-green-600 bg-green-100";
      case "not_configured":
        return "text-blue-600 bg-blue-100";
      case "error":
        return "text-red-600 bg-red-100";
      case "testing":
        return "text-yellow-600 bg-yellow-100";
      case "success":
        return "text-green-600 bg-green-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "available":
        return "✅";
      case "not_configured":
        return "⚙️";
      case "error":
        return "❌";
      case "testing":
        return "⏳";
      case "success":
        return "🎉";
      default:
        return "❓";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "available":
        return "可用";
      case "not_configured":
        return "未配置";
      case "error":
        return "错误";
      case "testing":
        return "测试中";
      case "success":
        return "成功";
      default:
        return status;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
            🔧 背景移除服务诊断
          </h1>

          <div className="mb-6 text-center">
            <button
              onClick={checkAllServices}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200"
            >
              {loading ? "⏳ 检查中..." : "🔄 重新检查所有服务"}
            </button>
          </div>

          {/* 服务状态概览 */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {Object.entries(services).map(([serviceName, serviceData]) => (
              <div key={serviceName} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-lg">{serviceName}</h3>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(serviceData.status)}`}
                  >
                    {getStatusIcon(serviceData.status)}{" "}
                    {getStatusText(serviceData.status)}
                  </span>
                </div>

                {serviceData.status === "available" && serviceData.data && (
                  <div className="text-sm space-y-1 mb-3">
                    <p>
                      <strong>状态:</strong>{" "}
                      {serviceData.data.status || "运行中"}
                    </p>
                    {serviceData.data.api_key_status && (
                      <p>
                        <strong>API密钥:</strong>{" "}
                        {serviceData.data.api_key_status}
                      </p>
                    )}
                    {serviceData.data.description && (
                      <p>
                        <strong>描述:</strong> {serviceData.data.description}
                      </p>
                    )}
                  </div>
                )}

                {serviceData.status === "not_configured" &&
                  serviceData.data && (
                    <div className="text-sm space-y-1 mb-3">
                      <p>
                        <strong>状态:</strong> 需要配置
                      </p>
                      {serviceData.data.details && (
                        <p>
                          <strong>说明:</strong> {serviceData.data.details}
                        </p>
                      )}
                      {serviceData.data.suggestions &&
                        serviceData.data.suggestions.length > 0 && (
                          <div>
                            <strong>建议:</strong>
                            <ul className="list-disc ml-4 mt-1">
                              {serviceData.data.suggestions.map(
                                (suggestion, idx) => (
                                  <li key={idx}>{suggestion}</li>
                                ),
                              )}
                            </ul>
                          </div>
                        )}
                    </div>
                  )}

                {serviceData.error && (
                  <div className="text-sm text-red-600 mb-3">
                    <p>
                      <strong>错误:</strong> {serviceData.error}
                    </p>
                  </div>
                )}

                <div className="space-y-2">
                  <button
                    onClick={() =>
                      testService(
                        serviceName,
                        getEndpointForService(serviceName),
                      )
                    }
                    disabled={testResults[serviceName]?.status === "testing"}
                    className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded transition-colors duration-200"
                  >
                    {testResults[serviceName]?.status === "testing"
                      ? "⏳ 测试中..."
                      : "🧪 测试服务"}
                  </button>

                  {testResults[serviceName] && (
                    <div
                      className={`p-2 rounded text-xs ${getStatusColor(testResults[serviceName].status)}`}
                    >
                      {testResults[serviceName].status === "success" && (
                        <div>
                          <p>✅ 测试成功</p>
                          {testResults[serviceName].result?.message && (
                            <p>
                              消息: {testResults[serviceName].result.message}
                            </p>
                          )}
                        </div>
                      )}
                      {testResults[serviceName].status === "error" && (
                        <div>
                          <p>❌ 测试失败</p>
                          <p>HTTP状态: {testResults[serviceName].httpStatus}</p>
                          {testResults[serviceName].result?.error && (
                            <p>错误: {testResults[serviceName].result.error}</p>
                          )}
                          {testResults[serviceName].error && (
                            <p>网络错误: {testResults[serviceName].error}</p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* 详细信息 */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">
              📊 详细服务信息
            </h2>

            {Object.entries(services).map(([serviceName, serviceData]) => (
              <div key={serviceName} className="border rounded-lg p-4">
                <h3 className="text-lg font-semibold mb-3">{serviceName}</h3>

                {serviceData.data && (
                  <div className="bg-gray-50 p-3 rounded">
                    <pre className="text-xs overflow-auto">
                      {JSON.stringify(serviceData.data, null, 2)}
                    </pre>
                  </div>
                )}

                {testResults[serviceName]?.result && (
                  <div className="mt-3">
                    <h4 className="font-medium mb-2">测试结果:</h4>
                    <div className="bg-gray-50 p-3 rounded">
                      <pre className="text-xs overflow-auto">
                        {JSON.stringify(
                          testResults[serviceName].result,
                          null,
                          2,
                        )}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* 故障排除建议 */}
          <div className="mt-8 p-4 bg-yellow-50 rounded-lg">
            <h3 className="text-lg font-semibold mb-3">🛠️ 故障排除建议</h3>
            <div className="text-sm space-y-2">
              <p>
                <strong>如果所有服务都失败:</strong>
              </p>
              <ul className="list-disc ml-5 space-y-1">
                <li>检查网络连接</li>
                <li>查看浏览器控制台错误</li>
                <li>确认后端服务正在运行</li>
              </ul>

              <p>
                <strong>如果Remove.bg失败:</strong>
              </p>
              <ul className="list-disc ml-5 space-y-1">
                <li>检查REMOVEBG_API_KEY环境变量是否设置</li>
                <li>确认API密钥有效且有剩余额度</li>
                <li>检查网络是否能访问remove.bg</li>
              </ul>

              <p>
                <strong>如果rembg失败:</strong>
              </p>
              <ul className="list-disc ml-5 space-y-1">
                <li>检查REMBG_SERVICE_URL环境变量是否设置</li>
                <li>确认rembg Python服务正在运行</li>
                <li>检查服务端口是否可访问</li>
              </ul>

              <p>
                <strong>如果简化版失败:</strong>
              </p>
              <ul className="list-disc ml-5 space-y-1">
                <li>这是内置服务，不应该失败</li>
                <li>检查后端代码是否有语法错误</li>
                <li>查看服务器日志</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function getEndpointForService(serviceName) {
  switch (serviceName) {
    case "Remove.bg":
      return "/api/removebg";
    case "rembg完整版":
      return "/api/rembg";
    case "简化版处理":
      return "/api/rembg-simple";
    default:
      return "/api/rembg-simple";
  }
}
