"use client";

import { useState } from "react";

export default function DoubaoAPITest() {
  const [testResults, setTestResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedTest, setSelectedTest] = useState("basic");

  const runTest = async (testType) => {
    setLoading(true);
    setSelectedTest(testType);

    try {
      const response = await fetch(`/api/doubao-test?test=${testType}`);
      const data = await response.json();
      setTestResults(data);
    } catch (error) {
      setTestResults({
        success: false,
        error: error.message,
        timestamp: new Date().toISOString(),
      });
    }

    setLoading(false);
  };

  const renderTestResult = (test, name) => {
    if (!test) return null;

    const statusColor = test.success ? "text-green-600" : "text-red-600";
    const bgColor = test.success ? "bg-green-50" : "bg-red-50";

    return (
      <div key={name} className={`p-4 rounded-lg ${bgColor} mb-4`}>
        <div className="flex items-center gap-2 mb-2">
          <span className={`font-semibold ${statusColor}`}>
            {test.success ? "✅" : "❌"} {name}
          </span>
          {test.status && (
            <span className="text-sm text-gray-600">
              HTTP {test.status} {test.statusText}
            </span>
          )}
        </div>

        {test.error && (
          <div className="text-red-700 text-sm mb-2">
            <strong>Error:</strong> {test.error}
          </div>
        )}

        {test.body && (
          <details className="mt-2">
            <summary className="cursor-pointer text-sm text-gray-600">
              Show Response Body
            </summary>
            <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-auto max-h-40">
              {test.body}
            </pre>
          </details>
        )}

        {test.headers && (
          <details className="mt-2">
            <summary className="cursor-pointer text-sm text-gray-600">
              Show Headers
            </summary>
            <pre className="mt-2 p-2 bg-gray-100 rounded text-xs">
              {JSON.stringify(test.headers, null, 2)}
            </pre>
          </details>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Doubao API Connection Test
          </h1>
          <p className="text-gray-600 mb-6">
            Test your Doubao API connection to diagnose the 404 error you're
            experiencing.
          </p>

          {/* Test Buttons */}
          <div className="flex flex-wrap gap-3 mb-6">
            <button
              onClick={() => runTest("basic")}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading && selectedTest === "basic"
                ? "Testing..."
                : "Test Basic API"}
            </button>

            <button
              onClick={() => runTest("content")}
              disabled={loading}
              className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading && selectedTest === "content"
                ? "Testing..."
                : "Test Video Generation"}
            </button>

            <button
              onClick={() => runTest("endpoints")}
              disabled={loading}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading && selectedTest === "endpoints"
                ? "Testing..."
                : "Test Alternative Endpoints"}
            </button>

            <button
              onClick={() => runTest("all")}
              disabled={loading}
              className="px-4 py-2 bg-gray-800 text-white rounded hover:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading && selectedTest === "all"
                ? "Testing..."
                : "Run All Tests"}
            </button>
          </div>

          {loading && (
            <div className="flex items-center gap-2 mb-6">
              <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-gray-600">Running API tests...</span>
            </div>
          )}

          {/* Results */}
          {testResults && (
            <div className="space-y-4">
              <div className="border-t pt-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Test Results
                </h2>

                {/* Overall Status */}
                <div
                  className={`p-4 rounded-lg mb-4 ${testResults.success ? "bg-green-50" : "bg-red-50"}`}
                >
                  <div
                    className={`font-semibold ${testResults.success ? "text-green-700" : "text-red-700"}`}
                  >
                    {testResults.success
                      ? "✅ Tests Completed"
                      : "❌ Tests Failed"}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    API Key Status:{" "}
                    <span className="font-mono">
                      {testResults.apiKeyStatus || "unknown"}
                    </span>
                  </div>
                  {testResults.timestamp && (
                    <div className="text-xs text-gray-500 mt-1">
                      {new Date(testResults.timestamp).toLocaleString()}
                    </div>
                  )}
                </div>

                {/* Individual Test Results */}
                {testResults.tests &&
                  Object.entries(testResults.tests).map(
                    ([testName, testData]) => {
                      if (testName === "endpoints" && testData) {
                        return (
                          <div key={testName}>
                            <h3 className="font-semibold text-gray-800 mb-2">
                              Alternative Endpoints
                            </h3>
                            {Object.entries(testData).map(
                              ([endpoint, result]) =>
                                renderTestResult(result, endpoint),
                            )}
                          </div>
                        );
                      }
                      return renderTestResult(testData, testName);
                    },
                  )}

                {/* Global Error */}
                {testResults.error && !testResults.tests && (
                  <div className="bg-red-50 p-4 rounded-lg">
                    <div className="text-red-700 font-semibold">
                      ❌ Test Failed
                    </div>
                    <div className="text-red-600 text-sm mt-1">
                      {testResults.error}
                    </div>
                  </div>
                )}
              </div>

              {/* Troubleshooting Tips */}
              <div className="border-t pt-6">
                <h3 className="font-semibold text-gray-800 mb-3">
                  🔧 Troubleshooting Tips
                </h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <div>
                    • If API Key is missing: Add{" "}
                    <code className="bg-gray-100 px-1 rounded">
                      DOUBAO_API_KEY
                    </code>{" "}
                    to your environment variables
                  </div>
                  <div>
                    • If getting 404 errors: The API endpoint might have changed
                    - check Doubao documentation
                  </div>
                  <div>
                    • If getting 401 errors: Your API key might be invalid or
                    expired
                  </div>
                  <div>
                    • If getting 403 errors: Your account might not have access
                    to the video generation model
                  </div>
                  <div>
                    • If all tests fail: Check if Doubao API is accessible from
                    your region
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
