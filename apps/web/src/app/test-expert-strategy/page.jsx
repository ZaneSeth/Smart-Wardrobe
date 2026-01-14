"use client";

import { useState } from "react";

export default function TestExpertStrategy() {
  const [selectedDifficulty, setSelectedDifficulty] = useState(5.0);
  const [selectedComplexity, setSelectedComplexity] = useState("moderate");
  const [mockAnalysis, setMockAnalysis] = useState(null);

  // 难度级别选项
  const difficultyLevels = [
    { value: 2.0, label: "极简单", color: "bg-green-100 text-green-800" },
    { value: 4.0, label: "简单", color: "bg-blue-100 text-blue-800" },
    { value: 6.0, label: "中等", color: "bg-yellow-100 text-yellow-800" },
    { value: 8.0, label: "困难", color: "bg-orange-100 text-orange-800" },
    { value: 9.5, label: "极困难", color: "bg-red-100 text-red-800" },
  ];

  // 边缘复杂度选项
  const complexityLevels = [
    {
      value: "simple",
      label: "简单边缘",
      color: "bg-green-100 text-green-800",
    },
    {
      value: "moderate",
      label: "中等复杂",
      color: "bg-blue-100 text-blue-800",
    },
    {
      value: "complex",
      label: "复杂边缘",
      color: "bg-yellow-100 text-yellow-800",
    },
    {
      value: "very_complex",
      label: "极复杂",
      color: "bg-red-100 text-red-800",
    },
  ];

  // 根据难度和复杂度确定处理策略
  const getProcessingStrategy = (difficulty, complexity) => {
    if (difficulty >= 8.0 || complexity === "very_complex") {
      return {
        strategy: "ULTRA-ADVANCED",
        icon: "🚀",
        color: "bg-red-500",
        description: "超高难度处理 - 极强AI滤镜 + 多重背景分离",
      };
    } else if (difficulty >= 6.0 || complexity === "complex") {
      return {
        strategy: "ADVANCED",
        icon: "🔧",
        color: "bg-orange-500",
        description: "高难度处理 - 强化边缘检测 + 智能背景移除",
      };
    } else if (difficulty >= 4.0 || complexity === "moderate") {
      return {
        strategy: "STANDARD",
        icon: "⚙️",
        color: "bg-blue-500",
        description: "标准处理 - 平衡质量与速度",
      };
    } else {
      return {
        strategy: "BASIC",
        icon: "✅",
        color: "bg-green-500",
        description: "基础处理 - 快速高效",
      };
    }
  };

  // 生成处理参数
  const generateProcessingParams = (difficulty, complexity) => {
    const strategy = getProcessingStrategy(difficulty, complexity);

    let params = {};

    switch (strategy.strategy) {
      case "ULTRA-ADVANCED":
        params = {
          resolution: "1400x1400",
          sharpening: 150,
          contrast: 100,
          brightness: 25,
          saturation: 160,
          edge_enhance: 100,
          background_blur: 80,
          filters: [
            "adaris",
            "urban",
            "drama",
            "edge_enhance",
            "sobel",
            "high_pass",
            "sharpen",
            "antialias",
          ],
          border_multiplier: 20,
        };
        break;
      case "ADVANCED":
        params = {
          resolution: "1200x1200",
          sharpening: 120,
          contrast: 80,
          brightness: 20,
          saturation: 110,
          edge_enhance: 70,
          background_blur: 60,
          filters: ["adaris", "urban", "edge_enhance"],
          border_multiplier: 15,
        };
        break;
      case "STANDARD":
        params = {
          resolution: "1024x1024",
          sharpening: 80,
          contrast: 60,
          brightness: 15,
          saturation: 120,
          edge_enhance: 50,
          background_blur: 40,
          filters: ["adaris", "urban", "edge_enhance"],
          border_multiplier: 10,
        };
        break;
      case "BASIC":
        params = {
          resolution: "1024x1024",
          sharpening: 60,
          contrast: 40,
          brightness: 10,
          saturation: 110,
          edge_enhance: 0,
          background_blur: 20,
          filters: ["adaris", "urban"],
          border_multiplier: 5,
        };
        break;
    }

    return params;
  };

  // 生成模拟分析
  const generateMockAnalysis = () => {
    const strategy = getProcessingStrategy(
      selectedDifficulty,
      selectedComplexity,
    );
    const params = generateProcessingParams(
      selectedDifficulty,
      selectedComplexity,
    );

    const analysis = {
      difficulty_score: selectedDifficulty,
      edge_complexity: selectedComplexity,
      background_type: selectedDifficulty > 6 ? "complex" : "simple",
      contrast_level: Math.round(selectedDifficulty + Math.random() * 2),
      recommended_algorithm:
        strategy.strategy === "ULTRA-ADVANCED" ? "SAM+DeepLab" : "DeepLab",
      edge_feather_px: Math.round(selectedDifficulty / 2),
      tolerance_threshold: 0.1 + selectedDifficulty / 100,
      confidence: 0.9 - selectedDifficulty / 20,
      processing_strategy: strategy,
      processing_params: params,
    };

    setMockAnalysis(analysis);
  };

  const currentStrategy = getProcessingStrategy(
    selectedDifficulty,
    selectedComplexity,
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            🎯 专家处理策略测试工具
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* 参数控制区域 */}
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                  📊 调整参数
                </h2>

                {/* 难度评分控制 */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      难度评分: {selectedDifficulty}
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      step="0.1"
                      value={selectedDifficulty}
                      onChange={(e) =>
                        setSelectedDifficulty(parseFloat(e.target.value))
                      }
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>简单 (1.0)</span>
                      <span>困难 (10.0)</span>
                    </div>
                  </div>

                  {/* 难度级别快捷选择 */}
                  <div className="grid grid-cols-1 gap-2">
                    {difficultyLevels.map((level) => (
                      <button
                        key={level.value}
                        onClick={() => setSelectedDifficulty(level.value)}
                        className={`p-2 rounded-lg text-sm font-medium transition-colors ${
                          selectedDifficulty === level.value
                            ? level.color + " ring-2 ring-blue-500"
                            : level.color + " hover:opacity-80"
                        }`}
                      >
                        {level.label} ({level.value})
                      </button>
                    ))}
                  </div>
                </div>

                {/* 边缘复杂度控制 */}
                <div className="space-y-4">
                  <label className="block text-sm font-medium text-gray-700">
                    边缘复杂度
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {complexityLevels.map((level) => (
                      <button
                        key={level.value}
                        onClick={() => setSelectedComplexity(level.value)}
                        className={`p-2 rounded-lg text-sm font-medium transition-colors ${
                          selectedComplexity === level.value
                            ? level.color + " ring-2 ring-blue-500"
                            : level.color + " hover:opacity-80"
                        }`}
                      >
                        {level.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={generateMockAnalysis}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 font-medium"
                >
                  生成处理策略
                </button>
              </div>
            </div>

            {/* 策略显示区域 */}
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                  🎯 当前策略
                </h2>

                <div
                  className={`${currentStrategy.color} text-white p-6 rounded-xl`}
                >
                  <div className="flex items-center justify-center mb-4">
                    <span className="text-6xl">{currentStrategy.icon}</span>
                  </div>
                  <h3 className="text-xl font-bold text-center mb-2">
                    {currentStrategy.strategy}
                  </h3>
                  <p className="text-center text-sm opacity-90">
                    {currentStrategy.description}
                  </p>
                </div>

                {/* 策略决策逻辑 */}
                <div className="mt-4 bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-800 mb-2">决策逻辑:</h4>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div>
                      难度评分:{" "}
                      <span className="font-medium">{selectedDifficulty}</span>
                    </div>
                    <div>
                      边缘复杂度:{" "}
                      <span className="font-medium">{selectedComplexity}</span>
                    </div>
                    <div className="mt-2 p-2 bg-blue-50 rounded">
                      {selectedDifficulty >= 8.0 ||
                      selectedComplexity === "very_complex" ? (
                        <span className="text-red-600 font-medium">
                          ✓ 触发超高难度条件
                        </span>
                      ) : selectedDifficulty >= 6.0 ||
                        selectedComplexity === "complex" ? (
                        <span className="text-orange-600 font-medium">
                          ✓ 触发高难度条件
                        </span>
                      ) : selectedDifficulty >= 4.0 ||
                        selectedComplexity === "moderate" ? (
                        <span className="text-blue-600 font-medium">
                          ✓ 触发标准处理条件
                        </span>
                      ) : (
                        <span className="text-green-600 font-medium">
                          ✓ 触发基础处理条件
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 详细参数显示 */}
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                ⚙️ 处理参数
              </h2>

              {mockAnalysis ? (
                <div className="space-y-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-medium text-gray-800 mb-3">
                      图像处理参数:
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        分辨率:{" "}
                        <span className="font-medium">
                          {mockAnalysis.processing_params.resolution}
                        </span>
                      </div>
                      <div>
                        锐化强度:{" "}
                        <span className="font-medium">
                          {mockAnalysis.processing_params.sharpening}
                        </span>
                      </div>
                      <div>
                        对比度:{" "}
                        <span className="font-medium">
                          {mockAnalysis.processing_params.contrast}
                        </span>
                      </div>
                      <div>
                        亮度:{" "}
                        <span className="font-medium">
                          {mockAnalysis.processing_params.brightness}
                        </span>
                      </div>
                      <div>
                        饱和度:{" "}
                        <span className="font-medium">
                          {mockAnalysis.processing_params.saturation}
                        </span>
                      </div>
                      <div>
                        背景模糊:{" "}
                        <span className="font-medium">
                          {mockAnalysis.processing_params.background_blur}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-medium text-gray-800 mb-3">
                      AI滤镜链:
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {mockAnalysis.processing_params.filters.map(
                        (filter, index) => (
                          <span
                            key={index}
                            className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium"
                          >
                            {filter}
                          </span>
                        ),
                      )}
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-medium text-gray-800 mb-3">
                      专家分析结果:
                    </h4>
                    <div className="text-sm space-y-1">
                      <div>
                        推荐算法:{" "}
                        <span className="font-medium">
                          {mockAnalysis.recommended_algorithm}
                        </span>
                      </div>
                      <div>
                        羽化像素:{" "}
                        <span className="font-medium">
                          {mockAnalysis.edge_feather_px}px
                        </span>
                      </div>
                      <div>
                        容忍度:{" "}
                        <span className="font-medium">
                          {mockAnalysis.tolerance_threshold.toFixed(3)}
                        </span>
                      </div>
                      <div>
                        置信度:{" "}
                        <span className="font-medium">
                          {(mockAnalysis.confidence * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <details className="bg-gray-50 p-4 rounded-lg">
                    <summary className="font-medium text-gray-800 cursor-pointer">
                      查看完整参数 JSON
                    </summary>
                    <pre className="mt-2 text-xs bg-white p-3 rounded border overflow-auto">
                      {JSON.stringify(mockAnalysis, null, 2)}
                    </pre>
                  </details>
                </div>
              ) : (
                <div className="bg-gray-100 p-8 rounded-lg text-center">
                  <p className="text-gray-600">
                    点击"生成处理策略"查看详细参数
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* 策略说明 */}
          <div className="mt-8 bg-blue-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-blue-900 mb-3">
              📚 处理策略说明
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
              <div className="bg-white p-3 rounded">
                <h4 className="font-medium text-red-600 mb-2">🚀 超高难度</h4>
                <p className="text-gray-600">
                  难度≥8.0或边缘极复杂时使用多重AI滤镜和智能裁剪
                </p>
              </div>
              <div className="bg-white p-3 rounded">
                <h4 className="font-medium text-orange-600 mb-2">🔧 高难度</h4>
                <p className="text-gray-600">
                  难度≥6.0或边缘复杂时使用强化处理和边缘增强
                </p>
              </div>
              <div className="bg-white p-3 rounded">
                <h4 className="font-medium text-blue-600 mb-2">⚙️ 标准</h4>
                <p className="text-gray-600">
                  难度≥4.0或中等复杂时使用平衡的处理参数
                </p>
              </div>
              <div className="bg-white p-3 rounded">
                <h4 className="font-medium text-green-600 mb-2">✅ 基础</h4>
                <p className="text-gray-600">
                  低难度图像使用快速高效的基础处理
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
