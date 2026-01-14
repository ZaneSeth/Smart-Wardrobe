"use client";
import { useState } from "react";
export default function TestGPT4oMiniConfig() {
  const [configStatus, setConfigStatus] = useState(null);
  const [testResult, setTestResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [testImageUrl, setTestImageUrl] = useState(
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400",
  );
  // 检查配置状态
  const checkConfig = async () => {
    setLoading(true);
    try {
      console.log("🔍 检查 GPT-4o Mini 配置...");
      const response = await fetch("/api/test-gpt4o-mini");
      const data = await response.json();
      setConfigStatus(data);
      console.log("✅ 配置检查结果:", data);
    } catch (error) {
      console.error("❌ 配置检查失败:", error);
      setConfigStatus({
        success: false,
        error: error.message,
      });
    } finally {
      setLoading(false);
    }
  };
  // 测试实际 API 调用
  const testActualCall = async () => {
    setLoading(true);
    try {
      console.log("🧪 开始实际 API 测试...");
      const response = await fetch("/api/test-gpt4o-mini", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          test_image_url: testImageUrl,
        }),
      });
      const data = await response.json();
      setTestResult(data);
      console.log("✅ API 测试结果:", data);
    } catch (error) {
      console.error("❌ API 测试失败:", error);
      setTestResult({
        success: false,
        error: error.message,
      });
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* 标题 */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🤖 GPT-4o Mini 配置检查
          </h1>
          <p className="text-gray-600">
            验证 OpenAI API Key 是否正确配置并测试 AI 衣物分析功能
          </p>
        </div>
        {/* Step 1: 配置检查 */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            📋 Step 1: 检查 API Key 配置
          </h2>

          <button
            onClick={checkConfig}
            disabled={loading}
            className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 disabled:opacity-50 transition-all font-medium"
          >
            {loading ? "🔍 检查中..." : "🔍 检查配置状态"}
          </button>
          {/* 配置检查结果 */}
          {configStatus && (
            <div className="mt-6">
              {configStatus.success ? (
                <div
                  className={`p-6 rounded-lg border-2 ${
                    configStatus.config?.api_key_configured
                      ? "bg-green-50 border-green-200"
                      : "bg-red-50 border-red-200"
                  }`}
                >
                  <div className="flex items-center mb-3">
                    <div
                      className={`w-4 h-4 rounded-full mr-3 ${
                        configStatus.config?.api_key_configured
                          ? "bg-green-500"
                          : "bg-red-500"
                      }`}
                    ></div>
                    <h3 className="text-lg font-semibold">
                      {configStatus.config?.api_key_configured
                        ? "✅ API Key 已配置"
                        : "❌ API Key 未配置"}
                    </h3>
                  </div>
                  <div className="space-y-2 text-sm">
                    <p>
                      <strong>密钥预览:</strong>{" "}
                      <code className="bg-gray-100 px-2 py-1 rounded">
                        {configStatus.config?.api_key_preview || "未找到"}
                      </code>
                    </p>
                    <p>
                      <strong>密钥长度:</strong>{" "}
                      {configStatus.config?.api_key_length} 字符
                    </p>
                    <p>
                      <strong>格式验证:</strong>{" "}
                      <span
                        className={
                          configStatus.config?.api_key_format_valid
                            ? "text-green-600"
                            : "text-red-600"
                        }
                      >
                        {configStatus.config?.api_key_format_valid
                          ? "✅ 有效"
                          : "❌ 无效"}
                      </span>
                    </p>
                    <p>
                      <strong>检查时间:</strong>{" "}
                      {configStatus.config?.timestamp}
                    </p>
                  </div>
                  {/* 建议 */}
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h4 className="font-semibold text-blue-900 mb-2">
                      💡 建议:
                    </h4>
                    <ul className="text-blue-800 text-sm space-y-1">
                      {configStatus.recommendations?.map((rec, idx) => (
                        <li key={idx}>• {rec}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="p-6 bg-red-50 rounded-lg border-2 border-red-200">
                  <h3 className="text-lg font-semibold text-red-800 mb-2">
                    ❌ 检查失败
                  </h3>
                  <p className="text-red-700 text-sm">{configStatus.error}</p>
                </div>
              )}
            </div>
          )}
        </div>
        {/* Step 2: 实际测试 */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            🧪 Step 2: 测试 AI 分析功能
          </h2>
          <div className="space-y-4">
            {/* 测试图片URL输入 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                测试图片 URL:
              </label>
              <input
                type="text"
                value={testImageUrl}
                onChange={(e) => setTestImageUrl(e.target.value)}
                placeholder="https://example.com/clothing.jpg"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">
                💡 默认使用一张T恤图片，你也可以替换成自己的图片URL
              </p>
            </div>
            {/* 图片预览 */}
            {testImageUrl && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">
                  图片预览:
                </p>
                <img
                  src={testImageUrl}
                  alt="Test"
                  className="max-w-xs h-auto rounded-lg border"
                  onError={(e) => {
                    e.target.src =
                      "https://via.placeholder.com/400x400?text=图片加载失败";
                  }}
                />
              </div>
            )}
            {/* 测试按钮 */}
            <button
              onClick={testActualCall}
              disabled={loading || !configStatus?.config?.api_key_configured}
              className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium"
            >
              {loading ? "🔄 测试中..." : "🚀 开始AI分析测试"}
            </button>
            {!configStatus?.config?.api_key_configured && (
              <p className="text-sm text-yellow-700 bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                ⚠️ 请先通过 Step 1 检查配置，确认 API Key 已正确设置
              </p>
            )}
          </div>
          {/* 测试结果 */}
          {testResult && (
            <div className="mt-6">
              {testResult.success ? (
                <div className="p-6 bg-green-50 rounded-lg border-2 border-green-200">
                  <div className="flex items-center mb-4">
                    <div className="w-4 h-4 bg-green-500 rounded-full mr-3"></div>
                    <h3 className="text-lg font-semibold text-green-900">
                      🎉 AI 分析成功！
                    </h3>
                  </div>
                  {/* 分析结果 */}
                  <div className="bg-white p-4 rounded-lg mb-4">
                    <h4 className="font-semibold text-gray-900 mb-3">
                      📊 分析结果:
                    </h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <strong>名称:</strong>{" "}
                        {testResult.test_result?.ai_response?.name || "N/A"}
                      </div>
                      <div>
                        <strong>分类ID:</strong>{" "}
                        {testResult.test_result?.ai_response?.category_id ||
                          "N/A"}
                      </div>
                      <div>
                        <strong>颜色:</strong>{" "}
                        {testResult.test_result?.ai_response?.color || "N/A"}
                      </div>
                      <div>
                        <strong>风格:</strong>{" "}
                        {testResult.test_result?.ai_response?.style || "N/A"}
                      </div>
                      <div>
                        <strong>季节:</strong>{" "}
                        {testResult.test_result?.ai_response?.season || "N/A"}
                      </div>
                      <div>
                        <strong>置信度:</strong>{" "}
                        {testResult.test_result?.confidence || "N/A"}
                      </div>
                    </div>
                    {testResult.test_result?.ai_response?.tags && (
                      <div className="mt-3">
                        <strong>标签:</strong>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {testResult.test_result.ai_response.tags.map(
                            (tag, idx) => (
                              <span
                                key={idx}
                                className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs"
                              >
                                {tag}
                              </span>
                            ),
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  {/* 性能指标 */}
                  <div className="space-y-2 text-sm text-green-800">
                    <p>
                      <strong>处理时间:</strong>{" "}
                      {testResult.test_result?.processing_time}ms
                    </p>
                    <p>
                      <strong>使用方法:</strong>{" "}
                      {testResult.test_result?.method}
                    </p>
                    <p>
                      <strong>API调用:</strong>{" "}
                      <span className="text-green-600">✅ 成功</span>
                    </p>
                  </div>
                  {/* 成功提示 */}
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-blue-900 font-medium">
                      🎊 GPT-4o Mini
                      配置完全正确！现在可以在手机APP中使用AI衣物分析了！
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-6 bg-red-50 rounded-lg border-2 border-red-200">
                  <div className="flex items-center mb-3">
                    <div className="w-4 h-4 bg-red-500 rounded-full mr-3"></div>
                    <h3 className="text-lg font-semibold text-red-800">
                      ❌ 测试失败
                    </h3>
                  </div>

                  {/* 特殊处理：OpenAI 额度不足错误 */}
                  {testResult.error_type === "insufficient_quota" &&
                  testResult.solution ? (
                    <div className="space-y-4">
                      <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4">
                        <h4 className="font-bold text-yellow-900 mb-2">
                          💳 {testResult.error}
                        </h4>
                        <p className="text-yellow-800 text-sm mb-3">
                          {testResult.solution.message}
                        </p>

                        <div className="bg-white rounded p-3 mb-3">
                          <p className="font-semibold text-gray-900 mb-2">
                            📋 解决步骤：
                          </p>
                          <ol className="text-sm text-gray-700 space-y-1">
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

                      <details className="mt-2">
                        <summary className="cursor-pointer font-medium text-red-700">
                          查看原始错误信息
                        </summary>
                        <pre className="mt-2 bg-red-100 p-3 rounded text-xs overflow-auto">
                          {typeof testResult.raw_error === "string"
                            ? testResult.raw_error
                            : JSON.stringify(testResult.raw_error, null, 2)}
                        </pre>
                      </details>
                    </div>
                  ) : (
                    <div className="text-red-700 text-sm space-y-2">
                      <p>
                        <strong>错误信息:</strong>{" "}
                        {typeof testResult.error === "string"
                          ? testResult.error
                          : JSON.stringify(testResult.error)}
                      </p>
                      {testResult.error_details && (
                        <details className="mt-2">
                          <summary className="cursor-pointer font-medium">
                            查看详细错误
                          </summary>
                          <pre className="mt-2 bg-red-100 p-3 rounded text-xs overflow-auto">
                            {typeof testResult.error_details === "string"
                              ? testResult.error_details
                              : JSON.stringify(
                                  testResult.error_details,
                                  null,
                                  2,
                                )}
                          </pre>
                        </details>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
        {/* 配置指南 */}
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl shadow-lg p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            📚 配置 OpenAI API Key 指南
          </h2>

          <div className="space-y-4 text-sm text-gray-700">
            <div className="bg-white p-4 rounded-lg">
              <h3 className="font-semibold text-purple-900 mb-2">
                🔑 获取 API Key:
              </h3>
              <ol className="list-decimal list-inside space-y-1 ml-2">
                <li>
                  访问{" "}
                  <a
                    href="https://platform.openai.com/api-keys"
                    target="_blank"
                    className="text-blue-600 underline"
                  >
                    OpenAI API Keys
                  </a>
                </li>
                <li>登录或注册 OpenAI 账号</li>
                <li>点击 "Create new secret key"</li>
                <li>复制密钥（格式: sk-proj-xxx... 或 sk-xxx...）</li>
                <li>充值至少 $5 USD</li>
              </ol>
            </div>
            <div className="bg-white p-4 rounded-lg">
              <h3 className="font-semibold text-purple-900 mb-2">
                ⚙️ 在 Anything 配置:
              </h3>
              <ol className="list-decimal list-inside space-y-1 ml-2">
                <li>打开 Project Settings（左上角）</li>
                <li>进入 Secrets 部分</li>
                <li>点击 "+ Add Secret"</li>
                <li>
                  Key Name:{" "}
                  <code className="bg-gray-100 px-2 py-1 rounded">
                    AUTHORIZATION__BEARER_OPENAI_API_KEY
                  </code>
                </li>
                <li>Value: 粘贴你的 OpenAI API Key</li>
                <li>保存并刷新页面</li>
              </ol>
            </div>
            <div className="bg-white p-4 rounded-lg">
              <h3 className="font-semibold text-purple-900 mb-2">
                💰 成本预估:
              </h3>
              <div className="space-y-1 ml-2">
                <p>• GPT-4o Mini 输入: $0.15 / 1M tokens</p>
                <p>• GPT-4o Mini 输出: $0.60 / 1M tokens</p>
                <p>
                  • 分析一张衣物约:{" "}
                  <strong className="text-green-600">$0.0005</strong>
                  （不到1分钱）
                </p>
                <p>
                  • 1000张图片约:{" "}
                  <strong className="text-blue-600">$0.50</strong>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
