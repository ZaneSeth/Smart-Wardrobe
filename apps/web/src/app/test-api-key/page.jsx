/**
 * 🧪 快速测试Remove.bg API密钥
 */
"use client";
import { useState } from "react";

export default function TestApiKey() {
  const [testResult, setTestResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // 🧪 测试API密钥配置
  const testApiKey = async () => {
    setLoading(true);
    try {
      console.log("🧪 Testing Remove.bg API key...");

      // 检查API状态
      const response = await fetch("/api/removebg?action=info");
      const data = await response.json();

      setTestResult({
        success: data.api_key_status === "configured",
        status: data.status,
        apiKeyStatus: data.api_key_status,
        apiInfo: data.api_info,
        timestamp: new Date().toLocaleString(),
        features: data.features,
        usage: data.usage,
      });
    } catch (error) {
      console.error("❌ Test failed:", error);
      setTestResult({
        success: false,
        error: error.message,
        timestamp: new Date().toLocaleString(),
      });
    } finally {
      setLoading(false);
    }
  };

  // 🎯 实际背景移除测试
  const testBackgroundRemoval = async () => {
    setLoading(true);
    try {
      console.log("🎯 Testing actual background removal...");

      // 创建一个小的测试图片（1x1像素PNG）
      const testImageBase64 =
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

      const response = await fetch("/api/removebg", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: testImageBase64,
          size: "auto",
        }),
      });

      const result = await response.json();

      setTestResult((prev) => ({
        ...prev,
        actualTest: {
          success: result.success,
          processingType: result.processing_type,
          processingTime: result.analysis?.processing_time,
          modelUsed: result.analysis?.model_used,
          error: result.error,
          timestamp: new Date().toLocaleString(),
        },
      }));
    } catch (error) {
      console.error("❌ Background removal test failed:", error);
      setTestResult((prev) => ({
        ...prev,
        actualTest: {
          success: false,
          error: error.message,
          timestamp: new Date().toLocaleString(),
        },
      }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* 标题 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            🧪 Remove.bg API测试
          </h1>
          <p className="text-gray-600">
            验证你的API密钥:{" "}
            <code className="bg-gray-100 px-2 py-1 rounded">pkDsv...QXVb</code>
          </p>
        </div>

        {/* 测试按钮组 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">🚀 运行测试</h2>
          <div className="space-y-3">
            <button
              onClick={testApiKey}
              disabled={loading}
              className="w-full bg-blue-500 text-white py-3 px-6 rounded-lg hover:bg-blue-600 disabled:opacity-50 text-lg font-medium"
            >
              {loading ? "🔍 检测中..." : "1️⃣ 检查API密钥配置"}
            </button>

            <button
              onClick={testBackgroundRemoval}
              disabled={loading || !testResult?.success}
              className="w-full bg-green-500 text-white py-3 px-6 rounded-lg hover:bg-green-600 disabled:opacity-50 text-lg font-medium"
            >
              {loading ? "🎯 测试中..." : "2️⃣ 测试背景移除功能"}
            </button>
          </div>

          {!testResult?.success && testResult && (
            <div className="mt-3 text-sm text-gray-600">
              💡 请先通过API密钥检查，再测试背景移除功能
            </div>
          )}
        </div>

        {/* 测试结果 */}
        {testResult && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-4">📊 测试结果</h2>

            {/* API密钥配置结果 */}
            <div className="mb-6">
              <h3 className="font-medium mb-2">1️⃣ API密钥配置</h3>
              {testResult.success ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                    <span className="font-medium text-green-800">
                      ✅ API密钥配置成功！
                    </span>
                  </div>

                  <div className="text-green-700 text-sm space-y-1">
                    <p>
                      <strong>状态:</strong> {testResult.status}
                    </p>
                    <p>
                      <strong>密钥状态:</strong> {testResult.apiKeyStatus}
                    </p>
                    {testResult.apiInfo && (
                      <>
                        <p>
                          <strong>密钥预览:</strong>{" "}
                          {testResult.apiInfo.key_preview}
                        </p>
                        <p>
                          <strong>密钥长度:</strong>{" "}
                          {testResult.apiInfo.key_length} 字符
                        </p>
                      </>
                    )}
                    <p>
                      <strong>测试时间:</strong> {testResult.timestamp}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                    <span className="font-medium text-red-800">
                      ❌ 配置需要检查
                    </span>
                  </div>

                  <div className="text-red-700 text-sm space-y-1">
                    <p>
                      <strong>API密钥状态:</strong>{" "}
                      {testResult.apiKeyStatus || "未检测到"}
                    </p>
                    {testResult.error && (
                      <p>
                        <strong>错误信息:</strong> {testResult.error}
                      </p>
                    )}
                    <p>
                      <strong>测试时间:</strong> {testResult.timestamp}
                    </p>
                  </div>

                  <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                    <p className="text-yellow-800 text-sm">
                      ⚠️ <strong>请检查:</strong> 确保在Project Settings →
                      Secrets中正确设置了 REMOVEBG_API_KEY
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* 实际背景移除测试结果 */}
            {testResult.actualTest && (
              <div className="mb-6">
                <h3 className="font-medium mb-2">2️⃣ 背景移除功能测试</h3>
                {testResult.actualTest.success ? (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center mb-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                      <span className="font-medium text-green-800">
                        🎉 背景移除测试成功！
                      </span>
                    </div>

                    <div className="text-green-700 text-sm space-y-1">
                      <p>
                        <strong>处理类型:</strong>{" "}
                        {testResult.actualTest.processingType}
                      </p>
                      <p>
                        <strong>AI模型:</strong>{" "}
                        {testResult.actualTest.modelUsed}
                      </p>
                      <p>
                        <strong>处理时间:</strong>{" "}
                        {testResult.actualTest.processingTime}秒
                      </p>
                      <p>
                        <strong>测试时间:</strong>{" "}
                        {testResult.actualTest.timestamp}
                      </p>
                    </div>

                    <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
                      <p className="text-blue-800 text-sm">
                        🎊 <strong>测试完全成功！</strong>{" "}
                        你的手机APP现在可以使用专业背景移除功能了！
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center mb-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                      <span className="font-medium text-red-800">
                        ❌ 背景移除测试失败
                      </span>
                    </div>

                    <div className="text-red-700 text-sm space-y-1">
                      {testResult.actualTest.error && (
                        <p>
                          <strong>错误信息:</strong>{" "}
                          {testResult.actualTest.error}
                        </p>
                      )}
                      <p>
                        <strong>测试时间:</strong>{" "}
                        {testResult.actualTest.timestamp}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 配置成功后的简单提示 */}
            {testResult.success && !testResult.actualTest && (
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
                <p className="text-blue-800 text-sm">
                  ✨ <strong>API密钥配置成功！</strong>{" "}
                  点击上方"测试背景移除功能"按钮进行完整测试
                </p>
              </div>
            )}
          </div>
        )}

        {/* 使用说明 */}
        <div className="bg-blue-50 rounded-lg p-6 mt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            📚 配置指南
          </h3>
          <div className="space-y-2 text-sm text-gray-700">
            <div className="flex items-start">
              <span className="font-medium text-blue-600 mr-2">1.</span>
              <span>点击左上角"Project Settings"</span>
            </div>
            <div className="flex items-start">
              <span className="font-medium text-blue-600 mr-2">2.</span>
              <span>进入"Secrets"部分</span>
            </div>
            <div className="flex items-start">
              <span className="font-medium text-blue-600 mr-2">3.</span>
              <span>
                添加密钥名:{" "}
                <code className="bg-blue-100 px-1">REMOVEBG_API_KEY</code>
              </span>
            </div>
            <div className="flex items-start">
              <span className="font-medium text-blue-600 mr-2">4.</span>
              <span>
                密钥值:{" "}
                <code className="bg-blue-100 px-1">
                  pkDsvnRFW5s5Km7ZKTk6QXVb
                </code>
              </span>
            </div>
            <div className="flex items-start">
              <span className="font-medium text-blue-600 mr-2">5.</span>
              <span>保存并重新测试</span>
            </div>
          </div>
        </div>

        {/* 手机APP使用说明 - 只有在两个测试都通过时才显示 */}
        {testResult?.success && testResult?.actualTest?.success && (
          <div className="bg-green-50 rounded-lg p-6 mt-6">
            <h3 className="text-lg font-semibold text-green-900 mb-3">
              📱 如何在APP中使用
            </h3>
            <div className="space-y-2 text-sm text-green-700">
              <div className="flex items-start">
                <span className="font-medium text-green-600 mr-2">1.</span>
                <span>打开你的衣橱手机APP</span>
              </div>
              <div className="flex items-start">
                <span className="font-medium text-green-600 mr-2">2.</span>
                <span>点击"添加衣物"按钮</span>
              </div>
              <div className="flex items-start">
                <span className="font-medium text-green-600 mr-2">3.</span>
                <span>选择照片或拍照</span>
              </div>
              <div className="flex items-start">
                <span className="font-medium text-green-600 mr-2">4.</span>
                <span>在编辑页面点击"智能移除背景"按钮</span>
              </div>
              <div className="flex items-start">
                <span className="font-medium text-green-600 mr-2">5.</span>
                <span>等待2-5秒处理完成</span>
              </div>
              <div className="flex items-start">
                <span className="font-medium text-green-600 mr-2">6.</span>
                <span>享受专业级的背景移除效果！✨</span>
              </div>
            </div>
          </div>
        )}

        {/* 下一步 - 修改条件，只在API密钥配置成功时显示 */}
        {testResult?.success && !testResult?.actualTest?.success && (
          <div className="bg-green-50 rounded-lg p-6 mt-6">
            <h3 className="text-lg font-semibold text-green-900 mb-3">
              🎯 API密钥配置成功！
            </h3>
            <div className="space-y-2 text-sm text-green-700">
              <div className="flex items-start">
                <span className="font-medium text-green-600 mr-2">✅</span>
                <span>Remove.bg API密钥配置正确</span>
              </div>
              <div className="flex items-start">
                <span className="font-medium text-green-600 mr-2">🧪</span>
                <span>请点击上方"测试背景移除功能"进行完整验证</span>
              </div>
              <div className="flex items-start">
                <span className="font-medium text-green-600 mr-2">📱</span>
                <span>验证完成后即可在手机APP中使用</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
