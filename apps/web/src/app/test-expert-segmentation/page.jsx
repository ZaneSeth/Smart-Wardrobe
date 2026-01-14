"use client";

import { useState } from "react";

export default function TestExpertSegmentation() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [task, setTask] = useState("background_removal");

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async () => {
    if (!selectedFile) return;

    setLoading(true);
    setResult(null);

    try {
      // Convert file to base64
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64Image = e.target.result;

        // Call our expert segmentation API
        const response = await fetch("/api/clothing/segment", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            image_url: base64Image,
            task: task,
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setResult(data);
      };
      reader.readAsDataURL(selectedFile);
    } catch (error) {
      console.error("Error processing image:", error);
      setResult({
        error: "处理失败: " + error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            🎯 专家级图像分割测试
          </h1>

          <div className="mb-6">
            <label className="block text-lg font-medium text-gray-700 mb-3">
              选择处理任务:
            </label>
            <select
              value={task}
              onChange={(e) => setTask(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="background_removal">背景移除 (专家级)</option>
              <option value="edge_detection">边缘检测</option>
              <option value="clothing_mask">衣物蒙版</option>
            </select>
          </div>

          <div className="mb-6">
            <label className="block text-lg font-medium text-gray-700 mb-3">
              选择图片:
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {imagePreview && (
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-700 mb-3">
                原图预览:
              </h3>
              <img
                src={imagePreview}
                alt="原图"
                className="max-w-full h-auto rounded-lg shadow-md"
                style={{ maxHeight: "300px" }}
              />
            </div>
          )}

          <button
            onClick={processImage}
            disabled={!selectedFile || loading}
            className={`w-full py-4 px-6 rounded-lg text-white font-medium text-lg ${
              !selectedFile || loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 active:bg-blue-800"
            } transition-colors`}
          >
            {loading ? "🔄 专家分析中..." : "🚀 开始专家级处理"}
          </button>

          {loading && (
            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-3"></div>
                <span className="text-blue-800 font-medium">
                  AI专家正在进行精细分析，请稍候...
                </span>
              </div>
            </div>
          )}

          {result && (
            <div className="mt-8 space-y-6">
              {result.error ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-red-800 mb-2">
                    错误
                  </h3>
                  <p className="text-red-700">{result.error}</p>
                </div>
              ) : (
                <>
                  {/* 专家分析消息 */}
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h3 className="text-lg font-medium text-green-800 mb-2">
                      🎯 专家分析结果
                    </h3>
                    <div className="text-green-700 whitespace-pre-line">
                      {result.result.message}
                    </div>
                  </div>

                  {/* 处理结果图片 */}
                  {result.result.segmented_image && (
                    <div>
                      <h3 className="text-lg font-medium text-gray-700 mb-3">
                        ✨ 处理结果:
                      </h3>
                      <img
                        src={result.result.segmented_image}
                        alt="处理结果"
                        className="max-w-full h-auto rounded-lg shadow-md"
                        style={{ maxHeight: "400px" }}
                      />
                    </div>
                  )}

                  {/* 蒙版图片 */}
                  {result.result.mask_image && (
                    <div>
                      <h3 className="text-lg font-medium text-gray-700 mb-3">
                        🎭 蒙版图片:
                      </h3>
                      <img
                        src={result.result.mask_image}
                        alt="蒙版"
                        className="max-w-full h-auto rounded-lg shadow-md"
                        style={{ maxHeight: "300px" }}
                      />
                    </div>
                  )}

                  {/* 详细分析数据 */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <h3 className="text-lg font-medium text-gray-800 mb-3">
                      📊 详细分析数据
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <strong>衣物类型:</strong>{" "}
                        {result.result.analysis.clothing_type}
                      </div>
                      <div>
                        <strong>主要颜色:</strong>{" "}
                        {result.result.analysis.color}
                      </div>
                      <div>
                        <strong>难度评分:</strong>{" "}
                        {result.result.analysis.expert_difficulty_score}/10.0
                      </div>
                      <div>
                        <strong>边缘复杂度:</strong>{" "}
                        {result.result.analysis.edge_complexity}
                      </div>
                      <div>
                        <strong>背景类型:</strong>{" "}
                        {result.result.analysis.background_type}
                      </div>
                      <div>
                        <strong>推荐算法:</strong>{" "}
                        {result.result.analysis.recommended_algorithm}
                      </div>
                      <div>
                        <strong>处理时间:</strong>{" "}
                        {result.result.analysis.processing_time}ms
                      </div>
                      <div>
                        <strong>置信度:</strong>{" "}
                        {Math.round(result.result.confidence * 100)}%
                      </div>
                    </div>

                    {/* 专家建议 */}
                    {result.result.analysis.quality_improvements &&
                      result.result.analysis.quality_improvements.length >
                        0 && (
                        <div className="mt-4">
                          <strong className="block mb-2">💡 专家建议:</strong>
                          <ul className="list-disc list-inside space-y-1 text-gray-700">
                            {result.result.analysis.quality_improvements.map(
                              (suggestion, index) => (
                                <li key={index}>{suggestion}</li>
                              ),
                            )}
                          </ul>
                        </div>
                      )}

                    {/* 关键区域 */}
                    {result.result.analysis.critical_areas &&
                      result.result.analysis.critical_areas.length > 0 && (
                        <div className="mt-4">
                          <strong className="block mb-2">🎯 关键区域:</strong>
                          <ul className="list-disc list-inside space-y-1 text-gray-700">
                            {result.result.analysis.critical_areas.map(
                              (area, index) => (
                                <li key={index}>{area}</li>
                              ),
                            )}
                          </ul>
                        </div>
                      )}
                  </div>

                  {/* 完整的AI洞察 */}
                  {result.result.expert_insights && (
                    <details className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <summary className="text-lg font-medium text-blue-800 cursor-pointer">
                        🧠 完整的AI专家分析 (点击展开)
                      </summary>
                      <pre className="mt-3 text-sm text-blue-700 whitespace-pre-wrap overflow-auto">
                        {result.result.expert_insights}
                      </pre>
                    </details>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
