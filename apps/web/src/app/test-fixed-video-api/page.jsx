"use client";

import { useState } from "react";

export default function FixedVideoAPITestPage() {
  const [testResults, setTestResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTest, setSelectedTest] = useState("generate");

  const runTest = async (testType) => {
    setIsLoading(true);
    setTestResults(null);

    const testData = {
      userPhotoUrl: "https://example.com/test-photo.jpg",
      clothingItems: [
        { name: "白色T恤", id: 1 },
        { name: "蓝色牛仔裤", id: 2 },
      ],
      prompt: "时尚模特展示服装，专业摄影风格",
      options: {
        ratio: "9:16",
        resolution: "720p",
        duration: 5,
      },
    };

    try {
      let endpoint, method, params;

      if (testType === "generate") {
        endpoint = "/api/video-generation-test-fixed";
        method = "POST";
      } else if (testType === "connectivity") {
        endpoint = "/api/video-generation-test-fixed";
        method = "GET";
      } else if (testType === "models") {
        endpoint = "/api/video-generation-test-fixed?action=models";
        method = "GET";
      } else if (testType === "task-status") {
        // 使用一个示例任务ID
        endpoint = "/api/video-generation-test-fixed?taskId=example-task-id";
        method = "GET";
      }

      console.log(`🧪 开始修复版测试: ${testType}`);
      console.log(`📍 端点: ${endpoint}`);
      console.log(`📦 数据:`, testData);

      const startTime = Date.now();

      const response = await fetch(endpoint, {
        method,
        headers:
          method === "POST"
            ? {
                "Content-Type": "application/json",
              }
            : {},
        body: method === "POST" ? JSON.stringify(testData) : undefined,
      });

      const responseTime = Date.now() - startTime;
      const responseText = await response.text();

      let responseData;
      try {
        responseData = JSON.parse(responseText);
      } catch (e) {
        responseData = { rawResponse: responseText };
      }

      setTestResults({
        success: response.ok,
        status: response.status,
        statusText: response.statusText,
        responseTime,
        headers: Object.fromEntries(response.headers.entries()),
        data: responseData,
        endpoint,
        method,
        testType,
      });
    } catch (error) {
      console.error("测试错误:", error);
      setTestResults({
        success: false,
        error: {
          name: error.name,
          message: error.message,
          stack: error.stack,
        },
        endpoint: "/api/video-generation-test-fixed",
        testType,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const renderSuccessResults = (data) => {
    if (!data) return null;

    return (
      <div className="space-y-4">
        {/* 测试摘要 */}
        {data.summary && (
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="font-semibold text-green-800 mb-2">📊 测试摘要</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div>
                <span className="text-green-600">总测试:</span>
                <span className="ml-1 font-bold">{data.summary.total}</span>
              </div>
              <div>
                <span className="text-green-600">成功:</span>
                <span className="ml-1 font-bold text-green-800">
                  {data.summary.successful}
                </span>
              </div>
              <div>
                <span className="text-green-600">失败:</span>
                <span className="ml-1 font-bold text-red-600">
                  {data.summary.failed}
                </span>
              </div>
              <div>
                <span className="text-green-600">任务ID:</span>
                <span className="ml-1 font-bold">
                  {data.summary.taskIds?.length || 0}
                </span>
              </div>
            </div>
            {data.summary.recommendedModel && (
              <div className="mt-2 p-2 bg-green-100 rounded">
                <span className="text-green-700 font-medium">
                  🎯 推荐模型:{" "}
                </span>
                <code className="bg-green-200 text-green-800 px-2 py-1 rounded">
                  {data.summary.recommendedModel}
                </code>
              </div>
            )}
          </div>
        )}

        {/* 分析结果 */}
        {data.analysis && (
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-semibold text-blue-800 mb-2">🔍 分析结果</h3>

            {data.analysis.recommendation && (
              <div className="mb-3 p-3 bg-blue-100 rounded">
                <div className="text-blue-800 font-medium">
                  {data.analysis.recommendation}
                </div>
              </div>
            )}

            {data.analysis.modelValidation && (
              <div className="mb-3">
                <div className="text-sm text-blue-700 mb-1">模型验证:</div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="font-medium">截图确认: </span>
                    <code className="bg-blue-200 px-1 rounded">
                      {data.analysis.modelValidation.screenshotConfirmed}
                    </code>
                  </div>
                  <div>
                    <span className="font-medium">已测试: </span>
                    <span>
                      {data.analysis.modelValidation.tested?.length || 0} 个
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">工作中: </span>
                    <span className="text-green-600 font-bold">
                      {data.analysis.modelValidation.working?.length || 0} 个
                    </span>
                  </div>
                </div>
              </div>
            )}

            {data.analysis.rateLimit && (
              <div className="text-sm text-blue-700">
                <span className="font-medium">限流信息: </span>
                {data.analysis.rateLimit}
              </div>
            )}
          </div>
        )}

        {/* 详细测试结果 */}
        {data.testResults && (
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-800">🧪 详细测试结果</h3>
            {data.testResults.map((result, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border-l-4 ${
                  result.success
                    ? "border-green-500 bg-green-50"
                    : "border-red-500 bg-red-50"
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="font-semibold text-gray-900">
                      优先级 {result.priority}: {result.config}
                    </div>
                    <div className="text-sm text-gray-600">
                      模型:{" "}
                      <code className="bg-gray-200 px-1 rounded">
                        {result.model}
                      </code>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {result.notes}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        result.success
                          ? "bg-green-200 text-green-800"
                          : "bg-red-200 text-red-800"
                      }`}
                    >
                      {result.success
                        ? `✅ ${result.status}`
                        : `❌ ${result.status || "ERROR"}`}
                    </span>
                    {result.recommended && (
                      <span className="px-2 py-1 rounded text-xs bg-yellow-200 text-yellow-800">
                        🎯 推荐
                      </span>
                    )}
                  </div>
                </div>

                {result.success && result.data?.id && (
                  <div className="mt-2 p-2 bg-green-100 rounded">
                    <span className="text-green-700 text-sm font-medium">
                      任务ID:{" "}
                    </span>
                    <code className="text-green-800 font-mono text-sm">
                      {result.data.id}
                    </code>
                  </div>
                )}

                {result.error && (
                  <div className="mt-2 space-y-1">
                    <div className="text-sm text-red-700">
                      <span className="font-medium">错误类型: </span>
                      {result.errorType || "UNKNOWN"}
                    </div>
                    <div className="text-sm text-red-600">
                      <span className="font-medium">建议: </span>
                      {result.suggestion || "检查配置"}
                    </div>
                    {result.error.message && (
                      <div className="text-xs text-red-500 font-mono bg-red-100 p-1 rounded">
                        {result.error.message}
                      </div>
                    )}
                  </div>
                )}

                <div className="text-xs text-gray-500 mt-2">
                  响应时间: {result.responseTime}ms
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 后续步骤 */}
        {data.nextSteps && (
          <div className="bg-yellow-50 p-4 rounded-lg">
            <h3 className="font-semibold text-yellow-800 mb-2">🚀 后续步骤</h3>
            <div className="text-yellow-700">{data.nextSteps}</div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* 头部 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            🔧 豆包视频生成API修复测试
          </h1>
          <div className="bg-green-100 p-3 rounded-lg mb-3">
            <div className="text-green-800 font-medium mb-1">
              🔥 官方文档重大发现 (最新):
            </div>
            <ul className="text-sm text-green-700 space-y-1">
              <li>
                • <strong>官方模型名称</strong>:{" "}
                <code>doubao-seedance-1-0-pro-250528</code>{" "}
                (全小写+连字符+日期后缀-250528)
              </li>
              <li>
                • <strong>截图模型名称</strong>:{" "}
                <code>Doubao-Seedance-1.0-pro</code> (大写D + 点号)
              </li>
              <li>
                • <strong>限流信息</strong>: 10并发数，600 RPM
              </li>
              <li>
                • <strong>接入点ID</strong>:{" "}
                <code>ep-m-20251112122034-5qh44</code>
              </li>
              <li>
                • <strong>优先级测试</strong>: 按照可能性排序，找到最佳配置
              </li>
            </ul>
          </div>
          <p className="text-gray-600 text-sm">
            端点:{" "}
            <code className="bg-gray-100 text-gray-800 px-2 py-1 rounded">
              /api/video-generation-test-fixed
            </code>
          </p>
        </div>

        {/* 测试按钮 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">🧪 选择测试类型</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* 视频生成测试 */}
            <button
              onClick={() => runTest("generate")}
              disabled={isLoading}
              className={`p-4 rounded-lg border-2 transition-all ${
                selectedTest === "generate"
                  ? "border-green-500 bg-green-50"
                  : "border-gray-200 hover:border-green-300"
              } ${isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <div className="text-2xl mb-2">🎬</div>
              <div className="font-medium">视频生成测试</div>
              <div className="text-sm text-gray-600 mt-1">测试所有模型配置</div>
            </button>

            {/* 连通性测试 */}
            <button
              onClick={() => runTest("connectivity")}
              disabled={isLoading}
              className={`p-4 rounded-lg border-2 transition-all ${
                selectedTest === "connectivity"
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-blue-300"
              } ${isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <div className="text-2xl mb-2">🌐</div>
              <div className="font-medium">连通性测试</div>
              <div className="text-sm text-gray-600 mt-1">检查基本API连接</div>
            </button>

            {/* 模型查询 */}
            <button
              onClick={() => runTest("models")}
              disabled={isLoading}
              className={`p-4 rounded-lg border-2 transition-all ${
                selectedTest === "models"
                  ? "border-purple-500 bg-purple-50"
                  : "border-gray-200 hover:border-purple-300"
              } ${isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <div className="text-2xl mb-2">🤖</div>
              <div className="font-medium">模型查询</div>
              <div className="text-sm text-gray-600 mt-1">
                查看可用的视频模型
              </div>
            </button>

            {/* 任务状态查询 */}
            <button
              onClick={() => runTest("task-status")}
              disabled={isLoading}
              className={`p-4 rounded-lg border-2 transition-all ${
                selectedTest === "task-status"
                  ? "border-orange-500 bg-orange-50"
                  : "border-gray-200 hover:border-orange-300"
              } ${isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <div className="text-2xl mb-2">📋</div>
              <div className="font-medium">任务状态</div>
              <div className="text-sm text-gray-600 mt-1">查询任务处理状态</div>
            </button>
          </div>

          {isLoading && (
            <div className="mt-4 flex items-center justify-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600"></div>
              <span className="ml-2 text-gray-600">运行修复测试中...</span>
            </div>
          )}
        </div>

        {/* 测试结果 */}
        {testResults && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-4">
              📊 修复测试结果
              <span
                className={`ml-2 px-3 py-1 rounded text-sm ${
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
                <div className="text-sm text-gray-600">HTTP状态</div>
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
                <div className="text-sm text-gray-600">测试类型</div>
                <div className="font-mono text-sm">{testResults.testType}</div>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <div className="text-sm text-gray-600">端点</div>
                <div className="font-mono text-xs">{testResults.endpoint}</div>
              </div>
            </div>

            {/* 成功结果详情 */}
            {testResults.success &&
              testResults.data &&
              renderSuccessResults(testResults.data)}

            {/* 失败结果详情 */}
            {!testResults.success && (
              <div>
                <h3 className="font-medium text-red-700 mb-2">❌ 错误详情</h3>
                <div className="bg-red-50 p-4 rounded">
                  <div className="text-red-800 font-mono text-sm">
                    {testResults.error ? (
                      <div>
                        <div>
                          <strong>错误类型:</strong> {testResults.error.name}
                        </div>
                        <div>
                          <strong>错误信息:</strong> {testResults.error.message}
                        </div>
                      </div>
                    ) : testResults.data ? (
                      <pre className="whitespace-pre-wrap">
                        {JSON.stringify(testResults.data, null, 2)}
                      </pre>
                    ) : (
                      "未知错误"
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 原始响应数据 */}
            <details className="border rounded mt-4">
              <summary className="p-3 bg-gray-50 cursor-pointer font-medium text-gray-700">
                🔍 查看完整响应数据 (调试用)
              </summary>
              <div className="p-4 bg-gray-900 text-green-400 text-sm overflow-auto max-h-96">
                <pre>{JSON.stringify(testResults, null, 2)}</pre>
              </div>
            </details>
          </div>
        )}

        {/* 修复对比说明 */}
        <div className="mt-6 bg-white rounded-lg shadow-sm p-6">
          <h3 className="font-semibold text-gray-900 mb-4">
            🔧 修复版本 vs 原版本对比
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 原版本问题 */}
            <div className="bg-red-50 p-4 rounded-lg">
              <h4 className="font-medium text-red-800 mb-3">❌ 原版本问题</h4>
              <ul className="text-sm text-red-700 space-y-1">
                <li>• 使用错误的模型名称格式（连字符）</li>
                <li>• 没有基于截图确认的信息</li>
                <li>• 测试配置缺乏优先级排序</li>
                <li>• 错误分析不够详细</li>
                <li>• 缺乏限流信息提示</li>
              </ul>
            </div>

            {/* 修复版本改进 */}
            <div className="bg-green-50 p-4 rounded-lg">
              <h4 className="font-medium text-green-800 mb-3">
                ✅ 修复版本改进
              </h4>
              <ul className="text-sm text-green-700 space-y-1">
                <li>
                  • ✅ 使用正确模型: <code>Doubao-Seedance-1.0-pro</code>
                </li>
                <li>• ✅ 基于截图信息的优先级测试</li>
                <li>• ✅ 详细的错误分析和建议</li>
                <li>• ✅ 包含限流信息 (600 RPM, 10并发)</li>
                <li>• ✅ 智能配置推荐系统</li>
                <li>• ✅ 提前停止成功配置</li>
              </ul>
            </div>
          </div>

          <div className="mt-4 p-3 bg-blue-50 rounded">
            <p className="text-blue-800 text-sm">
              <strong>💡 关键发现:</strong> 截图显示的确切模型名称{" "}
              <code>Doubao-Seedance-1.0-pro</code>
              使用大写D和点号格式，这与API文档中常见的小写连字符格式不同。
              修复版本优先测试截图确认的格式。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
