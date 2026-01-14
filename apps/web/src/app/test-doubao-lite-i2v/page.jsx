"use client";

import { useState } from "react";

export default function TestDoubaoLiteI2V() {
  const [testResult, setTestResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [taskId, setTaskId] = useState("");
  const [statusResult, setStatusResult] = useState(null);

  // 测试API密钥连接
  const testApiConnection = async () => {
    setIsLoading(true);
    setTestResult(null);

    try {
      console.log("🧪 开始测试豆包 Lite I2V 模型...");

      const response = await fetch("/api/video-generation-test", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userPhotoUrl:
            "https://images.unsplash.com/photo-1494790108755-2616b612b5c0?w=400&h=600&fit=crop", // 测试用女性照片
          prompt: "时尚模特优雅展示服装，专业摄影风格",
          options: {
            ratio: "9:16",
            resolution: "720p",
            duration: 5,
          },
        }),
      });

      const result = await response.json();
      setTestResult(result);

      console.log("📊 测试结果:", result);

      // 如果有成功的任务ID，自动设置到输入框
      if (result.summary?.taskIds?.length > 0) {
        setTaskId(result.summary.taskIds[0]);
      }
    } catch (error) {
      console.error("❌ 测试失败:", error);
      setTestResult({
        success: false,
        error: error.message,
        message: "测试请求失败",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // 查询任务状态
  const checkTaskStatus = async () => {
    if (!taskId.trim()) {
      alert("请输入任务ID");
      return;
    }

    setStatusResult({ loading: true });

    try {
      const response = await fetch(`/api/video-generation?taskId=${taskId}`);
      const result = await response.json();
      setStatusResult(result);

      console.log("📈 任务状态:", result);
    } catch (error) {
      console.error("❌ 查询失败:", error);
      setStatusResult({
        error: error.message,
        message: "查询任务状态失败",
      });
    }
  };

  // 创建新的视频生成任务
  const createVideoTask = async () => {
    setIsLoading(true);

    try {
      const response = await fetch("/api/video-generation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Force-Model": "LITE_I2V", // 强制使用lite-i2v模型
        },
        body: JSON.stringify({
          userPhotoUrl:
            "https://images.unsplash.com/photo-1494790108755-2616b612b5c0?w=400&h=600&fit=crop",
          prompt: "模特试穿时装，自然优雅的动作，专业时装摄影风格",
          options: {
            ratio: "9:16",
            resolution: "720p",
            duration: 5,
          },
        }),
      });

      const result = await response.json();

      if (result.success && result.taskId) {
        setTaskId(result.taskId);
        alert(`✅ 任务创建成功！\n任务ID: ${result.taskId}`);
      } else {
        alert(`❌ 任务创建失败：${result.error || "未知错误"}`);
      }
    } catch (error) {
      console.error("❌ 创建任务失败:", error);
      alert(`❌ 创建任务失败：${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* 页面标题 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🧪 豆包 Lite I2V 模型测试
          </h1>
          <p className="text-gray-600">
            测试 Doubao-seedance-1.0-lite-i2v-250428 模型的API连接和功能
          </p>
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>API密钥：</strong> c5a2f1b4-f47b-4988-9dee-e05aea07ee40
            </p>
            <p className="text-sm text-blue-600 mt-1">
              <strong>模型：</strong> doubao-seedance-1-0-lite-i2v-250428
              (图生视频)
            </p>
          </div>
        </div>

        {/* 测试按钮区域 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {/* API连接测试 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold mb-3">🔗 连接测试</h3>
            <p className="text-sm text-gray-600 mb-4">
              测试API密钥是否有效，尝试多个模型端点
            </p>
            <button
              onClick={testApiConnection}
              disabled={isLoading}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {isLoading ? "🔄 测试中..." : "🧪 开始测试"}
            </button>
          </div>

          {/* 创建视频任务 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold mb-3">🎬 创建视频</h3>
            <p className="text-sm text-gray-600 mb-4">
              使用lite-i2v模型创建图生视频任务
            </p>
            <button
              onClick={createVideoTask}
              disabled={isLoading}
              className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
            >
              {isLoading ? "🔄 创建中..." : "📹 创建任务"}
            </button>
          </div>

          {/* 查询任务状态 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold mb-3">📈 查询状态</h3>
            <input
              type="text"
              value={taskId}
              onChange={(e) => setTaskId(e.target.value)}
              placeholder="输入任务ID"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-3 text-sm"
            />
            <button
              onClick={checkTaskStatus}
              className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
            >
              🔍 查询状态
            </button>
          </div>
        </div>

        {/* 测试结果显示 */}
        {testResult && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <h3 className="text-xl font-semibold mb-4">📊 API连接测试结果</h3>

            {testResult.success ? (
              <div className="space-y-4">
                <div className="p-4 bg-green-50 rounded-lg">
                  <p className="text-green-800 font-medium">
                    ✅ {testResult.message}
                  </p>
                  <p className="text-green-600 text-sm mt-1">
                    {testResult.analysis}
                  </p>
                </div>

                {/* 成功配置推荐 */}
                {testResult.recommendation && (
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-800 mb-2">
                      💡 推荐配置：
                    </h4>
                    <p className="text-blue-600 text-sm">
                      {testResult.recommendation}
                    </p>
                  </div>
                )}

                {/* 任务ID列表 */}
                {testResult.summary?.taskIds?.length > 0 && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-medium text-gray-800 mb-2">
                      🎯 创建的任务：
                    </h4>
                    {testResult.summary.taskIds.map((id, index) => (
                      <div
                        key={id}
                        className="text-sm font-mono text-gray-600 p-2 bg-white rounded border"
                      >
                        任务 {index + 1}: {id}
                      </div>
                    ))}
                  </div>
                )}

                {/* 详细结果 */}
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-800">
                    📋 详细测试结果：
                  </h4>
                  {testResult.testResults?.map((result, index) => (
                    <div
                      key={index}
                      className={`p-3 rounded-lg ${result.success ? "bg-green-50" : "bg-red-50"}`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-sm">
                          {result.success ? "✅" : "❌"} {result.model}
                        </span>
                        <span className="text-xs text-gray-500">
                          {result.responseTime}ms
                        </span>
                      </div>
                      {result.success ? (
                        <p className="text-green-600 text-xs">
                          任务ID: {result.data?.id || "未返回"}
                        </p>
                      ) : (
                        <p className="text-red-600 text-xs">
                          错误:{" "}
                          {result.error?.message ||
                            result.error?.error?.message ||
                            "未知错误"}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-4 bg-red-50 rounded-lg">
                <p className="text-red-800 font-medium">
                  ❌ 测试失败: {testResult.error || testResult.message}
                </p>
                {testResult.details && (
                  <p className="text-red-600 text-sm mt-1">
                    详情: {testResult.details}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* 任务状态查询结果 */}
        {statusResult && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-xl font-semibold mb-4">📈 任务状态查询结果</h3>

            {statusResult.loading ? (
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-blue-600 rounded-full animate-pulse"></div>
                <span className="text-gray-600">查询中...</span>
              </div>
            ) : statusResult.error ? (
              <div className="p-4 bg-red-50 rounded-lg">
                <p className="text-red-800 font-medium">
                  ❌ 查询失败: {statusResult.error}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-sm text-gray-500">任务ID</div>
                    <div className="font-mono text-sm">
                      {statusResult.taskId}
                    </div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-sm text-gray-500">状态</div>
                    <div
                      className={`font-medium ${
                        statusResult.status === "succeeded"
                          ? "text-green-600"
                          : statusResult.status === "failed"
                            ? "text-red-600"
                            : statusResult.status === "running"
                              ? "text-blue-600"
                              : "text-yellow-600"
                      }`}
                    >
                      {statusResult.status || "未知"}
                    </div>
                  </div>
                </div>

                {statusResult.progress && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>进度</span>
                      <span>{statusResult.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${statusResult.progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {statusResult.videoUrl && (
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h4 className="font-medium text-green-800 mb-2">
                      🎉 视频生成完成！
                    </h4>
                    <div className="space-y-2">
                      <a
                        href={statusResult.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-800"
                      >
                        <span>🔗 查看视频</span>
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                          />
                        </svg>
                      </a>

                      {/* 视频预览 */}
                      <div className="mt-3">
                        <video
                          controls
                          className="w-full max-w-md rounded-lg border"
                          preload="metadata"
                        >
                          <source
                            src={statusResult.videoUrl}
                            type="video/mp4"
                          />
                          您的浏览器不支持视频播放
                        </video>
                      </div>
                    </div>
                  </div>
                )}

                {statusResult.error && (
                  <div className="p-4 bg-red-50 rounded-lg">
                    <h4 className="font-medium text-red-800 mb-2">
                      ❌ 任务失败
                    </h4>
                    <p className="text-red-600 text-sm">{statusResult.error}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* API使用说明 */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-xl font-semibold mb-4">📚 API使用说明</h3>

          <div className="space-y-4 text-sm">
            <div>
              <h4 className="font-medium text-gray-800 mb-2">
                🎯 Lite I2V 模型特点：
              </h4>
              <ul className="text-gray-600 space-y-1 list-disc list-inside">
                <li>专门用于图生视频（Image to Video）</li>
                <li>处理速度快，成本较低</li>
                <li>适合快速原型和测试</li>
                <li>推荐图片尺寸：512x768 或 768x512</li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium text-gray-800 mb-2">
                ⚙️ 推荐参数配置：
              </h4>
              <div className="bg-gray-50 p-3 rounded font-mono text-xs">
                {`{
  "model": "doubao-seedance-1-0-lite-i2v-250428",
  "content": [
    {
      "type": "image_url",
      "image_url": { "url": "图片URL" },
      "role": "reference_image"
    },
    {
      "type": "text", 
      "text": "提示词"
    }
  ]
}`}
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-800 mb-2">
                🔄 任务状态说明：
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <span className="text-yellow-600">created/queued</span>
                <span className="text-gray-600">任务已创建，等待处理</span>
                <span className="text-blue-600">running</span>
                <span className="text-gray-600">正在生成视频</span>
                <span className="text-green-600">succeeded</span>
                <span className="text-gray-600">生成完成，可获取视频</span>
                <span className="text-red-600">failed</span>
                <span className="text-gray-600">生成失败</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
