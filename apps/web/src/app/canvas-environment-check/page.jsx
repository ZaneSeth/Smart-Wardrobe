/**
 * 🔧 Canvas环境检查页面
 * 验证Canvas库是否正确安装和配置
 */

"use client";

import { useState, useEffect } from "react";

export default function CanvasEnvironmentCheck() {
  const [testResults, setTestResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [canvasStatus, setCanvasStatus] = useState("unknown");

  useEffect(() => {
    // 页面加载时自动检查Canvas环境
    checkCanvasEnvironment();
  }, []);

  const addTestResult = (test, result, status) => {
    const timestamp = new Date().toLocaleTimeString();
    setTestResults((prev) => [...prev, { test, result, status, timestamp }]);
  };

  const checkCanvasEnvironment = async () => {
    setIsLoading(true);
    setTestResults([]);
    addTestResult("🔍 开始Canvas环境检查", "正在验证...", "info");

    try {
      // 测试后端Canvas API
      const response = await fetch("/api/add-background?action=test");
      const data = await response.json();

      if (response.ok) {
        if (data.canvas_available) {
          addTestResult("✅ 后端Canvas环境", "Canvas库可用", "success");
          setCanvasStatus("available");

          // 测试实际Canvas处理
          await testCanvasProcessing();
        } else {
          addTestResult(
            "❌ 后端Canvas环境",
            data.error || "Canvas库不可用",
            "error",
          );
          addTestResult(
            "💡 解决方案",
            data.suggestion || "需要安装Canvas库",
            "warning",
          );
          setCanvasStatus("unavailable");
        }
      } else {
        addTestResult("❌ API连接失败", `状态码: ${response.status}`, "error");
        setCanvasStatus("error");
      }
    } catch (error) {
      addTestResult("❌ 网络错误", error.message, "error");
      setCanvasStatus("error");
    }

    setIsLoading(false);
  };

  const testCanvasProcessing = async () => {
    addTestResult("🎨 测试Canvas处理", "创建测试图片...", "info");

    try {
      // 创建一个简单的测试图片
      const testImageBase64 = createTestImage();

      const response = await fetch("/api/add-background", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transparent_image: testImageBase64,
          background_color: "#FF6B6B",
          size_info: { width: 100, height: 100 },
        }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        addTestResult("✅ Canvas处理测试", "成功生成带背景图片", "success");
        addTestResult(
          "📊 处理信息",
          `方法: ${result.method}, 耗时: ${result.processing_time.toFixed(2)}秒`,
          "info",
        );

        if (result.output_format === "PNG") {
          addTestResult("✅ 输出格式验证", "PNG格式确认", "success");
        } else {
          addTestResult(
            "⚠️ 输出格式",
            `格式: ${result.output_format}`,
            "warning",
          );
        }
      } else {
        addTestResult("❌ Canvas处理测试", result.error || "处理失败", "error");
        if (result.suggestion) {
          addTestResult("💡 建议", result.suggestion, "warning");
        }
      }
    } catch (error) {
      addTestResult("❌ Canvas处理错误", error.message, "error");
    }
  };

  const createTestImage = () => {
    // 创建一个简单的红色正方形PNG图片的base64
    // 这是一个100x100像素的红色正方形PNG
    return "iVBORw0KGgoAAAANSUhEUgAAAGQAAABkCAYAAABw4pVUAAAAE0lEQVR4nO3BMQEAAADCoPVP7QwhoAAAeAMBfAABjshCIgAAAABJRU5ErkJggg==";
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "available":
        return "text-green-600";
      case "unavailable":
        return "text-red-600";
      case "error":
        return "text-red-600";
      default:
        return "text-yellow-600";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "available":
        return "✅";
      case "unavailable":
        return "❌";
      case "error":
        return "🚨";
      default:
        return "⏳";
    }
  };

  const getResultColor = (status) => {
    switch (status) {
      case "success":
        return "bg-green-50 border-green-200 text-green-800";
      case "error":
        return "bg-red-50 border-red-200 text-red-800";
      case "warning":
        return "bg-yellow-50 border-yellow-200 text-yellow-800";
      case "info":
        return "bg-blue-50 border-blue-200 text-blue-800";
      default:
        return "bg-gray-50 border-gray-200 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* 页头 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            🔧 Canvas环境检查
          </h1>
          <p className="text-gray-600 mb-4">
            验证后端Canvas库是否正确配置，确保背景添加功能正常工作
          </p>

          {/* 状态指示器 */}
          <div className="flex items-center space-x-4">
            <div
              className={`flex items-center space-x-2 ${getStatusColor(canvasStatus)}`}
            >
              <span className="text-2xl">{getStatusIcon(canvasStatus)}</span>
              <span className="font-medium">
                Canvas状态:{" "}
                {canvasStatus === "available"
                  ? "可用"
                  : canvasStatus === "unavailable"
                    ? "不可用"
                    : canvasStatus === "error"
                      ? "错误"
                      : "检查中..."}
              </span>
            </div>
          </div>
        </div>

        {/* 控制面板 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">控制面板</h2>
          <div className="flex space-x-4">
            <button
              onClick={checkCanvasEnvironment}
              disabled={isLoading}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                isLoading
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700 text-white"
              }`}
            >
              {isLoading ? "🔄 检查中..." : "🔍 重新检查"}
            </button>

            <button
              onClick={() =>
                window.open("/api/add-background?action=info", "_blank")
              }
              className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
            >
              📋 查看API信息
            </button>
          </div>
        </div>

        {/* Canvas安装指南 */}
        {canvasStatus === "unavailable" && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-yellow-800 mb-3">
              🛠️ Canvas库安装指南
            </h3>
            <div className="space-y-2 text-yellow-700">
              <p className="font-medium">
                在Anything平台中，Canvas库通常预配置：
              </p>
              <ol className="list-decimal list-inside space-y-1 ml-4">
                <li>平台会自动处理Canvas依赖</li>
                <li>如果仍有问题，请联系支持团队</li>
                <li>
                  或在项目根目录手动安装:{" "}
                  <code className="bg-yellow-100 px-2 py-1 rounded">
                    npm install canvas
                  </code>
                </li>
              </ol>
            </div>
          </div>
        )}

        {/* 测试结果 */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">测试结果</h2>

          {testResults.length === 0 && !isLoading ? (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-2">🧪</div>
              <p>点击"重新检查"开始验证Canvas环境</p>
            </div>
          ) : (
            <div className="space-y-3">
              {testResults.map((result, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${getResultColor(result.status)}`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-medium">{result.test}</div>
                      <div className="text-sm mt-1">{result.result}</div>
                    </div>
                    <div className="text-xs opacity-75">{result.timestamp}</div>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex items-center justify-center py-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-2 text-gray-600">检查中...</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 环境信息 */}
        <div className="mt-6 bg-gray-100 rounded-lg p-4">
          <h3 className="font-semibold text-gray-700 mb-2">🔍 环境信息</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
            <div>
              <span className="font-medium">平台:</span> Anything
            </div>
            <div>
              <span className="font-medium">检查时间:</span>{" "}
              {new Date().toLocaleString()}
            </div>
            <div>
              <span className="font-medium">API端点:</span> /api/add-background
            </div>
            <div>
              <span className="font-medium">架构:</span> Canvas专用（无SVG降级）
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
