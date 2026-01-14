"use client";

import { useState } from "react";

export default function TestUploadConfig() {
  const [testResult, setTestResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const testConfiguration = async () => {
    setLoading(true);
    setTestResult(null);

    try {
      // 创建一个简单的测试图片 (1x1 红色像素)
      const testBase64 =
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==";

      console.log("🚀 Testing upload with base64 image...");

      const response = await fetch("/api/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          base64: testBase64,
          type: "image/png",
          name: "test-config.png",
          fileName: "test-config.png",
          folder: "test",
          bucket: "clothing-images",
        }),
      });

      const responseText = await response.text();

      console.log("📊 Response status:", response.status);
      console.log("📄 Response text:", responseText);

      let responseData;
      try {
        responseData = JSON.parse(responseText);
      } catch {
        responseData = { raw_response: responseText };
      }

      setTestResult({
        success: response.ok,
        status: response.status,
        data: responseData,
        rawResponse: responseText,
      });
    } catch (error) {
      console.error("❌ Test error:", error);
      setTestResult({
        success: false,
        error: error.message,
        stack: error.stack,
      });
    } finally {
      setLoading(false);
    }
  };

  const checkEnvironmentVars = () => {
    // 检查环境变量 (客户端不能直接访问，但可以通过API检查)
    console.log("🔍 Environment variables check:");
    console.log(
      "- NEXT_PUBLIC_SUPABASE_URL:",
      process.env.NEXT_PUBLIC_SUPABASE_URL ? "✅ Set" : "❌ Missing",
    );
    console.log("- Other Supabase vars need to be checked server-side");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">
            🔧 Upload Configuration Test
          </h1>

          <div className="space-y-4 mb-6">
            <button
              onClick={checkEnvironmentVars}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              1️⃣ Check Environment Variables (Console)
            </button>

            <button
              onClick={testConfiguration}
              disabled={loading}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 font-medium ml-4"
            >
              {loading ? "Testing..." : "2️⃣ Test Upload API"}
            </button>
          </div>

          {testResult && (
            <div className="mb-8">
              <h2 className="text-2xl font-semibold mb-4 text-gray-800">
                🧪 Test Result
              </h2>

              <div
                className={`p-4 rounded-lg ${
                  testResult.success
                    ? "bg-green-50 border border-green-200"
                    : "bg-red-50 border border-red-200"
                }`}
              >
                <div className="flex items-center mb-3">
                  <span className="text-2xl mr-2">
                    {testResult.success ? "✅" : "❌"}
                  </span>
                  <span
                    className={`text-lg font-semibold ${
                      testResult.success ? "text-green-800" : "text-red-800"
                    }`}
                  >
                    {testResult.success ? "Upload Successful" : "Upload Failed"}
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <strong>Status:</strong>{" "}
                    {testResult.status || "No response"}
                  </div>

                  {testResult.success && testResult.data?.url && (
                    <div>
                      <strong>URL:</strong>{" "}
                      <a
                        href={testResult.data.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline"
                      >
                        {testResult.data.url}
                      </a>
                    </div>
                  )}

                  {testResult.error && (
                    <div>
                      <strong>Error:</strong> {testResult.error}
                    </div>
                  )}

                  <details>
                    <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-800">
                      View Full Response
                    </summary>
                    <pre className="text-xs bg-gray-800 text-green-400 p-4 rounded overflow-auto mt-2">
                      {JSON.stringify(testResult, null, 2)}
                    </pre>
                  </details>

                  <details>
                    <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-800">
                      View Raw Response
                    </summary>
                    <pre className="text-xs bg-gray-800 text-white p-4 rounded overflow-auto mt-2">
                      {testResult.rawResponse}
                    </pre>
                  </details>
                </div>
              </div>
            </div>
          )}

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-yellow-800 mb-4">
              🔍 Common Upload Issues
            </h2>

            <div className="space-y-4 text-yellow-900">
              <div>
                <h3 className="font-semibold mb-2">
                  ❌ Empty Error Object `{}`
                </h3>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li>Missing Supabase environment variables</li>
                  <li>Wrong Supabase URL or Service Role Key</li>
                  <li>Bucket "clothing-images" doesn't exist</li>
                  <li>RLS policies blocking storage uploads</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-2">
                  🔑 Required Environment Variables
                </h3>
                <div className="bg-white p-3 rounded font-mono text-xs">
                  <div>SUPABASE_URL=https://your-project.supabase.co</div>
                  <div>SUPABASE_SERVICE_ROLE_KEY=eyJ...</div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">🗂️ Supabase Storage Setup</h3>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li>Go to your Supabase project → Storage</li>
                  <li>Create a bucket called "clothing-images"</li>
                  <li>Set it as public or configure RLS policies</li>
                  <li>Test upload permissions</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
