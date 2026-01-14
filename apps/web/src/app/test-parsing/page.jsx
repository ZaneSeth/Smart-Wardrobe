"use client";

import { useState } from "react";

export default function TestParsing() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // 测试用的模拟AI分析结果
  const testAnalysisData = [
    {
      name: "完整JSON格式",
      content: `这是一张高质量的衣物图片分析结果：

{
  "clothing_type": "女式连衣裙",
  "clothing_color": "#2E4A8B",
  "background_type": "complex",
  "contrast_level": 7,
  "difficulty_score": 6.5,
  "segmentation_quality": "good",
  "edge_complexity": "complex",
  "critical_areas": ["裙摆边缘", "袖口细节", "腰带装饰"],
  "background_issues": ["复杂纹理", "光影变化"],
  "recommended_algorithm": "DeepLabV3+",
  "processing_steps": ["预处理", "粗分割", "细化边缘", "后处理"],
  "quality_improvements": ["增加对比度", "细化边缘处理"],
  "failure_risks": ["袖口透明材质", "背景相似色调"],
  "edge_feather_px": 3,
  "tolerance_threshold": 0.15,
  "confidence": 0.85
}

分析完成！`,
    },
    {
      name: "不完整JSON",
      content: `分析结果如下：
{
  "clothing_type": "T恤",
  "difficulty_score": 4.2,
  "edge_complexity": "moderate"
}
其他字段缺失...`,
    },
    {
      name: "纯文本格式",
      content: `衣物类型：毛衣
主要颜色：深灰色  
背景类型：complex
精确难度：7.8
边缘复杂度：very_complex
推荐算法：SAM
置信度：0.92
关键区域：毛衣领口、袖口纹理、正面图案
改进建议：使用多阶段处理、增强边缘检测`,
    },
    {
      name: "混合格式",
      content: `分析完成！衣物类型为"外套"，difficulty_score为8.5分。
edge_complexity: very_complex
background_type: textured
推荐算法：U-Net+SAM
关键区域包括：拉链区域,帽子边缘,口袋细节
风险点：拉链反光,材质透明`,
    },
  ];

  const testParsing = async (testData) => {
    setLoading(true);
    setResult(null);

    try {
      // 模拟调用我们的解析函数
      const response = await fetch("/api/test-parsing", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          analysis_text: testData.content,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setResult({ ...data, testName: testData.name });
    } catch (error) {
      console.error("Error testing parsing:", error);
      setResult({
        error: "测试失败: " + error.message,
        testName: testData.name,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            🧪 解析函数测试工具
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* 测试按钮区域 */}
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                测试用例
              </h2>
              <div className="space-y-4">
                {testAnalysisData.map((testData, index) => (
                  <div
                    key={index}
                    className="border border-gray-200 rounded-lg p-4"
                  >
                    <h3 className="font-medium text-gray-700 mb-2">
                      {testData.name}
                    </h3>
                    <div className="bg-gray-100 rounded p-3 mb-3 text-sm text-gray-600 max-h-32 overflow-y-auto">
                      <pre className="whitespace-pre-wrap">
                        {testData.content}
                      </pre>
                    </div>
                    <button
                      onClick={() => testParsing(testData)}
                      disabled={loading}
                      className={`w-full py-2 px-4 rounded-lg text-white font-medium ${
                        loading
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-blue-600 hover:bg-blue-700"
                      } transition-colors`}
                    >
                      {loading ? "测试中..." : "测试解析"}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 结果显示区域 */}
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                解析结果
              </h2>

              {loading && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-3"></div>
                    <span className="text-blue-800 font-medium">
                      正在测试解析函数...
                    </span>
                  </div>
                </div>
              )}

              {result && (
                <div className="space-y-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h3 className="text-lg font-medium text-green-800 mb-2">
                      📋 测试：{result.testName}
                    </h3>
                  </div>

                  {result.error ? (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <h3 className="text-lg font-medium text-red-800 mb-2">
                        错误
                      </h3>
                      <p className="text-red-700">{result.error}</p>
                    </div>
                  ) : (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <h3 className="text-lg font-medium text-gray-800 mb-3">
                        📊 解析结果详情
                      </h3>
                      <div className="grid grid-cols-1 gap-3 text-sm">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <strong>衣物类型:</strong>{" "}
                            {result.parsed_analysis?.clothing_type || "未解析"}
                          </div>
                          <div>
                            <strong>主要颜色:</strong>{" "}
                            {result.parsed_analysis?.clothing_color || "未解析"}
                          </div>
                          <div>
                            <strong>难度评分:</strong>{" "}
                            {result.parsed_analysis?.difficulty_score ||
                              "未解析"}
                          </div>
                          <div>
                            <strong>边缘复杂度:</strong>{" "}
                            {result.parsed_analysis?.edge_complexity ||
                              "未解析"}
                          </div>
                          <div>
                            <strong>背景类型:</strong>{" "}
                            {result.parsed_analysis?.background_type ||
                              "未解析"}
                          </div>
                          <div>
                            <strong>推荐算法:</strong>{" "}
                            {result.parsed_analysis?.recommended_algorithm ||
                              "未解析"}
                          </div>
                          <div>
                            <strong>置信度:</strong>{" "}
                            {result.parsed_analysis?.confidence || "未解析"}
                          </div>
                          <div>
                            <strong>羽化像素:</strong>{" "}
                            {result.parsed_analysis?.edge_feather_px ||
                              "未解析"}
                          </div>
                        </div>

                        {result.parsed_analysis?.critical_areas &&
                          result.parsed_analysis.critical_areas.length > 0 && (
                            <div>
                              <strong>关键区域:</strong>
                              <ul className="list-disc list-inside mt-1 text-gray-600">
                                {result.parsed_analysis.critical_areas.map(
                                  (area, index) => (
                                    <li key={index}>{area}</li>
                                  ),
                                )}
                              </ul>
                            </div>
                          )}

                        {result.parsed_analysis?.quality_improvements &&
                          result.parsed_analysis.quality_improvements.length >
                            0 && (
                            <div>
                              <strong>改进建议:</strong>
                              <ul className="list-disc list-inside mt-1 text-gray-600">
                                {result.parsed_analysis.quality_improvements.map(
                                  (improvement, index) => (
                                    <li key={index}>{improvement}</li>
                                  ),
                                )}
                              </ul>
                            </div>
                          )}
                      </div>

                      <details className="mt-4">
                        <summary className="text-blue-600 cursor-pointer font-medium">
                          查看完整解析数据
                        </summary>
                        <pre className="mt-2 text-xs bg-white p-3 rounded border overflow-auto max-h-64">
                          {JSON.stringify(result.parsed_analysis, null, 2)}
                        </pre>
                      </details>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
