"use client";

import { useState } from "react";

export default function DiagnoseUploadError() {
  const [configInfo, setConfigInfo] = useState(null);
  const [testResult, setTestResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const checkConfiguration = async () => {
    setLoading(true);
    try {
      // Get configuration status from the upload API
      const response = await fetch("/api/upload");
      const data = await response.json();
      setConfigInfo(data);
    } catch (error) {
      setConfigInfo({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const testUpload = async () => {
    setLoading(true);
    try {
      // Create a tiny test image (1x1 red pixel PNG)
      const testBase64 =
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==";

      const response = await fetch("/api/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          base64: testBase64,
          fileName: "test_diagnostic",
          folder: "test",
          bucket: "clothing-images",
        }),
      });

      const data = await response.json();
      setTestResult({
        success: response.ok,
        status: response.status,
        data: data,
      });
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
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">
            🔍 Upload Error Diagnosis
          </h1>

          <div className="space-y-4 mb-6">
            <button
              onClick={checkConfiguration}
              disabled={loading}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 font-medium"
            >
              {loading ? "Checking..." : "1️⃣ Check Configuration"}
            </button>

            <button
              onClick={testUpload}
              disabled={loading}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 font-medium ml-4"
            >
              {loading ? "Testing..." : "2️⃣ Test Upload"}
            </button>
          </div>

          {/* Configuration Info */}
          {configInfo && (
            <div className="mb-8">
              <h2 className="text-2xl font-semibold mb-4 text-gray-800">
                📋 Configuration Status
              </h2>

              {/* Environment Check */}
              {configInfo.environment_check && (
                <div className="bg-gray-50 p-4 rounded-lg mb-4">
                  <h3 className="font-semibold text-lg mb-3">
                    Environment Variables
                  </h3>
                  <div className="space-y-2">
                    {Object.entries(configInfo.environment_check).map(
                      ([key, value]) => (
                        <div
                          key={key}
                          className="flex items-center justify-between p-2 bg-white rounded"
                        >
                          <code className="text-sm font-mono">{key}</code>
                          <span
                            className={`text-sm font-medium ${
                              value.includes("✅")
                                ? "text-green-600"
                                : value.includes("⚠️")
                                  ? "text-yellow-600"
                                  : "text-red-600"
                            }`}
                          >
                            {value}
                          </span>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              )}

              {/* Configuration Status */}
              {configInfo.configuration_status && (
                <div className="bg-gray-50 p-4 rounded-lg mb-4">
                  <h3 className="font-semibold text-lg mb-3">
                    Configuration Status
                  </h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 bg-white rounded">
                      <span>Supabase URL</span>
                      <span
                        className={`font-medium ${
                          configInfo.configuration_status.supabase_url ===
                          "configured"
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {configInfo.configuration_status.supabase_url}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-white rounded">
                      <span>Service Role Key</span>
                      <span
                        className={`font-medium ${
                          configInfo.configuration_status.supabase_key ===
                          "configured"
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {configInfo.configuration_status.supabase_key}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-white rounded">
                      <span>Overall Status</span>
                      <span
                        className={`font-medium ${
                          configInfo.configuration_status.configured
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {configInfo.configuration_status.configured
                          ? "✅ Configured"
                          : "❌ Not Configured"}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Detailed Config */}
              {configInfo.configuration_status?.details && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-lg mb-3">
                    Detailed Configuration
                  </h3>
                  <pre className="text-xs bg-gray-800 text-green-400 p-4 rounded overflow-auto">
                    {JSON.stringify(
                      configInfo.configuration_status.details,
                      null,
                      2,
                    )}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* Test Result */}
          {testResult && (
            <div className="mb-8">
              <h2 className="text-2xl font-semibold mb-4 text-gray-800">
                🧪 Upload Test Result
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

                {testResult.success ? (
                  <div className="space-y-2">
                    <p className="text-green-700">
                      <strong>URL:</strong>{" "}
                      <a
                        href={testResult.data.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                      >
                        {testResult.data.url}
                      </a>
                    </p>
                    <p className="text-green-700">
                      <strong>Path:</strong> {testResult.data.path}
                    </p>
                    <p className="text-green-700">
                      <strong>Bucket:</strong> {testResult.data.bucket}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-red-700">
                      <strong>Error:</strong>{" "}
                      {testResult.data?.error || testResult.error}
                    </p>
                    {testResult.data?.details && (
                      <p className="text-red-700">
                        <strong>Details:</strong> {testResult.data.details}
                      </p>
                    )}
                  </div>
                )}

                <details className="mt-4">
                  <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-800">
                    View Full Response
                  </summary>
                  <pre className="text-xs bg-gray-800 text-green-400 p-4 rounded overflow-auto mt-2">
                    {JSON.stringify(testResult, null, 2)}
                  </pre>
                </details>
              </div>
            </div>
          )}

          {/* Troubleshooting Guide */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-blue-800 mb-4">
              🔧 Troubleshooting Guide
            </h2>

            <div className="space-y-4 text-blue-900">
              <div>
                <h3 className="font-semibold mb-2">
                  ❌ If Service Role Key is Missing:
                </h3>
                <ol className="list-decimal list-inside space-y-1 text-sm">
                  <li>Go to your Supabase project dashboard</li>
                  <li>Navigate to Settings → API</li>
                  <li>
                    Find the <code>service_role</code> key (NOT the{" "}
                    <code>anon</code> key)
                  </li>
                  <li>
                    Copy the full key (it should start with "eyJ" and be very
                    long)
                  </li>
                  <li>
                    Set it as <code>SUPABASE_SERVICE_ROLE_KEY</code> in your
                    environment variables
                  </li>
                </ol>
              </div>

              <div>
                <h3 className="font-semibold mb-2">
                  ❌ If Supabase URL is Missing:
                </h3>
                <ol className="list-decimal list-inside space-y-1 text-sm">
                  <li>Go to your Supabase project dashboard</li>
                  <li>Navigate to Settings → API</li>
                  <li>Copy the Project URL</li>
                  <li>
                    Set it as <code>SUPABASE_URL</code> in your environment
                    variables
                  </li>
                </ol>
              </div>

              <div>
                <h3 className="font-semibold mb-2">⚠️ Common Issues:</h3>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li>
                    Using <code>anon</code> key instead of{" "}
                    <code>service_role</code> key
                  </li>
                  <li>Typo in environment variable names</li>
                  <li>
                    Storage bucket "clothing-images" doesn't exist in Supabase
                  </li>
                  <li>RLS policies blocking uploads</li>
                  <li>Need to restart dev server after setting env vars</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-2">
                  ✅ Required Environment Variables:
                </h3>
                <div className="bg-white p-3 rounded font-mono text-xs">
                  <div>SUPABASE_URL=https://your-project.supabase.co</div>
                  <div>SUPABASE_SERVICE_ROLE_KEY=eyJ...</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
