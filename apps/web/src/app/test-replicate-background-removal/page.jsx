"use client";

import { useState } from "react";

export default function TestReplicateBackgroundRemoval() {
  const [configInfo, setConfigInfo] = useState(null);
  const [testResult, setTestResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState("u2netcloth");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [fileInfo, setFileInfo] = useState(null); // 🚀 新增：文件信息
  const [sizeWarning, setSizeWarning] = useState(null); // 🚀 新增：大小警告

  // Load configuration info
  const loadConfigInfo = async () => {
    try {
      const response = await fetch("/api/replicate-test");
      const data = await response.json();
      setConfigInfo(data);
    } catch (error) {
      console.error("Failed to load config:", error);
      setConfigInfo({ error: error.message });
    }
  };

  // 🚀 新增：检查文件大小并提供建议
  const checkFileSize = (file) => {
    const sizeKB = Math.round(file.size / 1024);
    const sizeMB = (sizeKB / 1024).toFixed(2);

    const info = {
      name: file.name,
      sizeKB,
      sizeMB,
      type: file.type,
    };

    setFileInfo(info);

    if (sizeKB > 1536) {
      // 1.5MB limit
      setSizeWarning({
        type: "error",
        message: `Image too large: ${sizeMB}MB (${sizeKB}KB)`,
        suggestion: "Please compress your image to under 1.5MB before testing",
        tools: [
          "• TinyPNG.com - Online compression",
          "• Squoosh.app - Google's image optimizer",
          "• Resize to 1024x1024 pixels or smaller",
        ],
      });
      return false;
    } else if (sizeKB > 1024) {
      // 1MB warning
      setSizeWarning({
        type: "warning",
        message: `Large image detected: ${sizeMB}MB (${sizeKB}KB)`,
        suggestion:
          "Processing may be slower. Consider compressing for better performance.",
        tools: [],
      });
      return true;
    } else if (sizeKB > 512) {
      // 512KB info
      setSizeWarning({
        type: "info",
        message: `Good size: ${sizeMB}MB (${sizeKB}KB)`,
        suggestion: "Image size is good for processing.",
        tools: [],
      });
      return true;
    } else {
      setSizeWarning({
        type: "success",
        message: `Optimal size: ${sizeMB}MB (${sizeKB}KB)`,
        suggestion: "Perfect size for fast processing!",
        tools: [],
      });
      return true;
    }
  };

  // Handle file selection
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (!file) {
      setSelectedFile(null);
      setPreviewImage(null);
      setFileInfo(null);
      setSizeWarning(null);
      setTestResult(null); // 清除之前的测试结果
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    // 🚀 检查文件大小
    const sizeOk = checkFileSize(file);

    setSelectedFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewImage(e.target.result);
    };
    reader.readAsDataURL(file);

    // 清除之前的测试结果
    setTestResult(null);
  };

  // Test background removal
  const testBackgroundRemoval = async () => {
    if (!selectedFile) {
      alert("Please select an image first");
      return;
    }

    // 🚀 再次检查文件大小
    if (fileInfo && fileInfo.sizeKB > 1536) {
      alert("Image too large for processing. Please compress it first.");
      return;
    }

    setLoading(true);
    setTestResult(null);

    try {
      // Convert file to base64
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64Data = e.target.result;

        const response = await fetch("/api/replicate-test", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            image_base64: base64Data,
            model: selectedModel,
            alpha_matting: false,
          }),
        });

        const result = await response.json();
        setTestResult(result);
        setLoading(false);
      };

      reader.readAsDataURL(selectedFile);
    } catch (error) {
      console.error("Test failed:", error);
      setTestResult({
        success: false,
        error: error.message,
        // 🚀 添加更多错误上下文
        error_context: {
          file_size_kb: fileInfo?.sizeKB,
          file_type: fileInfo?.type,
          timestamp: new Date().toISOString(),
        },
      });
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          🚀 Replicate Background Removal Test
        </h1>

        {/* Configuration Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Configuration Status</h2>

          <button
            onClick={loadConfigInfo}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 mb-4"
          >
            Check Configuration
          </button>

          {configInfo && (
            <div className="bg-gray-50 p-4 rounded">
              <pre className="text-sm overflow-auto">
                {JSON.stringify(configInfo, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Test Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">
            Background Removal Test
          </h2>

          {/* Model Selection */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">
              Select Model:
            </label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="border border-gray-300 rounded px-3 py-2"
            >
              <option value="u2net">U²-Net (General purpose)</option>
              <option value="u2netcloth">
                U²-Net Cloth (Optimized for clothing)
              </option>
              <option value="silueta">Silueta</option>
              <option value="isnet-general-use">IS-Net General</option>
            </select>
          </div>

          {/* File Upload */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">
              Select Image:
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="border border-gray-300 rounded px-3 py-2 w-full"
            />

            {/* 🚀 新增：文件大小限制说明 */}
            <p className="text-sm text-gray-600 mt-1">
              📏 Maximum file size: 1.5MB (1536KB). Optimal size: under 1MB for
              best performance.
            </p>
          </div>

          {/* 🚀 新增：文件信息和大小警告 */}
          {fileInfo && (
            <div className="mb-4">
              <div className="bg-gray-50 p-3 rounded border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{fileInfo.name}</p>
                    <p className="text-sm text-gray-600">
                      {fileInfo.sizeMB}MB ({fileInfo.sizeKB}KB) •{" "}
                      {fileInfo.type}
                    </p>
                  </div>
                  <div className="text-right">
                    {sizeWarning && (
                      <span
                        className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded ${
                          sizeWarning.type === "error"
                            ? "bg-red-100 text-red-800"
                            : sizeWarning.type === "warning"
                              ? "bg-yellow-100 text-yellow-800"
                              : sizeWarning.type === "info"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-green-100 text-green-800"
                        }`}
                      >
                        {sizeWarning.type === "error"
                          ? "❌"
                          : sizeWarning.type === "warning"
                            ? "⚠️"
                            : sizeWarning.type === "info"
                              ? "ℹ️"
                              : "✅"}{" "}
                        {sizeWarning.message}
                      </span>
                    )}
                  </div>
                </div>

                {sizeWarning && sizeWarning.suggestion && (
                  <div className="mt-2">
                    <p className="text-sm text-gray-700">
                      {sizeWarning.suggestion}
                    </p>
                    {sizeWarning.tools && sizeWarning.tools.length > 0 && (
                      <div className="mt-1">
                        <p className="text-xs font-medium text-gray-600">
                          Compression tools:
                        </p>
                        <ul className="text-xs text-gray-600">
                          {sizeWarning.tools.map((tool, index) => (
                            <li key={index}>{tool}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Preview */}
          {previewImage && (
            <div className="mb-4">
              <h3 className="text-lg font-medium mb-2">Original Image:</h3>
              <img
                src={previewImage}
                alt="Original"
                className="max-w-xs max-h-64 object-contain border rounded"
              />
            </div>
          )}

          {/* Test Button */}
          <button
            onClick={testBackgroundRemoval}
            disabled={
              loading || !selectedFile || (fileInfo && fileInfo.sizeKB > 1536)
            }
            className={`px-6 py-3 rounded font-medium ${
              loading || !selectedFile || (fileInfo && fileInfo.sizeKB > 1536)
                ? "bg-gray-400 text-white cursor-not-allowed"
                : "bg-green-500 text-white hover:bg-green-600"
            }`}
          >
            {loading
              ? "Processing..."
              : !selectedFile
                ? "Select an image first"
                : fileInfo && fileInfo.sizeKB > 1536
                  ? "Image too large"
                  : "Test Background Removal"}
          </button>
        </div>

        {/* Results Section */}
        {testResult && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Test Results</h2>

            {testResult.success ? (
              <div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  {/* Original */}
                  <div>
                    <h3 className="text-lg font-medium mb-2">Original:</h3>
                    {previewImage && (
                      <img
                        src={previewImage}
                        alt="Original"
                        className="max-w-full max-h-64 object-contain border rounded"
                      />
                    )}
                  </div>

                  {/* Processed */}
                  <div>
                    <h3 className="text-lg font-medium mb-2">
                      Background Removed:
                    </h3>
                    {testResult.replicate_result?.segmented_image && (
                      <img
                        src={testResult.replicate_result.segmented_image}
                        alt="Background Removed"
                        className="max-w-full max-h-64 object-contain border rounded bg-gray-100"
                      />
                    )}
                  </div>
                </div>

                {/* Performance Info */}
                <div className="bg-green-50 p-4 rounded">
                  <h4 className="font-medium text-green-800 mb-2">
                    ✅ Success!
                  </h4>
                  <p className="text-green-700">
                    Processing time:{" "}
                    {(testResult.test_duration_ms / 1000).toFixed(1)}s
                  </p>
                  <p className="text-green-700">
                    Model used: {testResult.test_parameters?.model}
                  </p>
                  {testResult.replicate_result?.analysis && (
                    <p className="text-green-700">
                      Replicate processing:{" "}
                      {testResult.replicate_result.analysis.total_processing_time?.toFixed(
                        1,
                      )}
                      s
                    </p>
                  )}
                </div>

                {/* Raw Data */}
                <details className="mt-4">
                  <summary className="cursor-pointer font-medium">
                    View Raw Data
                  </summary>
                  <div className="bg-gray-50 p-4 rounded mt-2">
                    <pre className="text-xs overflow-auto">
                      {JSON.stringify(testResult, null, 2)}
                    </pre>
                  </div>
                </details>
              </div>
            ) : (
              <div className="bg-red-50 p-4 rounded">
                <h4 className="font-medium text-red-800 mb-2">
                  ❌ Test Failed
                </h4>
                <p className="text-red-700">Error: {testResult.error}</p>

                {/* 🚀 新增：针对常见错误的建议 */}
                {testResult.error && (
                  <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                    <h5 className="font-medium text-yellow-800 mb-2">
                      💡 Troubleshooting:
                    </h5>
                    <div className="text-sm text-yellow-700">
                      {testResult.error.includes("too large") ||
                      testResult.error.includes("Body size limit") ? (
                        <div>
                          <p className="font-medium">Image Size Issue:</p>
                          <ul className="list-disc list-inside mt-1 space-y-1">
                            <li>Your image is too large for processing</li>
                            <li>Compress your image to under 1.5MB</li>
                            <li>Try resizing to 1024x1024 pixels or smaller</li>
                            <li>Use tools like TinyPNG.com or Squoosh.app</li>
                          </ul>
                        </div>
                      ) : testResult.error.includes("REPLICATE_API_TOKEN") ? (
                        <div>
                          <p className="font-medium">Configuration Issue:</p>
                          <ul className="list-disc list-inside mt-1 space-y-1">
                            <li>Replicate API token is not configured</li>
                            <li>
                              Get a token from:{" "}
                              <a
                                href="https://replicate.com/account/api-tokens"
                                target="_blank"
                                className="text-blue-600 underline"
                              >
                                replicate.com/account/api-tokens
                              </a>
                            </li>
                            <li>
                              Set REPLICATE_API_TOKEN environment variable
                            </li>
                          </ul>
                        </div>
                      ) : (
                        <div>
                          <p className="font-medium">General Error:</p>
                          <ul className="list-disc list-inside mt-1 space-y-1">
                            <li>Check your internet connection</li>
                            <li>Verify the image file is not corrupted</li>
                            <li>Try with a different image</li>
                            <li>Check the console for more details</li>
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {testResult.configuration && (
                  <div className="mt-4">
                    <h5 className="font-medium">Configuration Status:</h5>
                    <pre className="text-sm bg-white p-2 rounded mt-1">
                      {JSON.stringify(testResult.configuration, null, 2)}
                    </pre>
                  </div>
                )}

                {/* 🚀 显示错误上下文 */}
                {testResult.error_context && (
                  <div className="mt-4">
                    <h5 className="font-medium">Error Context:</h5>
                    <pre className="text-sm bg-white p-2 rounded mt-1">
                      {JSON.stringify(testResult.error_context, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Instructions */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-8">
          <h3 className="text-lg font-semibold text-yellow-800 mb-2">
            🔧 Setup Instructions
          </h3>
          <div className="text-yellow-700 space-y-2">
            <p>
              1. Get a Replicate API token from:{" "}
              <a
                href="https://replicate.com/account/api-tokens"
                target="_blank"
                className="text-blue-600 underline"
              >
                https://replicate.com/account/api-tokens
              </a>
            </p>
            <p>
              2. Add the environment variable:{" "}
              <code className="bg-white px-1 rounded">
                REPLICATE_API_TOKEN=your_token_here
              </code>
            </p>
            <p>
              3. The integration uses the{" "}
              <code className="bg-white px-1 rounded">cjwbw/rembg</code> model
              for professional background removal
            </p>
            <p>
              4. For clothing items, the{" "}
              <code className="bg-white px-1 rounded">u2netcloth</code> model is
              recommended
            </p>
            {/* 🚀 新增：文件大小指导 */}
            <p>
              5. <strong>Image size limits:</strong> Keep images under 1.5MB for
              processing. Use compression tools if needed: TinyPNG.com,
              Squoosh.app, or resize to 1024×1024 pixels.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
