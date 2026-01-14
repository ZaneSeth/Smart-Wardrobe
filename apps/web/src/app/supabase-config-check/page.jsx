"use client";

import { useState } from "react";

export default function SupabaseConfigCheck() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const checkConfig = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/upload");
      const data = await response.json();
      setResult(data);
    } catch (error) {
      setResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const testUpload = async () => {
    setLoading(true);
    try {
      // 创建一个小的测试图片（1x1 像素的红色 PNG）
      const testBase64 =
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==";

      const response = await fetch("/api/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          base64: testBase64,
          fileName: "test_config",
          folder: "test",
          bucket: "clothing-images",
        }),
      });

      const data = await response.json();
      setResult({ ...result, testResult: data });
    } catch (error) {
      setResult({ ...result, testResult: { error: error.message } });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">
          🔍 Supabase 配置检查
        </h1>

        <div className="space-y-4 mb-6">
          <button
            onClick={checkConfig}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? "检查中..." : "检查配置状态"}
          </button>

          <button
            onClick={testUpload}
            disabled={loading || !result}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 ml-4"
          >
            {loading ? "测试中..." : "测试上传"}
          </button>
        </div>

        {result && (
          <div className="bg-gray-50 p-4 rounded-lg">
            <h2 className="text-lg font-semibold mb-3">检查结果</h2>
            <pre className="text-sm bg-gray-800 text-green-400 p-4 rounded overflow-auto">
              {JSON.stringify(result, null, 2)}
            </pre>

            {result.configuration_status && (
              <div className="mt-4 p-4 rounded-lg bg-white border">
                <h3 className="font-semibold mb-2">配置状态分析</h3>
                <div className="space-y-2">
                  <div
                    className={`flex items-center space-x-2 ${
                      result.configuration_status.supabase_url === "configured"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    <span>
                      {result.configuration_status.supabase_url === "configured"
                        ? "✅"
                        : "❌"}
                    </span>
                    <span>
                      SUPABASE_URL: {result.configuration_status.supabase_url}
                    </span>
                  </div>
                  <div
                    className={`flex items-center space-x-2 ${
                      result.configuration_status.supabase_key === "configured"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    <span>
                      {result.configuration_status.supabase_key === "configured"
                        ? "✅"
                        : "❌"}
                    </span>
                    <span>
                      SUPABASE_SERVICE_ROLE_KEY:{" "}
                      {result.configuration_status.supabase_key}
                    </span>
                  </div>
                </div>

                {result.configuration_status.supabase_key === "missing" && (
                  <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded">
                    <h4 className="font-semibold text-red-800 mb-2">
                      ❌ 服务角色密钥缺失
                    </h4>
                    <p className="text-red-700 text-sm">
                      请在环境变量中设置 <code>SUPABASE_SERVICE_ROLE_KEY</code>
                      。 您可以在 Supabase 项目的 Settings → API 中找到
                      service_role 密钥。
                    </p>
                  </div>
                )}

                {result.testResult?.error && (
                  <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded">
                    <h4 className="font-semibold text-red-800 mb-2">
                      ❌ 上传测试失败
                    </h4>
                    <p className="text-red-700 text-sm">
                      {result.testResult.error}
                    </p>

                    {result.testResult.error.includes(
                      "Invalid Compact JWS",
                    ) && (
                      <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded">
                        <p className="text-yellow-800 text-xs">
                          <strong>可能原因：</strong>{" "}
                          服务角色密钥格式不正确或者仍在使用匿名密钥。
                          请确保设置的是 <strong>service_role</strong>{" "}
                          密钥，不是 <strong>anon</strong> 密钥。
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {result.testResult?.success && (
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
                    <h4 className="font-semibold text-green-800 mb-2">
                      ✅ 上传测试成功
                    </h4>
                    <p className="text-green-700 text-sm">
                      配置正确！测试图片已成功上传到:
                      <a
                        href={result.testResult.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline ml-1"
                      >
                        {result.testResult.url}
                      </a>
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-2">📋 检查清单</h3>
          <ul className="text-blue-700 text-sm space-y-1">
            <li>• 确保 SUPABASE_URL 已设置</li>
            <li>• 确保 SUPABASE_SERVICE_ROLE_KEY 已设置（不是 anon 密钥）</li>
            <li>• 确保 service_role 密钥以 "eyJ" 开头（JWT 格式）</li>
            <li>• 确保 Supabase 项目的 clothing-images 存储桶已创建</li>
            <li>• 确保存储桶策略允许服务角色上传文件</li>
          </ul>
        </div>

        <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
          <h3 className="font-semibold text-yellow-800 mb-2">
            🔧 如何获取正确的密钥
          </h3>
          <ol className="text-yellow-700 text-sm space-y-1">
            <li>1. 登录到 Supabase 项目控制台</li>
            <li>2. 点击侧边栏的 "Settings"（设置）</li>
            <li>3. 点击 "API"</li>
            <li>4. 在 "Project API keys" 部分找到 "service_role" 密钥</li>
            <li>5. 复制完整的密钥（应该是一个很长的 JWT token）</li>
            <li>6. 确保设置的环境变量名为 SUPABASE_SERVICE_ROLE_KEY</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
