"use client";

import { useState } from "react";

export default function TestGPT4oMiniPage() {
  const [configStatus, setConfigStatus] = useState(null);
  const [testResult, setTestResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [testMode, setTestMode] = useState("text"); // text or image
  const [customMessage, setCustomMessage] = useState("");
  const [customImageUrl, setCustomImageUrl] = useState("");

  // 检查配置
  const checkConfig = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/test-gptsapi");
      const data = await response.json();
      setConfigStatus(data);
    } catch (error) {
      setConfigStatus({
        success: false,
        error: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  // 运行测试
  const runTest = async () => {
    setLoading(true);
    setTestResult(null);

    try {
      const payload = {};

      if (testMode === "image") {
        payload.test_image_url =
          customImageUrl ||
          "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400";
        payload.test_message =
          customMessage ||
          '请分析这张衣物图片，返回 JSON 格式：{"category": "分类", "color": "颜色", "style": "风格", "description": "描述"}';
      } else {
        payload.test_message =
          customMessage || "你好，请用中文回答：什么是智能衣橱？";
      }

      const response = await fetch("/api/test-gptsapi", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      setTestResult(data);
    } catch (error) {
      setTestResult({
        success: false,
        error: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            🤖 GPT-4o-mini 测试
          </h1>
          <p className="text-gray-600">
            通过 GPTsAPI (api.gptsapi.net) 访问
            GPT-4o-mini，测试文本对话和图片分析功能
          </p>
        </div>

        {/* Config Check */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">1️⃣ 配置检查</h2>

          <button
            onClick={checkConfig}
            disabled={loading}
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "检查中..." : "🔍 检查配置"}
          </button>

          {configStatus && (
            <div className="mt-4">
              {configStatus.success ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">✅</span>
                    <span className="font-bold text-green-800">配置正确</span>
                  </div>
                  <div className="text-sm text-gray-700 space-y-1 mt-3">
                    <p>
                      <strong>API Key:</strong>{" "}
                      {configStatus.config?.api_key_preview}
                    </p>
                    <p>
                      <strong>Base URL:</strong> {configStatus.config?.base_url}
                    </p>
                    <p>
                      <strong>Model:</strong> {configStatus.config?.model}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">❌</span>
                    <span className="font-bold text-red-800">
                      {configStatus.error}
                    </span>
                  </div>
                  {configStatus.solution && (
                    <div className="mt-3 text-sm text-gray-700">
                      <p className="font-medium mb-2">
                        {configStatus.solution.message}
                      </p>
                      <ol className="list-decimal list-inside space-y-1">
                        {configStatus.solution.steps.map((step, idx) => (
                          <li key={idx}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Test Mode Selection */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            2️⃣ 选择测试模式
          </h2>

          <div className="flex gap-4 mb-4">
            <button
              onClick={() => setTestMode("text")}
              className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors ${
                testMode === "text"
                  ? "bg-purple-500 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              💬 文本对话
            </button>
            <button
              onClick={() => setTestMode("image")}
              className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors ${
                testMode === "image"
                  ? "bg-purple-500 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              📸 图片分析
            </button>
          </div>

          {/* Custom Inputs */}
          <div className="space-y-3">
            {testMode === "image" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  图片 URL（可选，留空使用默认测试图片）
                </label>
                <input
                  type="text"
                  value={customImageUrl}
                  onChange={(e) => setCustomImageUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                自定义提示词（可选）
              </label>
              <textarea
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder={
                  testMode === "image"
                    ? "请分析这张衣物图片..."
                    : "你好，请用中文回答..."
                }
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>

          <button
            onClick={runTest}
            disabled={loading || !configStatus?.success}
            className="mt-4 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white px-6 py-3 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "测试中..." : "🚀 运行测试"}
          </button>
        </div>

        {/* Test Results */}
        {testResult && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">3️⃣ 测试结果</h2>

            {testResult.success ? (
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">✅</span>
                    <span className="font-bold text-green-800">测试成功！</span>
                  </div>
                  <p className="text-sm text-gray-600">
                    处理时间: {testResult.test_result?.processing_time}ms
                  </p>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-bold text-blue-800 mb-2">AI 回复:</h3>
                  <pre className="text-sm text-gray-700 whitespace-pre-wrap bg-white p-3 rounded border border-blue-100 overflow-x-auto">
                    {testResult.test_result?.ai_response}
                  </pre>
                </div>

                {testResult.test_result?.usage && (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <h3 className="font-bold text-gray-800 mb-2">
                      Token 使用:
                    </h3>
                    <div className="text-sm text-gray-700 space-y-1">
                      <p>
                        Prompt Tokens:{" "}
                        {testResult.test_result.usage.prompt_tokens}
                      </p>
                      <p>
                        Completion Tokens:{" "}
                        {testResult.test_result.usage.completion_tokens}
                      </p>
                      <p>
                        Total Tokens:{" "}
                        {testResult.test_result.usage.total_tokens}
                      </p>
                    </div>
                  </div>
                )}

                <details className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <summary className="font-bold text-gray-800 cursor-pointer">
                    📋 完整响应数据
                  </summary>
                  <pre className="text-xs text-gray-600 mt-2 overflow-x-auto">
                    {JSON.stringify(testResult.raw_response, null, 2)}
                  </pre>
                </details>
              </div>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">❌</span>
                  <span className="font-bold text-red-800">测试失败</span>
                </div>
                <p className="text-sm text-red-700 mb-2">{testResult.error}</p>

                {/* 特殊处理：OpenAI 额度不足错误 */}
                {testResult.error_type === "insufficient_quota" &&
                testResult.solution ? (
                  <div className="mt-3 space-y-3">
                    <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-3">
                      <p className="font-medium text-yellow-900 mb-2">
                        💳 {testResult.solution.message}
                      </p>
                      <ol className="text-sm text-yellow-800 space-y-1 list-decimal list-inside">
                        {testResult.solution.steps.map((step, idx) => (
                          <li key={idx}>{step}</li>
                        ))}
                      </ol>
                    </div>

                    <div className="flex gap-2">
                      <a
                        href={testResult.solution.billing_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 text-sm font-medium"
                      >
                        💳 前往充值
                      </a>
                      <a
                        href={testResult.solution.usage_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 text-sm font-medium"
                      >
                        📊 查看用量
                      </a>
                    </div>
                  </div>
                ) : null}

                {testResult.error_details && (
                  <details className="mt-2">
                    <summary className="text-sm font-medium text-red-800 cursor-pointer">
                      查看详细错误
                    </summary>
                    <pre className="text-xs text-red-600 mt-2 overflow-x-auto bg-white p-2 rounded">
                      {JSON.stringify(testResult.error_details, null, 2)}
                    </pre>
                  </details>
                )}
              </div>
            )}
          </div>
        )}

        {/* Info Card */}
        <div className="mt-6 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-2xl p-6">
          <h3 className="font-bold text-gray-800 mb-3">💡 关于 GPT-4o-mini</h3>
          <ul className="text-sm text-gray-700 space-y-2">
            <li>• OpenAI 的高性价比模型</li>
            <li>• 支持文本对话和图片分析</li>
            <li>• 适合智能衣橱的衣物识别场景</li>
            <li>• 输入: $0.15 / 1M tokens</li>
            <li>• 输出: $0.60 / 1M tokens</li>
            <li>
              • 官网:{" "}
              <a
                href="https://platform.openai.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                https://platform.openai.com
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
