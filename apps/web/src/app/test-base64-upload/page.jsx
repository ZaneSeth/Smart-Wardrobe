"use client";

import { useState } from "react";

export default function TestBase64Upload() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [task, setTask] = useState("background_removal");

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const testBase64Processing = async () => {
    if (!selectedFile || !previewUrl) {
      alert("请先选择一张图片");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      console.log("🚀 开始测试Base64图片处理...");

      const response = await fetch("/api/clothing/segment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image_url: previewUrl, // 发送Base64数据
          task: task,
        }),
      });

      if (!response.ok) {
        throw new Error(`处理失败: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log("✅ 处理结果:", data);
      setResult(data);
    } catch (error) {
      console.error("❌ 处理错误:", error);
      setResult({
        error: error.message,
        details: "处理过程中发生错误，请检查控制台日志",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            🧪 Base64图片上传和处理测试
          </h1>

          <div className="space-y-6">
            {/* 文件选择区域 */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
              <div className="text-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="file-input"
                />
                <label
                  htmlFor="file-input"
                  className="cursor-pointer bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                >
                  选择图片文件
                </label>
                <p className="text-gray-500 mt-2">支持 JPG、PNG、WebP 格式</p>
              </div>
            </div>

            {/* 图片预览 */}
            {previewUrl && (
              <div className="text-center">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  📱 原始图片预览
                </h3>
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="max-w-sm mx-auto rounded-lg shadow-md"
                />
                <p className="text-sm text-gray-500 mt-2">
                  Base64格式: {previewUrl.slice(0, 50)}...
                </p>
              </div>
            )}

            {/* 任务选择 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                选择处理任务:
              </label>
              <select
                value={task}
                onChange={(e) => setTask(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="background_removal">
                  背景移除 (红色边框+灰度)
                </option>
                <option value="edge_detection">
                  边缘检测 (蓝色边框+对比度)
                </option>
                <option value="clothing_mask">衣物蒙版 (绿色边框+反色)</option>
              </select>
            </div>

            {/* 测试按钮 */}
            <button
              onClick={testBase64Processing}
              disabled={loading || !selectedFile}
              className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
                loading || !selectedFile
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-green-500 text-white hover:bg-green-600"
              }`}
            >
              {loading ? "🔄 处理中..." : "🚀 开始Base64处理测试"}
            </button>

            {/* 结果显示 */}
            {result && (
              <div className="border rounded-lg p-4">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  📊 处理结果
                </h3>

                {result.error ? (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <p className="text-red-600 font-medium">
                      ❌ 错误: {result.error}
                    </p>
                    <p className="text-red-500 text-sm mt-1">
                      {result.details}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* 成功消息 */}
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <p className="text-green-600 font-medium">✅ 处理成功!</p>
                      <p className="text-green-700 text-sm mt-1">
                        {result.result?.message}
                      </p>
                    </div>

                    {/* 处理后的图片 */}
                    {result.result?.segmented_image && (
                      <div className="text-center">
                        <h4 className="font-medium text-gray-900 mb-2">
                          🎨 处理后的图片
                        </h4>
                        <img
                          src={result.result.segmented_image}
                          alt="Processed"
                          className="max-w-sm mx-auto rounded-lg shadow-md border-2 border-green-200"
                        />
                      </div>
                    )}

                    {/* 蒙版图片 */}
                    {result.result?.mask_image && (
                      <div className="text-center">
                        <h4 className="font-medium text-gray-900 mb-2">
                          🎭 蒙版图片
                        </h4>
                        <img
                          src={result.result.mask_image}
                          alt="Mask"
                          className="max-w-sm mx-auto rounded-lg shadow-md border-2 border-blue-200"
                        />
                      </div>
                    )}

                    {/* 处理信息 */}
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-2">
                        📋 处理信息
                      </h4>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p>
                          <span className="font-medium">任务类型:</span>{" "}
                          {result.task}
                        </p>
                        <p>
                          <span className="font-medium">处理方法:</span>{" "}
                          {result.result?.method}
                        </p>
                        <p>
                          <span className="font-medium">置信度:</span>{" "}
                          {Math.round((result.result?.confidence || 0) * 100)}%
                        </p>
                        <p>
                          <span className="font-medium">是否上传Base64:</span>{" "}
                          {result.result?.analysis?.base64_uploaded
                            ? "是"
                            : "否"}
                        </p>
                        <p>
                          <span className="font-medium">使用Uploadcare:</span>{" "}
                          {result.result?.analysis?.uploadcare_processing
                            ? "是"
                            : "否"}
                        </p>
                      </div>
                    </div>

                    {/* 原始响应数据 */}
                    <details className="text-sm">
                      <summary className="cursor-pointer font-medium text-gray-700 hover:text-gray-900">
                        📄 查看完整响应数据
                      </summary>
                      <pre className="bg-gray-100 p-4 rounded-lg mt-2 overflow-auto text-xs">
                        {JSON.stringify(result, null, 2)}
                      </pre>
                    </details>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 使用说明 */}
        <div className="mt-8 bg-blue-50 rounded-lg p-6">
          <h2 className="text-lg font-medium text-blue-900 mb-3">
            📚 测试说明
          </h2>
          <div className="text-blue-800 text-sm space-y-2">
            <p>• 这个页面用于测试Base64图片的自动上传和处理功能</p>
            <p>• 选择图片后，会转换为Base64格式发送到后端</p>
            <p>
              • 后端会自动检测Base64格式，上传到Uploadcare，然后应用处理效果
            </p>
            <p>• 你应该能看到明显的视觉效果差异（边框+滤镜）</p>
            <p>• 查看浏览器控制台和服务器日志了解详细处理过程</p>
          </div>
        </div>
      </div>
    </div>
  );
}
