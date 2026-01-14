"use client";

import { useState, useRef } from "react";

export default function DoubaoVideoTestPage() {
  const [testResults, setTestResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState(
    "https://picsum.photos/512/768?random=1",
  );
  const [textPrompt, setTextPrompt] = useState(
    "一个时尚模特在展示服装，专业摄影风格，高品质，电影感",
  );
  const [testMode, setTestMode] = useState("text-to-video"); // 默认文生视频

  // 任务状态查询相关状态
  const [taskId, setTaskId] = useState("");
  const [taskStatus, setTaskStatus] = useState(null);
  const [isQueryingTask, setIsQueryingTask] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const autoRefreshRef = useRef(null);

  // 清除自动刷新
  const clearAutoRefresh = () => {
    if (autoRefreshRef.current) {
      clearTimeout(autoRefreshRef.current);
      autoRefreshRef.current = null;
    }
    setAutoRefresh(false);
  };

  // 查询任务状态的函数
  const queryTaskStatus = async (queryTaskId) => {
    if (!queryTaskId) {
      alert("请输入任务ID");
      return;
    }

    setIsQueryingTask(true);

    try {
      const response = await fetch(
        `/api/doubao-video-test?taskId=${queryTaskId}`,
      );
      const data = await response.json();

      setTaskStatus(data);

      // 如果任务还在进行中且开启了自动刷新，5秒后再次查询
      if (
        autoRefresh &&
        data.taskInfo?.status &&
        !["succeeded", "failed"].includes(data.taskInfo.status)
      ) {
        autoRefreshRef.current = setTimeout(
          () => queryTaskStatus(queryTaskId),
          5000,
        );
      } else if (
        data.taskInfo?.status &&
        ["succeeded", "failed"].includes(data.taskInfo.status)
      ) {
        // 任务完成或失败时停止自动刷新
        setAutoRefresh(false);
      }
    } catch (error) {
      console.error("查询任务状态错误:", error);
      setTaskStatus({
        success: false,
        error: { message: error.message },
      });
      clearAutoRefresh();
    } finally {
      setIsQueryingTask(false);
    }
  };

  // 开启自动刷新
  const startAutoRefresh = () => {
    if (!taskId) {
      alert("请先输入任务ID");
      return;
    }
    setAutoRefresh(true);
    queryTaskStatus(taskId);
  };

  // 从成功的测试结果中提取任务ID到查询框
  const useTaskIdFromResult = () => {
    if (testResults?.taskId) {
      setTaskId(testResults.taskId);
      queryTaskStatus(testResults.taskId);
    }
  };

  const runDoubaoTest = async () => {
    setIsLoading(true);
    setTestResults(null);
    setTaskStatus(null); // 清空之前的任务状态
    clearAutoRefresh(); // 清除之前的自动刷新

    const testData = {
      testMode,
      imageUrl: testMode === "image-to-video" ? imageUrl : null,
      textPrompt,
      endpointId: "ep-m-20251112122034-5qh44", // 从测试结果中发现的可用接入点
      options: {
        ratio: "9:16",
        resolution: "720p",
        duration: 5,
        framerate: 24,
        watermark: false,
      },
    };

    try {
      console.log("🧪 开始豆包视频生成测试");
      console.log("📦 测试数据:", testData);

      const startTime = Date.now();

      const response = await fetch("/api/doubao-video-test", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(testData),
      });

      const responseTime = Date.now() - startTime;
      const responseText = await response.text();

      let responseData;
      try {
        responseData = JSON.parse(responseText);
      } catch (e) {
        responseData = { rawResponse: responseText };
      }

      const results = {
        success: response.ok,
        status: response.status,
        statusText: response.statusText,
        responseTime,
        headers: Object.fromEntries(response.headers.entries()),
        data: responseData,
        testData,
      };

      setTestResults(results);

      // 如果成功且有任务ID，自动填入查询框
      if (results.success && responseData.taskId) {
        setTaskId(responseData.taskId);
      }
    } catch (error) {
      console.error("测试错误:", error);
      setTestResults({
        success: false,
        error: {
          name: error.name,
          message: error.message,
          stack: error.stack,
        },
        testData,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const testImageUrl = async () => {
    try {
      const response = await fetch(imageUrl, { method: "HEAD" });
      if (response.ok) {
        alert("✅ 图片URL可访问！");
      } else {
        alert(`❌ 图片URL不可访问: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      alert(`❌ 图片URL测试失败: ${error.message}`);
    }
  };

  const sampleImageUrls = [
    "https://picsum.photos/512/768?random=1",
    "https://picsum.photos/512/768?random=2",
    "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=512&h=768&fit=crop",
    "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=512&h=768&fit=crop",
  ];

  const samplePrompts = [
    "一个时尚模特在展示服装，专业摄影风格，高品质，电影感",
    "优雅的女性在城市街道上走路，阳光明媚，时尚服装",
    "专业模特展示新款服装，室内摄影棚，柔和灯光",
    "年轻人穿着休闲服装在咖啡厅，自然光线，生活化场景",
  ];

  const sampleTaskIds = [
    "cgt-20251112145020-k4kmd", // 从你的成功结果中获得
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* 头部 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            🎬 豆包视频生成专项测试
          </h1>
          <p className="text-gray-600 mb-2">
            基于测试结果优化 - 使用可用接入点:{" "}
            <code className="bg-green-100 text-green-800 px-2 py-1 rounded">
              ep-m-20251112122034-5qh44
            </code>
          </p>
          <div className="space-y-2">
            <div className="text-sm text-green-700 bg-green-50 p-2 rounded">
              ✅ <strong>API格式已修复！</strong> 解决了"missing content
              parameter"错误
            </div>
            <div className="text-sm text-blue-700 bg-blue-50 p-2 rounded">
              🔧 <strong>修复内容</strong>: 将错误的 <code>request</code>{" "}
              格式改为正确的 <code>content</code> 数组格式
            </div>
            <div className="text-sm text-purple-700 bg-purple-50 p-2 rounded">
              🚀 <strong>现在可以测试</strong>:
              视频生成和任务状态查询都已完全可用！
            </div>
          </div>
        </div>

        {/* 任务状态查询部分 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">🔍 查询任务状态</h2>

          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={taskId}
              onChange={(e) => setTaskId(e.target.value)}
              placeholder="输入任务ID，如: cgt-20251112145020-k4kmd"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={() => queryTaskStatus(taskId)}
              disabled={!taskId || isQueryingTask}
              className={`px-4 py-2 rounded-md transition-colors ${
                !taskId || isQueryingTask
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-blue-500 text-white hover:bg-blue-600"
              }`}
            >
              {isQueryingTask ? "查询中..." : "查询状态"}
            </button>
          </div>

          <div className="flex gap-2 mb-4">
            <button
              onClick={startAutoRefresh}
              disabled={!taskId || autoRefresh}
              className={`px-3 py-2 text-sm rounded-md transition-colors ${
                !taskId || autoRefresh
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-green-500 text-white hover:bg-green-600"
              }`}
            >
              {autoRefresh ? "🔄 自动刷新中..." : "🔄 开启自动刷新"}
            </button>

            {autoRefresh && (
              <button
                onClick={clearAutoRefresh}
                className="px-3 py-2 text-sm bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
              >
                ⏹️ 停止刷新
              </button>
            )}
          </div>

          {/* 快速使用刚刚的任务ID */}
          {testResults?.taskId && (
            <button
              onClick={useTaskIdFromResult}
              className="text-sm bg-green-100 text-green-800 px-3 py-1 rounded mb-4 hover:bg-green-200 transition-colors"
            >
              🎯 使用刚刚的任务ID: {testResults.taskId}
            </button>
          )}

          {/* 示例任务ID */}
          <div className="mb-4">
            <div className="text-sm text-gray-600 mb-2">
              快速选择示例任务ID:
            </div>
            <div className="flex gap-2 flex-wrap">
              {sampleTaskIds.map((id, index) => (
                <button
                  key={index}
                  onClick={() => setTaskId(id)}
                  className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded border transition-colors"
                >
                  示例任务 {index + 1}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 任务状态结果显示 */}
        {taskStatus && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4">
              📊 任务状态结果
              <span
                className={`ml-2 px-2 py-1 rounded text-sm ${
                  taskStatus.success
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {taskStatus.success ? "✅ 查询成功" : "❌ 查询失败"}
              </span>
            </h2>

            {taskStatus.success && taskStatus.taskInfo && (
              <div className="space-y-4">
                {/* 任务基本信息 */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-gray-50 p-3 rounded">
                    <div className="text-sm text-gray-600">任务ID</div>
                    <div className="font-mono text-sm break-all">
                      {taskStatus.taskInfo.id}
                    </div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded">
                    <div className="text-sm text-gray-600">状态</div>
                    <div
                      className={`font-medium ${
                        taskStatus.taskInfo.status === "succeeded"
                          ? "text-green-600"
                          : taskStatus.taskInfo.status === "failed"
                            ? "text-red-600"
                            : taskStatus.taskInfo.status === "running"
                              ? "text-blue-600"
                              : "text-yellow-600"
                      }`}
                    >
                      {taskStatus.taskInfo.status}
                    </div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded">
                    <div className="text-sm text-gray-600">进度</div>
                    <div className="font-medium">
                      {taskStatus.taskInfo.progress}%
                    </div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded">
                    <div className="text-sm text-gray-600">视频</div>
                    <div className="text-sm">
                      {taskStatus.taskInfo.videoUrl ? "✅ 已生成" : "⏳ 未就绪"}
                    </div>
                  </div>
                </div>

                {/* 进度条 */}
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all duration-500 ${
                      taskStatus.taskInfo.status === "succeeded"
                        ? "bg-green-500"
                        : taskStatus.taskInfo.status === "failed"
                          ? "bg-red-500"
                          : "bg-blue-500"
                    }`}
                    style={{ width: `${taskStatus.taskInfo.progress}%` }}
                  ></div>
                </div>

                {/* 状态消息 */}
                <div
                  className={`p-3 rounded text-center font-medium ${
                    taskStatus.taskInfo.status === "succeeded"
                      ? "bg-green-50 text-green-800"
                      : taskStatus.taskInfo.status === "failed"
                        ? "bg-red-50 text-red-800"
                        : taskStatus.taskInfo.status === "running"
                          ? "bg-blue-50 text-blue-800"
                          : "bg-yellow-50 text-yellow-800"
                  }`}
                >
                  {taskStatus.message}
                </div>

                {/* 视频播放器 */}
                {taskStatus.taskInfo.videoUrl && (
                  <div className="border-2 border-green-500 rounded-lg p-4 bg-green-50">
                    <h3 className="text-lg font-semibold text-green-800 mb-3">
                      🎉 视频生成成功！
                    </h3>
                    <div className="bg-black rounded-lg overflow-hidden">
                      <video
                        src={taskStatus.taskInfo.videoUrl}
                        controls
                        className="w-full max-h-96"
                        poster="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3Crect fill='%23000' width='1' height='1'/%3E%3C/svg%3E"
                      >
                        您的浏览器不支持视频播放。
                      </video>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <a
                        href={taskStatus.taskInfo.videoUrl}
                        download
                        className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                      >
                        📥 下载视频
                      </a>
                      <button
                        onClick={() =>
                          navigator.clipboard.writeText(
                            taskStatus.taskInfo.videoUrl,
                          )
                        }
                        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                      >
                        📋 复制链接
                      </button>
                    </div>
                  </div>
                )}

                {/* 错误信息 */}
                {taskStatus.taskInfo.error && (
                  <div className="bg-red-50 p-3 rounded border-l-4 border-red-500">
                    <div className="text-red-800 font-medium">错误信息:</div>
                    <div className="text-red-700 mt-1">
                      {taskStatus.taskInfo.error}
                    </div>
                  </div>
                )}

                {/* 详细时间信息 */}
                {(taskStatus.taskInfo.createdAt ||
                  taskStatus.taskInfo.updatedAt) && (
                  <div className="text-sm text-gray-600 space-y-1">
                    {taskStatus.taskInfo.createdAt && (
                      <div>
                        创建时间:{" "}
                        {new Date(
                          taskStatus.taskInfo.createdAt,
                        ).toLocaleString()}
                      </div>
                    )}
                    {taskStatus.taskInfo.updatedAt && (
                      <div>
                        更新时间:{" "}
                        {new Date(
                          taskStatus.taskInfo.updatedAt,
                        ).toLocaleString()}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* 查询失败时的错误信息 */}
            {!taskStatus.success && (
              <div className="bg-red-50 p-4 rounded">
                <div className="text-red-800 font-medium">查询失败</div>
                <div className="text-red-700 mt-1">
                  {taskStatus.message ||
                    taskStatus.error?.message ||
                    "未知错误"}
                </div>
              </div>
            )}

            {/* 原始响应数据（调试用） */}
            <details className="mt-4 border rounded">
              <summary className="p-3 bg-gray-50 cursor-pointer font-medium text-gray-700">
                🔍 查看原始响应数据
              </summary>
              <div className="p-4 bg-gray-900 text-green-400 text-sm overflow-auto">
                <pre>{JSON.stringify(taskStatus, null, 2)}</pre>
              </div>
            </details>
          </div>
        )}

        {/* 测试模式选择 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">🎯 创建新任务</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <button
              onClick={() => setTestMode("image-to-video")}
              className={`p-4 rounded-lg border-2 transition-all ${
                testMode === "image-to-video"
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-blue-300"
              }`}
            >
              <div className="text-2xl mb-2">🖼️➡️🎬</div>
              <div className="font-medium">图生视频</div>
              <div className="text-sm text-gray-600 mt-1">
                使用图片生成视频（需要图片URL）
              </div>
            </button>

            <button
              onClick={() => setTestMode("text-to-video")}
              className={`p-4 rounded-lg border-2 transition-all ${
                testMode === "text-to-video"
                  ? "border-green-500 bg-green-50"
                  : "border-gray-200 hover:border-green-300"
              }`}
            >
              <div className="text-2xl mb-2">📝➡️🎬</div>
              <div className="font-medium">文生视频</div>
              <div className="text-sm text-gray-600 mt-1">
                仅使用文本提示生成视频
              </div>
            </button>
          </div>

          {/* 图片URL输入 (仅图生视频模式) */}
          {testMode === "image-to-video" && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                🖼️ 图片URL
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={testImageUrl}
                  className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                >
                  测试URL
                </button>
              </div>

              {/* 示例图片URL */}
              <div className="mb-4">
                <div className="text-sm text-gray-600 mb-2">
                  快速选择示例图片:
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {sampleImageUrls.map((url, index) => (
                    <button
                      key={index}
                      onClick={() => setImageUrl(url)}
                      className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded border transition-colors"
                    >
                      示例 {index + 1}
                    </button>
                  ))}
                </div>
              </div>

              {/* 图片预览 */}
              {imageUrl && (
                <div className="mb-4">
                  <div className="text-sm text-gray-600 mb-2">图片预览:</div>
                  <img
                    src={imageUrl}
                    alt="预览"
                    className="w-32 h-48 object-cover rounded border"
                    onError={() => console.log("图片加载失败")}
                  />
                </div>
              )}
            </div>
          )}

          {/* 文本提示词 */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              📝 文本提示词
            </label>
            <textarea
              value={textPrompt}
              onChange={(e) => setTextPrompt(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="描述你想生成的视频内容..."
            />

            {/* 示例提示词 */}
            <div className="mt-2">
              <div className="text-sm text-gray-600 mb-2">
                快速选择示例提示词:
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {samplePrompts.map((prompt, index) => (
                  <button
                    key={index}
                    onClick={() => setTextPrompt(prompt)}
                    className="px-3 py-2 text-xs bg-gray-100 hover:bg-gray-200 rounded border text-left transition-colors"
                  >
                    {prompt.substring(0, 50)}...
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 测试按钮 */}
          <button
            onClick={runDoubaoTest}
            disabled={
              isLoading ||
              (testMode === "image-to-video" && !imageUrl) ||
              !textPrompt
            }
            className={`w-full py-3 px-6 rounded-lg font-medium transition-all ${
              isLoading ||
              (testMode === "image-to-video" && !imageUrl) ||
              !textPrompt
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:from-purple-600 hover:to-blue-600"
            }`}
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                测试中...
              </div>
            ) : (
              `🚀 开始 ${testMode === "image-to-video" ? "图生视频" : "文生视频"} 测试`
            )}
          </button>
        </div>

        {/* 测试结果 */}
        {testResults && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-4">
              📊 创建任务结果
              <span
                className={`ml-2 px-2 py-1 rounded text-sm ${
                  testResults.success
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {testResults.success ? "✅ 成功" : "❌ 失败"}
              </span>
            </h2>

            {/* 基本信息 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-gray-50 p-3 rounded">
                <div className="text-sm text-gray-600">状态码</div>
                <div className="font-mono text-lg">
                  {testResults.status || "N/A"}
                </div>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <div className="text-sm text-gray-600">响应时间</div>
                <div className="font-mono text-lg">
                  {testResults.responseTime || "N/A"}ms
                </div>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <div className="text-sm text-gray-600">测试模式</div>
                <div className="font-mono text-sm">
                  {testResults.testData?.testMode === "image-to-video"
                    ? "图生视频"
                    : "文生视频"}
                </div>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <div className="text-sm text-gray-600">任务ID</div>
                <div className="font-mono text-xs">
                  {testResults.taskId || "未获取"}
                </div>
              </div>
            </div>

            {/* 成功情况 - 突出显示任务ID */}
            {testResults.success && testResults.taskId && (
              <div className="bg-green-50 p-4 rounded mb-4 border-l-4 border-green-500">
                <h3 className="font-medium text-green-700 mb-2">
                  ✅ 任务创建成功！
                </h3>
                <div className="text-green-800 mb-2">
                  任务ID:{" "}
                  <code className="bg-green-200 px-2 py-1 rounded">
                    {testResults.taskId}
                  </code>
                </div>
                <div className="text-sm text-green-700">
                  🎯 您可以使用上方的任务查询功能来检查视频生成进度
                </div>
              </div>
            )}

            {/* 详细响应 */}
            <div className="space-y-4">
              {/* 失败情况 */}
              {!testResults.success && (
                <div>
                  <h3 className="font-medium text-red-700 mb-2">❌ 错误详情</h3>
                  <div className="bg-red-50 p-4 rounded">
                    {testResults.error ? (
                      <div className="text-red-800">
                        <div className="font-medium">
                          错误类型: {testResults.error.name}
                        </div>
                        <div className="mt-1">
                          错误信息: {testResults.error.message}
                        </div>
                      </div>
                    ) : testResults.data && testResults.data.error ? (
                      <div className="text-red-800">
                        <div className="font-medium">
                          API错误: {testResults.data.error.code}
                        </div>
                        <div className="mt-1">
                          错误信息: {testResults.data.error.message}
                        </div>
                        {testResults.data.error.param && (
                          <div className="mt-1">
                            错误参数: {testResults.data.error.param}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-red-800 font-mono text-sm">
                        {JSON.stringify(
                          testResults.data || "未知错误",
                          null,
                          2,
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 原始响应数据 */}
              <details className="border rounded">
                <summary className="p-3 bg-gray-50 cursor-pointer font-medium text-gray-700">
                  🔍 查看完整响应数据
                </summary>
                <div className="p-4 bg-gray-900 text-green-400 text-sm overflow-auto">
                  <pre>{JSON.stringify(testResults, null, 2)}</pre>
                </div>
              </details>
            </div>
          </div>
        )}

        {/* 说明信息 */}
        <div className="mt-6 bg-blue-50 p-4 rounded-lg">
          <h3 className="font-medium text-blue-900 mb-2">📋 使用说明</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>
              • 🚀 <strong>创建任务</strong>:
              选择模式并点击测试按钮创建视频生成任务
            </li>
            <li>
              • 🔍 <strong>查询状态</strong>: 使用任务ID查询视频生成进度和结果
            </li>
            <li>
              • 🔄 <strong>自动刷新</strong>:
              开启后每5秒自动查询任务状态直到完成
            </li>
            <li>
              • 📹 <strong>视频播放</strong>:
              生成成功后可直接在页面播放和下载视频
            </li>
            <li>
              • 🎯 <strong>快速操作</strong>: 支持一键使用刚刚生成的任务ID
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
