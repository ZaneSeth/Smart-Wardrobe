"use client";

import { useState, useRef, useCallback } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

export default function TestImageSizeTracking() {
  const [originalImage, setOriginalImage] = useState(null);
  const [originalPreview, setOriginalPreview] = useState("");
  const [testResults, setTestResults] = useState({});
  const [loading, setLoading] = useState({});
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef();

  // 处理图片上传
  const handleImageUpload = useCallback((file) => {
    if (file && file.type.startsWith("image/")) {
      setOriginalImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setOriginalPreview(e.target.result);
        // 清空之前的测试结果
        setTestResults({});
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    handleImageUpload(file);
  };

  // 拖拽处理
  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);

      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleImageUpload(e.dataTransfer.files[0]);
      }
    },
    [handleImageUpload],
  );

  // 测试API调用
  const runTest = async (testType, options = {}) => {
    if (!originalImage) {
      alert("请先上传图片！");
      return;
    }

    setLoading((prev) => ({ ...prev, [testType]: true }));

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64Image = e.target.result;

        console.log(`🧪 开始测试: ${testType}`);
        const startTime = Date.now();

        const response = await fetch("/api/test-image-processing", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            image_base64: base64Image,
            test_type: testType,
            options,
          }),
        });

        const result = await response.json();
        const duration = Date.now() - startTime;

        setTestResults((prev) => ({
          ...prev,
          [testType]: {
            ...result,
            clientDuration: duration,
            timestamp: new Date().toLocaleTimeString(),
          },
        }));

        console.log(`✅ 测试完成: ${testType}`, result);
      };
      reader.readAsDataURL(originalImage);
    } catch (error) {
      console.error(`❌ 测试失败: ${testType}`, error);
      setTestResults((prev) => ({
        ...prev,
        [testType]: {
          success: false,
          error: error.message,
          timestamp: new Date().toLocaleTimeString(),
        },
      }));
    } finally {
      setLoading((prev) => ({ ...prev, [testType]: false }));
    }
  };

  // 获取图片信息
  const getImageInfo = (imageFile) => {
    if (!imageFile) return null;

    return {
      name: imageFile.name,
      size: Math.round(imageFile.size / 1024) + " KB",
      type: imageFile.type,
      lastModified: new Date(imageFile.lastModified).toLocaleString(),
    };
  };

  // 渲染测试卡片
  const TestCard = ({ title, description, testType, options, icon, color }) => (
    <div
      className={`bg-white rounded-xl shadow-lg border-2 ${dragActive ? "border-blue-300" : "border-gray-200"} p-6`}
    >
      <div className="flex items-center mb-4">
        <div
          className={`w-12 h-12 rounded-lg ${color} flex items-center justify-center text-white text-xl font-bold mr-4`}
        >
          {icon}
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-800">{title}</h3>
          <p className="text-sm text-gray-600">{description}</p>
        </div>
      </div>

      <button
        onClick={() => runTest(testType, options)}
        disabled={loading[testType] || !originalImage}
        className={`w-full py-3 px-4 rounded-lg font-bold text-white transition-all disabled:opacity-50 ${color.replace("bg-", "bg-").replace("-500", "-600")} hover:${color.replace("bg-", "bg-").replace("-500", "-700")}`}
      >
        {loading[testType] ? "🔄 测试中..." : `开始${title}`}
      </button>

      {testResults[testType] && (
        <TestResultDisplay result={testResults[testType]} testType={testType} />
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* 页面标题 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-3">
            🔍 图片尺寸追踪测试中心
          </h1>
          <p className="text-lg text-gray-600">
            专业测试抠图置换背景流程中的图片尺寸变化
          </p>
        </div>

        {/* 图片上传区域 */}
        <div className="bg-white rounded-xl shadow-lg mb-8 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
            <h2 className="text-2xl font-bold mb-2">📤 图片上传</h2>
            <p>上传图片开始测试，支持拖拽上传</p>
          </div>

          <div className="p-6">
            <div
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${
                dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />

              <div className="mb-4">
                <div className="w-16 h-16 mx-auto bg-gray-100 rounded-lg flex items-center justify-center text-3xl text-gray-400 mb-4">
                  📸
                </div>
                <p className="text-lg font-semibold text-gray-700 mb-2">
                  拖拽图片到此处或点击选择文件
                </p>
                <p className="text-sm text-gray-500 mb-4">
                  支持 JPG、PNG、WebP 格式
                </p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-all"
                >
                  选择图片
                </button>
              </div>
            </div>

            {originalPreview && (
              <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-bold mb-3 text-gray-800">
                    📷 图片预览
                  </h3>
                  <img
                    src={originalPreview}
                    alt="Original preview"
                    className="w-full max-h-80 object-contain rounded-lg border border-gray-200"
                  />
                </div>

                <div>
                  <h3 className="text-lg font-bold mb-3 text-gray-800">
                    📊 图片信息
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                    {getImageInfo(originalImage) &&
                      Object.entries(getImageInfo(originalImage)).map(
                        ([key, value]) => (
                          <div key={key} className="flex justify-between">
                            <span className="text-gray-600 capitalize">
                              {key}:
                            </span>
                            <span className="font-semibold text-gray-800">
                              {value}
                            </span>
                          </div>
                        ),
                      )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 测试步骤区域 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <TestCard
            title="图片压缩测试"
            description="测试压缩算法是否保持宽高比"
            testType="compression"
            options={{ maxSizeKB: 512, preserveQuality: false }}
            icon="🗜️"
            color="bg-green-500"
          />

          <TestCard
            title="背景移除测试"
            description="测试Remove.bg API的尺寸处理"
            testType="background_removal"
            options={{ size: "auto" }}
            icon="✂️"
            color="bg-red-500"
          />

          <TestCard
            title="背景添加测试"
            description="测试Canvas合成的尺寸控制"
            testType="background_addition"
            options={{ backgroundColor: "#F3F4F6" }}
            icon="🎨"
            color="bg-purple-500"
          />

          <TestCard
            title="完整流水线测试"
            description="端到端尺寸追踪"
            testType="full_pipeline"
            options={{ maxSizeKB: 512, backgroundColor: "#F3F4F6" }}
            icon="🔄"
            color="bg-indigo-500"
          />
        </div>

        {/* 结果展示区域 */}
        {Object.keys(testResults).length > 0 && (
          <ResultsSection testResults={testResults} />
        )}
      </div>
    </div>
  );
}

// 测试结果显示组件
const TestResultDisplay = ({ result, testType }) => (
  <div
    className={`mt-4 p-4 rounded-lg ${result.success ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"}`}
  >
    <div className="flex items-center justify-between mb-2">
      <span
        className={`font-bold ${result.success ? "text-green-800" : "text-red-800"}`}
      >
        {result.success ? "✅ 成功" : "❌ 失败"}
      </span>
      <span className="text-xs text-gray-500">{result.timestamp}</span>
    </div>

    {result.success ? (
      <div className="space-y-2 text-sm">
        {result.original && (
          <div>
            <strong>原始:</strong> {result.original.width}×
            {result.original.height} ({result.original.aspectRatio}){" "}
            {result.original.fileSizeFormatted}
          </div>
        )}
        {result.consistency_score && (
          <div
            className={`font-semibold ${
              result.consistency_score.score >= 95
                ? "text-green-600"
                : result.consistency_score.score >= 80
                  ? "text-blue-600"
                  : result.consistency_score.score >= 60
                    ? "text-yellow-600"
                    : "text-red-600"
            }`}
          >
            一致性评分: {result.consistency_score.score}分 (
            {result.consistency_score.rating})
          </div>
        )}
      </div>
    ) : (
      <div className="text-red-600 text-sm">错误: {result.error}</div>
    )}
  </div>
);

// 结果汇总区域组件
const ResultsSection = ({ testResults }) => {
  // 准备图表数据
  const chartData = [];

  Object.entries(testResults).forEach(([testType, result]) => {
    if (result.success && result.original) {
      const dataPoint = {
        test: testType.replace("_", " "),
        width: result.original.width,
        height: result.original.height,
        aspectRatio: result.original.aspectRatio,
        fileSize: result.original.fileSize,
      };

      // 添加处理后的数据
      if (result.compression) {
        chartData.push({
          ...dataPoint,
          step: "compression",
          ...dataPoint,
          width: result.compression.width,
          height: result.compression.height,
        });
      }
      if (result.background_removal?.processed) {
        chartData.push({
          ...dataPoint,
          step: "removal",
          width: result.background_removal.processed.width,
          height: result.background_removal.processed.height,
        });
      }
      if (result.background_addition) {
        chartData.push({
          ...dataPoint,
          step: "addition",
          width: result.background_addition.width,
          height: result.background_addition.height,
        });
      }

      chartData.push({ ...dataPoint, step: "original" });
    }
  });

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6">
        <h2 className="text-2xl font-bold mb-2">📊 测试结果分析</h2>
        <p>尺寸变化趋势和一致性评分</p>
      </div>

      <div className="p-6">
        {/* 一致性评分汇总 */}
        <div className="mb-8">
          <h3 className="text-xl font-bold mb-4 text-gray-800">
            🎯 一致性评分汇总
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(testResults).map(
              ([testType, result]) =>
                result.success &&
                result.consistency_score && (
                  <div key={testType} className="bg-gray-50 rounded-lg p-4">
                    <div className="text-sm text-gray-600 mb-1">
                      {testType.replace("_", " ")}
                    </div>
                    <div
                      className={`text-2xl font-bold ${
                        result.consistency_score.score >= 95
                          ? "text-green-600"
                          : result.consistency_score.score >= 80
                            ? "text-blue-600"
                            : result.consistency_score.score >= 60
                              ? "text-yellow-600"
                              : "text-red-600"
                      }`}
                    >
                      {result.consistency_score.score}
                    </div>
                    <div className="text-xs text-gray-500">
                      {result.consistency_score.rating}
                    </div>
                  </div>
                ),
            )}
          </div>
        </div>

        {/* 尺寸变化图表 */}
        {chartData.length > 0 && (
          <div className="mb-8">
            <h3 className="text-xl font-bold mb-4 text-gray-800">
              📈 尺寸变化趋势
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="step" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="width"
                    stroke="#3B82F6"
                    name="宽度"
                  />
                  <Line
                    type="monotone"
                    dataKey="height"
                    stroke="#EF4444"
                    name="高度"
                  />
                  <Line
                    type="monotone"
                    dataKey="aspectRatio"
                    stroke="#10B981"
                    name="宽高比"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* 详细结果 */}
        <div>
          <h3 className="text-xl font-bold mb-4 text-gray-800">
            📋 详细测试结果
          </h3>
          <div className="space-y-4">
            {Object.entries(testResults).map(([testType, result]) => (
              <details key={testType} className="bg-gray-50 rounded-lg">
                <summary className="p-4 cursor-pointer font-semibold text-gray-700 hover:bg-gray-100">
                  {testType.replace("_", " ")} -{" "}
                  {result.success ? "✅ 成功" : "❌ 失败"}
                </summary>
                <div className="px-4 pb-4">
                  <pre className="text-sm bg-white p-3 rounded border overflow-auto max-h-60">
                    {JSON.stringify(result, null, 2)}
                  </pre>
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
