"use client";

import { useState } from "react";

export default function TestHttpUrlFix() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [logs, setLogs] = useState([]);

  const addLog = (message, type = "info") => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, { timestamp, message, type }]);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResult(null);
      setError(null);
      setLogs([]);
      addLog(`已选择文件: ${file.name} (${Math.round(file.size / 1024)}KB)`);
    }
  };

  const handleTest = async () => {
    if (!selectedFile) {
      addLog("请先选择图片", "error");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    addLog("开始测试 HTTP URL 修复方案...", "info");

    try {
      // 读取文件为 base64
      addLog("读取文件为 base64...", "info");
      const reader = new FileReader();

      const base64Promise = new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
      });

      reader.readAsDataURL(selectedFile);
      const base64Data = await base64Promise;

      addLog(
        `Base64 编码完成: ${Math.round(base64Data.length / 1024)}KB`,
        "success",
      );

      // 调用新的 HTTP URL 测试 API
      addLog("调用 /api/test-background-removal-http...", "info");
      const startTime = Date.now();

      const response = await fetch("/api/test-background-removal-http", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image_url: base64Data,
          model: "u2netcloth",
          alpha_matting: false,
        }),
      });

      const duration = ((Date.now() - startTime) / 1000).toFixed(2);
      addLog(`API 响应时间: ${duration}秒`, "info");

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error || errorData.details || `HTTP ${response.status}`,
        );
      }

      const data = await response.json();
      setResult(data);

      if (data.success) {
        addLog("✅ 背景移除成功！", "success");
        addLog(`上传到 Supabase: ${data.uploaded_url}`, "success");
        addLog(`处理结果: ${data.processed_url}`, "success");
      } else {
        addLog(`❌ 背景移除失败: ${data.error}`, "error");
      }
    } catch (err) {
      console.error("Test error:", err);
      setError(err.message);
      addLog(`❌ 错误: ${err.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            🔧 HTTP URL 修复方案测试
          </h1>
          <p className="text-gray-600">
            通过上传到 Supabase 获取 HTTP URL，避免 data URI 问题
          </p>
        </div>

        {/* 修复说明 */}
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl shadow-lg p-6 mb-6 text-white">
          <h2 className="text-xl font-bold mb-3">✨ 修复内容</h2>
          <div className="space-y-2 text-sm">
            <div className="flex items-start gap-2">
              <span className="text-yellow-300">1️⃣</span>
              <span>Base64 padding 自动修复</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-yellow-300">2️⃣</span>
              <span>图片数据完整性验证（检查文件头）</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-yellow-300">3️⃣</span>
              <span>使用 Sharp 重新处理图片确保格式正确</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-yellow-300">4️⃣</span>
              <span>上传到 Supabase 获取 HTTP URL</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-yellow-300">5️⃣</span>
              <span>使用 HTTP URL 而不是 data URI 调用 Replicate</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 左侧：上传和控制 */}
          <div className="space-y-6">
            {/* 文件上传 */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                📤 上传图片
              </h2>

              <input
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="block w-full text-sm text-gray-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-full file:border-0
                  file:text-sm file:font-semibold
                  file:bg-indigo-50 file:text-indigo-700
                  hover:file:bg-indigo-100
                  cursor-pointer mb-4"
              />

              {previewUrl && (
                <div className="mt-4">
                  <p className="text-sm text-gray-600 mb-2">原始图片预览：</p>
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="w-full h-auto rounded-lg border-2 border-gray-200"
                  />
                </div>
              )}

              <button
                onClick={handleTest}
                disabled={!selectedFile || loading}
                className={`w-full mt-4 px-6 py-3 rounded-lg font-semibold text-white transition-all
                  ${
                    loading || !selectedFile
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 shadow-lg"
                  }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    处理中...
                  </span>
                ) : (
                  "🚀 开始测试 HTTP URL 修复"
                )}
              </button>
            </div>

            {/* 日志面板 */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                📋 处理日志
              </h2>
              <div className="bg-gray-900 rounded-lg p-4 h-64 overflow-y-auto font-mono text-sm">
                {logs.length === 0 ? (
                  <div className="text-gray-500 text-center py-8">
                    等待开始测试...
                  </div>
                ) : (
                  logs.map((log, index) => (
                    <div
                      key={index}
                      className={`mb-1 ${
                        log.type === "error"
                          ? "text-red-400"
                          : log.type === "success"
                            ? "text-green-400"
                            : "text-gray-300"
                      }`}
                    >
                      <span className="text-gray-500">[{log.timestamp}]</span>{" "}
                      {log.message}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* 右侧：结果显示 */}
          <div className="space-y-6">
            {/* 错误显示 */}
            {error && (
              <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-red-800 mb-2">❌ 错误</h2>
                <p className="text-red-600 font-mono text-sm break-all">
                  {error}
                </p>
              </div>
            )}

            {/* 成功结果 */}
            {result && result.success && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">
                  ✅ 处理成功
                </h2>

                {/* 处理详情 */}
                <div className="space-y-3 mb-6">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-sm font-semibold text-gray-700 mb-1">
                      处理方法：
                    </p>
                    <p className="text-sm text-gray-600">{result.method}</p>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-sm font-semibold text-gray-700 mb-1">
                      上传 URL：
                    </p>
                    <p className="text-xs text-gray-600 break-all">
                      {result.uploaded_url}
                    </p>
                  </div>

                  {result.processing_details && (
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-sm font-semibold text-gray-700 mb-1">
                        处理详情：
                      </p>
                      <ul className="text-xs text-gray-600 space-y-1">
                        <li>
                          ✅ Sharp 处理:{" "}
                          {result.processing_details.sharp_processing
                            ? "是"
                            : "否"}
                        </li>
                        <li>
                          ✅ Supabase 上传:{" "}
                          {result.processing_details.supabase_upload
                            ? "是"
                            : "否"}
                        </li>
                        <li>
                          ✅ 格式转换:{" "}
                          {result.processing_details.format_conversion}
                        </li>
                      </ul>
                    </div>
                  )}
                </div>

                {/* 结果图片 */}
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-2">
                    处理后的图片：
                  </p>
                  <img
                    src={result.processed_url}
                    alt="Result"
                    className="w-full h-auto rounded-lg border-2 border-green-200"
                  />
                </div>
              </div>
            )}

            {/* 对比说明 */}
            <div className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl shadow-lg p-6 text-white">
              <h2 className="text-xl font-bold mb-3">🔍 修复原理</h2>
              <div className="space-y-3 text-sm">
                <div className="bg-white/10 rounded-lg p-3">
                  <p className="font-semibold mb-1">❌ 问题原因：</p>
                  <p className="text-xs">
                    Replicate API 对大型 data URI 支持不佳，可能导致 "broken
                    data stream" 错误
                  </p>
                </div>

                <div className="bg-white/10 rounded-lg p-3">
                  <p className="font-semibold mb-1">✅ 解决方案：</p>
                  <p className="text-xs">
                    将图片上传到 Supabase 获取稳定的 HTTP URL，确保 Replicate
                    可以正确读取
                  </p>
                </div>

                <div className="bg-white/10 rounded-lg p-3">
                  <p className="font-semibold mb-1">🎯 额外优化：</p>
                  <p className="text-xs">
                    使用 Sharp 重新处理图片，确保格式兼容性和数据完整性
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
