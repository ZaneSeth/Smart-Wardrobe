"use client";

import { useState } from "react";

export default function TestRembgIntegration() {
  const [testResults, setTestResults] = useState({});
  const [loading, setLoading] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const testEndpoint = async (testName, url, options = {}) => {
    setLoading((prev) => ({ ...prev, [testName]: true }));

    try {
      console.log(`🧪 Testing ${testName}:`, url, options);

      const response = await fetch(url, {
        method: options.method || "GET",
        headers: options.headers || {},
        body: options.body || null,
      });

      const result = await response.json();

      setTestResults((prev) => ({
        ...prev,
        [testName]: {
          success: response.ok,
          status: response.status,
          data: result,
          timestamp: new Date().toLocaleTimeString(),
        },
      }));

      console.log(`✅ ${testName} result:`, result);
    } catch (error) {
      console.error(`❌ ${testName} error:`, error);

      setTestResults((prev) => ({
        ...prev,
        [testName]: {
          success: false,
          error: error.message,
          timestamp: new Date().toLocaleTimeString(),
        },
      }));
    } finally {
      setLoading((prev) => ({ ...prev, [testName]: false }));
    }
  };

  const testRembgService = () => {
    testEndpoint("rembg_health", "http://localhost:5001/");
  };

  const testRembgAPI = () => {
    testEndpoint("rembg_api_info", "/api/rembg?action=info");
  };

  const testSegmentAPI = () => {
    testEndpoint("segment_api_info", "/api/clothing/segment?action=info");
  };

  const testFullSegmentation = async () => {
    if (!imageFile) {
      alert("请先选择一张测试图片！");
      return;
    }

    // Convert to base64
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64Image = e.target.result;

      await testEndpoint("full_segmentation", "/api/clothing/segment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image_url: base64Image,
          processing_type: "rembg",
          options: {
            model: "isnet-general-use",
          },
        }),
      });
    };
    reader.readAsDataURL(imageFile);
  };

  const renderTestResult = (testName, result) => {
    if (!result) return null;

    return (
      <div
        className={`p-4 rounded-lg border-2 ${
          result.success
            ? "border-green-500 bg-green-50"
            : "border-red-500 bg-red-50"
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <h4
            className={`font-bold ${
              result.success ? "text-green-800" : "text-red-800"
            }`}
          >
            {result.success ? "✅" : "❌"} {testName}
          </h4>
          <span className="text-sm text-gray-500">{result.timestamp}</span>
        </div>

        {result.success && (
          <div className="bg-white p-3 rounded border">
            <pre className="text-sm overflow-auto max-h-40">
              {JSON.stringify(result.data, null, 2)}
            </pre>
          </div>
        )}

        {result.error && (
          <div className="bg-white p-3 rounded border">
            <p className="text-red-600 font-mono text-sm">{result.error}</p>
          </div>
        )}

        {result.data?.segmented_image_url && (
          <div className="mt-3">
            <p className="text-sm font-medium mb-2">🎯 抠图结果:</p>
            <img
              src={result.data.segmented_image_url}
              alt="Segmented result"
              className="max-w-xs rounded border"
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🧪 rembg集成测试中心
          </h1>
          <p className="text-gray-600">测试你的专业级背景移除集成</p>
        </div>

        {/* 测试按钮区域 */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">🎯 测试步骤</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <button
              onClick={testRembgService}
              disabled={loading.rembg_health}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg disabled:opacity-50 transition-all"
            >
              {loading.rembg_health ? "🔄 检测中..." : "1️⃣ 测试rembg服务健康"}
            </button>

            <button
              onClick={testRembgAPI}
              disabled={loading.rembg_api_info}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg disabled:opacity-50 transition-all"
            >
              {loading.rembg_api_info ? "🔄 测试中..." : "2️⃣ 测试rembg API"}
            </button>

            <button
              onClick={testSegmentAPI}
              disabled={loading.segment_api_info}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg disabled:opacity-50 transition-all"
            >
              {loading.segment_api_info ? "🔄 测试中..." : "3️⃣ 测试分割API"}
            </button>

            <button
              onClick={testFullSegmentation}
              disabled={loading.full_segmentation || !imageFile}
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg disabled:opacity-50 transition-all"
            >
              {loading.full_segmentation ? "🔄 处理中..." : "4️⃣ 完整抠图测试"}
            </button>
          </div>

          {/* 图片上传区域 */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
            <h3 className="text-lg font-bold mb-3 text-gray-700">
              📸 上传测试图片
            </h3>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="mb-3"
            />
            {imagePreview && (
              <div className="mt-3">
                <p className="text-sm text-gray-600 mb-2">预览:</p>
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="max-w-xs rounded border"
                />
              </div>
            )}
          </div>
        </div>

        {/* 测试结果区域 */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-800">📊 测试结果</h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {renderTestResult("rembg_health", testResults.rembg_health)}
            {renderTestResult("rembg_api_info", testResults.rembg_api_info)}
            {renderTestResult("segment_api_info", testResults.segment_api_info)}
            {renderTestResult(
              "full_segmentation",
              testResults.full_segmentation,
            )}
          </div>
        </div>

        {/* 快速命令参考 */}
        <div className="bg-gray-900 text-green-400 rounded-xl p-6 mt-8">
          <h3 className="text-xl font-bold mb-4 text-white">💻 快速测试命令</h3>
          <div className="space-y-2 font-mono text-sm">
            <div className="bg-gray-800 p-2 rounded">
              <span className="text-gray-400"># 1. 测试rembg服务健康状况</span>
              <br />
              <span className="text-green-300">
                curl http://localhost:5001/
              </span>
            </div>
            <div className="bg-gray-800 p-2 rounded">
              <span className="text-gray-400"># 2. 测试rembg API集成</span>
              <br />
              <span className="text-green-300">
                curl "http://localhost:3000/api/rembg?action=info"
              </span>
            </div>
            <div className="bg-gray-800 p-2 rounded">
              <span className="text-gray-400"># 3. 测试完整抠图流程</span>
              <br />
              <span className="text-green-300">
                curl -X POST http://localhost:3000/api/clothing/segment \<br />
                &nbsp;&nbsp;-H "Content-Type: application/json" \<br />
                &nbsp;&nbsp;-d '{"{"}"image_url": "data:image/...",
                "processing_type": "rembg"{"}"}'
              </span>
            </div>
          </div>
        </div>

        {/* 故障排除指南 */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mt-8">
          <h3 className="text-xl font-bold mb-4 text-yellow-800">
            🔧 故障排除指南
          </h3>
          <div className="space-y-3 text-yellow-700">
            <div>
              <strong>❌ rembg服务连接失败:</strong>
              <p className="ml-4">
                1. 确保Python服务已启动:{" "}
                <code className="bg-yellow-100 px-1 rounded">
                  python rembg-service.py
                </code>
              </p>
              <p className="ml-4">2. 检查端口5001是否被占用</p>
              <p className="ml-4">
                3. 安装依赖:{" "}
                <code className="bg-yellow-100 px-1 rounded">
                  pip install rembg[gpu] flask flask-cors pillow
                </code>
              </p>
            </div>

            <div>
              <strong>❌ API集成错误:</strong>
              <p className="ml-4">
                1. 检查环境变量 REMBG_SERVICE_URL 是否正确设置
              </p>
              <p className="ml-4">2. 确认Node.js服务运行在端口3000</p>
            </div>

            <div>
              <strong>❌ 抠图处理失败:</strong>
              <p className="ml-4">1. 检查图片格式是否支持 (JPEG, PNG, WebP)</p>
              <p className="ml-4">2. 图片大小不超过2MB</p>
              <p className="ml-4">3. 检查服务器日志获取详细错误信息</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
