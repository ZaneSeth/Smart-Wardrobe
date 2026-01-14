"use client";

import { useState } from "react";

export default function TestClothingAnalysisPage() {
  const [imageUrl, setImageUrl] = useState(
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800",
  );
  const [analysisResult, setAnalysisResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 预设测试图片
  const testImages = [
    {
      name: "白色T恤",
      url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800",
      expected: "上装, 白色, 休闲",
    },
    {
      name: "蓝色牛仔裤",
      url: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=800",
      expected: "下装, 蓝色, 休闲",
    },
    {
      name: "运动鞋",
      url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800",
      expected: "鞋子, 多色, 运动",
    },
    {
      name: "皮质手提包",
      url: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800",
      expected: "包包, 棕色/黑色, 时尚",
    },
    {
      name: "黑色夹克",
      url: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800",
      expected: "外套, 黑色, 休闲/时尚",
    },
  ];

  const analyzeClothing = async () => {
    setLoading(true);
    setError(null);
    setAnalysisResult(null);

    try {
      console.log("🚀 Starting clothing analysis test...");
      console.log("📸 Image URL:", imageUrl);

      const response = await fetch("/api/clothing/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image_url: imageUrl,
          analysis_type: "comprehensive",
        }),
      });

      const data = await response.json();
      console.log("📊 Analysis result:", data);

      if (data.success) {
        setAnalysisResult(data);
      } else {
        setError(data.error || "分析失败");
      }
    } catch (err) {
      console.error("❌ Analysis error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const selectTestImage = (url) => {
    setImageUrl(url);
    setAnalysisResult(null);
    setError(null);
  };

  const getCategoryName = (categoryId) => {
    const categories = {
      1: "上装",
      2: "下装",
      3: "鞋子",
      4: "包包",
      5: "配饰",
      6: "外套",
      7: "套装",
    };
    return categories[categoryId] || "未知";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            👔 衣物智能分析测试
          </h1>
          <p className="text-gray-600">
            测试 GPTsAPI GPT-4o-mini 的衣物识别和分类功能
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Input */}
          <div className="space-y-6">
            {/* Test Images */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                📸 选择测试图片
              </h2>
              <div className="grid grid-cols-2 gap-3 mb-4">
                {testImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => selectTestImage(img.url)}
                    className={`p-3 rounded-lg border-2 text-sm transition-all ${
                      imageUrl === img.url
                        ? "border-purple-500 bg-purple-50"
                        : "border-gray-200 hover:border-purple-300"
                    }`}
                  >
                    <div className="font-medium text-gray-800">{img.name}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {img.expected}
                    </div>
                  </button>
                ))}
              </div>

              <div className="pt-4 border-t border-gray-200">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  或输入自定义图片 URL
                </label>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Image Preview */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                🖼️ 图片预览
              </h2>
              {imageUrl ? (
                <div className="relative">
                  <img
                    src={imageUrl}
                    alt="Test clothing"
                    className="w-full h-80 object-contain bg-gray-50 rounded-lg"
                    onError={(e) => {
                      e.target.src =
                        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Crect width='400' height='400' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%239ca3af' font-size='20'%3E图片加载失败%3C/text%3E%3C/svg%3E";
                    }}
                  />
                </div>
              ) : (
                <div className="h-80 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
                  请输入图片 URL
                </div>
              )}
            </div>

            {/* Analyze Button */}
            <button
              onClick={analyzeClothing}
              disabled={loading || !imageUrl}
              className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white py-4 rounded-lg font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {loading ? "🔄 分析中..." : "🚀 开始分析"}
            </button>
          </div>

          {/* Right Column - Results */}
          <div className="space-y-6">
            {/* Analysis Results */}
            {analysisResult && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-2xl">✅</span>
                  <h2 className="text-xl font-bold text-gray-800">分析结果</h2>
                </div>

                <div className="space-y-4">
                  {/* Basic Info */}
                  <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-gray-600">名称</div>
                        <div className="font-bold text-gray-800">
                          {analysisResult.analysis?.name}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">分类</div>
                        <div className="font-bold text-purple-600">
                          {getCategoryName(
                            analysisResult.analysis?.category_id,
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Colors */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="text-sm text-gray-600 mb-2">颜色</div>
                    <div className="flex flex-wrap gap-2">
                      {analysisResult.analysis?.colors?.map((color, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-white border border-gray-300 rounded-full text-sm font-medium"
                        >
                          {color}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Style & Season */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="text-sm text-gray-600 mb-1">风格</div>
                      <div className="font-medium text-gray-800">
                        {analysisResult.analysis?.style}
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="text-sm text-gray-600 mb-1">季节</div>
                      <div className="font-medium text-gray-800">
                        {analysisResult.analysis?.season === "spring_summer"
                          ? "春夏"
                          : analysisResult.analysis?.season === "autumn_winter"
                            ? "秋冬"
                            : "四季"}
                      </div>
                    </div>
                  </div>

                  {/* Material & Brand */}
                  {(analysisResult.analysis?.material ||
                    analysisResult.analysis?.brand) && (
                    <div className="grid grid-cols-2 gap-4">
                      {analysisResult.analysis?.material && (
                        <div className="bg-gray-50 rounded-lg p-4">
                          <div className="text-sm text-gray-600 mb-1">材质</div>
                          <div className="font-medium text-gray-800">
                            {analysisResult.analysis.material}
                          </div>
                        </div>
                      )}
                      {analysisResult.analysis?.brand && (
                        <div className="bg-gray-50 rounded-lg p-4">
                          <div className="text-sm text-gray-600 mb-1">品牌</div>
                          <div className="font-medium text-gray-800">
                            {analysisResult.analysis.brand}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Tags */}
                  {analysisResult.analysis?.tags?.length > 0 && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="text-sm text-gray-600 mb-2">标签</div>
                      <div className="flex flex-wrap gap-2">
                        {analysisResult.analysis.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Analysis Notes */}
                  {analysisResult.analysis?.analysis_notes && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="text-sm text-blue-800 font-medium mb-2">
                        📝 分析备注
                      </div>
                      <div className="text-sm text-gray-700">
                        {analysisResult.analysis.analysis_notes}
                      </div>
                    </div>
                  )}

                  {/* Confidence & Performance */}
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-green-700 font-medium">
                          置信度:
                        </span>{" "}
                        <span className="font-bold text-green-800">
                          {(analysisResult.analysis?.confidence * 100).toFixed(
                            1,
                          )}
                          %
                        </span>
                      </div>
                      <div>
                        <span className="text-green-700 font-medium">
                          处理时间:
                        </span>{" "}
                        <span className="font-bold text-green-800">
                          {analysisResult.processing_time}ms
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Raw Response */}
                  <details className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <summary className="font-medium text-gray-800 cursor-pointer">
                      📋 完整响应数据
                    </summary>
                    <pre className="text-xs text-gray-600 mt-3 overflow-x-auto bg-white p-3 rounded">
                      {JSON.stringify(analysisResult, null, 2)}
                    </pre>
                  </details>
                </div>
              </div>
            )}

            {/* Error Display */}
            {error && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">❌</span>
                    <span className="font-bold text-red-800">分析失败</span>
                  </div>
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            )}

            {/* Info Card */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-2xl p-6">
              <h3 className="font-bold text-gray-800 mb-3">💡 测试说明</h3>
              <ul className="text-sm text-gray-700 space-y-2">
                <li>• 使用 GPTsAPI GPT-4o-mini 进行智能分析</li>
                <li>• 支持 7 种衣物分类识别</li>
                <li>• 自动提取颜色、风格、材质等信息</li>
                <li>• 提供置信度评分和详细分析</li>
                <li>• 处理时间通常在 2-5 秒内</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
