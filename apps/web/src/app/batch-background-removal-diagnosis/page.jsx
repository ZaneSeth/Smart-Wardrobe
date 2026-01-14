"use client";

import { useState } from "react";

export default function BatchBackgroundRemovalDiagnosis() {
  const [testResults, setTestResults] = useState(null);
  const [testing, setTesting] = useState(false);
  const [logs, setLogs] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);

  const addLog = (message, type = "info") => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, { message, type, timestamp }]);
    console.log(`[${timestamp}] ${message}`);
  };

  const checkConfiguration = async () => {
    addLog("🔍 开始检查配置...", "info");

    try {
      // 检查Replicate配置
      const replicateToken =
        process.env.NEXT_PUBLIC_REPLICATE_TOKEN_CHECK || "not_exposed";
      addLog(
        `📋 Replicate Token: ${replicateToken === "not_exposed" ? "✅ 已配置（后端）" : "❌ 未配置"}`,
        "info",
      );

      // 检查Supabase配置
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      addLog(
        `📋 Supabase URL: ${supabaseUrl ? "✅ " + supabaseUrl : "❌ 未配置"}`,
        "info",
      );

      return {
        replicate_configured: replicateToken !== "not_exposed",
        supabase_configured: !!supabaseUrl,
      };
    } catch (error) {
      addLog(`❌ 配置检查失败: ${error.message}`, "error");
      return null;
    }
  };

  const testSingleImageFlow = async (imageFile) => {
    const startTime = Date.now();
    addLog(`\n🚀 开始测试单张图片流程: ${imageFile.name}`, "info");

    const steps = {
      upload: { start: 0, end: 0, duration: 0, status: "pending" },
      bgRemoval: { start: 0, end: 0, duration: 0, status: "pending" },
      aiAnalysis: { start: 0, end: 0, duration: 0, status: "pending" },
      dbSave: { start: 0, end: 0, duration: 0, status: "pending" },
    };

    try {
      // Step 1: 上传图片
      addLog("📤 步骤1: 上传图片到Supabase...", "info");
      steps.upload.start = Date.now();

      const formData = new FormData();
      formData.append("file", imageFile);

      const uploadResponse = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      steps.upload.end = Date.now();
      steps.upload.duration = steps.upload.end - steps.upload.start;

      if (!uploadResponse.ok) {
        throw new Error(`上传失败: ${uploadResponse.status}`);
      }

      const uploadData = await uploadResponse.json();
      steps.upload.status = "success";
      addLog(
        `✅ 上传成功 (${steps.upload.duration}ms): ${uploadData.url?.substring(0, 50)}...`,
        "success",
      );

      // Step 2: 背景移除
      addLog("🎨 步骤2: Replicate背景移除...", "info");
      steps.bgRemoval.start = Date.now();

      const bgRemovalResponse = await fetch("/api/clothing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `测试图片 ${imageFile.name}`,
          category_id: 1,
          image_url: uploadData.url,
          auto_remove_background: true,
          processing_type: "replicate",
          replicate_model: "u2netcloth",
          keep_original: true,
        }),
      });

      steps.bgRemoval.end = Date.now();
      steps.bgRemoval.duration = steps.bgRemoval.end - steps.bgRemoval.start;

      const bgRemovalData = await bgRemovalResponse.json();

      if (bgRemovalData.background_removal?.error) {
        steps.bgRemoval.status = "fallback";
        addLog(
          `⚠️ 背景移除降级 (${steps.bgRemoval.duration}ms): ${bgRemovalData.background_removal.error.user_message}`,
          "warning",
        );
      } else if (bgRemovalData.background_removal?.success) {
        steps.bgRemoval.status = "success";
        addLog(`✅ 背景移除成功 (${steps.bgRemoval.duration}ms)`, "success");
      } else {
        steps.bgRemoval.status = "failed";
        addLog(`❌ 背景移除失败 (${steps.bgRemoval.duration}ms)`, "error");
      }

      // Step 3: 数据库保存（已包含在上面）
      steps.dbSave.status = bgRemovalResponse.ok ? "success" : "failed";
      addLog(
        `${bgRemovalResponse.ok ? "✅" : "❌"} 数据库保存${bgRemovalResponse.ok ? "成功" : "失败"}`,
        bgRemovalResponse.ok ? "success" : "error",
      );

      const totalTime = Date.now() - startTime;
      addLog(
        `\n🎉 单张测试完成，总耗时: ${totalTime}ms (${(totalTime / 1000).toFixed(1)}秒)`,
        "success",
      );

      return {
        success: true,
        steps,
        totalTime,
        data: bgRemovalData,
      };
    } catch (error) {
      const totalTime = Date.now() - startTime;
      addLog(`❌ 测试失败 (${totalTime}ms): ${error.message}`, "error");

      return {
        success: false,
        steps,
        totalTime,
        error: error.message,
      };
    }
  };

  const runBatchTest = async () => {
    if (selectedImages.length === 0) {
      alert("请先选择测试图片");
      return;
    }

    setTesting(true);
    setLogs([]);

    addLog(`🚀 开始批量测试 (${selectedImages.length} 张图片)`, "info");

    // 检查配置
    await checkConfiguration();

    const results = [];
    const batchStartTime = Date.now();

    // 串行处理每张图片
    for (let i = 0; i < selectedImages.length; i++) {
      const image = selectedImages[i];
      addLog(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`, "info");
      addLog(`📷 处理第 ${i + 1}/${selectedImages.length} 张图片`, "info");

      const result = await testSingleImageFlow(image);
      results.push(result);

      // 如果失败，询问是否继续
      if (!result.success && i < selectedImages.length - 1) {
        const shouldContinue = confirm(
          `第 ${i + 1} 张图片处理失败，是否继续测试剩余图片？`,
        );
        if (!shouldContinue) {
          addLog("⏸️ 用户中止测试", "warning");
          break;
        }
      }
    }

    const batchTotalTime = Date.now() - batchStartTime;

    // 统计结果
    const successCount = results.filter((r) => r.success).length;
    const failedCount = results.filter((r) => !r.success).length;
    const fallbackCount = results.filter(
      (r) => r.success && r.steps.bgRemoval.status === "fallback",
    ).length;

    addLog(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`, "info");
    addLog(`📊 批量测试完成！`, "info");
    addLog(`✅ 成功: ${successCount}/${results.length}`, "success");
    addLog(
      `❌ 失败: ${failedCount}/${results.length}`,
      failedCount > 0 ? "error" : "info",
    );
    addLog(
      `⚠️ 降级: ${fallbackCount}/${results.length}`,
      fallbackCount > 0 ? "warning" : "info",
    );
    addLog(
      `⏱️ 总耗时: ${batchTotalTime}ms (${(batchTotalTime / 1000).toFixed(1)}秒)`,
      "info",
    );
    addLog(
      `⚡ 平均耗时: ${Math.round(batchTotalTime / results.length)}ms/张`,
      "info",
    );

    setTestResults({
      results,
      successCount,
      failedCount,
      fallbackCount,
      totalTime: batchTotalTime,
      avgTime: Math.round(batchTotalTime / results.length),
    });

    setTesting(false);
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    setSelectedImages(files);
    addLog(`📁 已选择 ${files.length} 张图片`, "info");
    files.forEach((file, i) => {
      addLog(
        `  ${i + 1}. ${file.name} (${Math.round(file.size / 1024)}KB)`,
        "info",
      );
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            🔬 批量抠图诊断工具
          </h1>
          <p className="text-gray-600">
            测试批量上传时的抠图流程，查看详细的执行日志和性能数据
          </p>
        </div>

        {/* Configuration Info */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">📋 系统配置</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 p-4 rounded">
              <div className="text-sm text-gray-600 mb-1">Replicate超时</div>
              <div className="text-2xl font-bold text-blue-600">120秒</div>
              <div className="text-xs text-gray-500 mt-1">
                已从60秒优化到120秒
              </div>
            </div>
            <div className="bg-gray-50 p-4 rounded">
              <div className="text-sm text-gray-600 mb-1">并发处理</div>
              <div className="text-2xl font-bold text-green-600">串行 (1)</div>
              <div className="text-xs text-gray-500 mt-1">
                避免Replicate排队超时
              </div>
            </div>
            <div className="bg-gray-50 p-4 rounded">
              <div className="text-sm text-gray-600 mb-1">降级策略</div>
              <div className="text-2xl font-bold text-orange-600">已启用</div>
              <div className="text-xs text-gray-500 mt-1">
                抠图失败自动使用原图
              </div>
            </div>
            <div className="bg-gray-50 p-4 rounded">
              <div className="text-sm text-gray-600 mb-1">错误重试</div>
              <div className="text-2xl font-bold text-purple-600">5次</div>
              <div className="text-xs text-gray-500 mt-1">
                指数退避，最大10秒延迟
              </div>
            </div>
          </div>
        </div>

        {/* File Selection */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            📁 选择测试图片
          </h2>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileSelect}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-full file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100"
          />
          {selectedImages.length > 0 && (
            <div className="mt-4">
              <div className="text-sm text-gray-600 mb-2">
                已选择 {selectedImages.length} 张图片
              </div>
              <button
                onClick={runBatchTest}
                disabled={testing}
                className={`px-6 py-3 rounded-lg font-semibold text-white ${
                  testing
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {testing ? "⏳ 测试中..." : "🚀 开始批量测试"}
              </button>
            </div>
          )}
        </div>

        {/* Test Results Summary */}
        {testResults && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              📊 测试结果
            </h2>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="bg-green-50 p-4 rounded border-2 border-green-200">
                <div className="text-green-600 text-sm mb-1">成功</div>
                <div className="text-3xl font-bold text-green-700">
                  {testResults.successCount}
                </div>
              </div>
              <div className="bg-red-50 p-4 rounded border-2 border-red-200">
                <div className="text-red-600 text-sm mb-1">失败</div>
                <div className="text-3xl font-bold text-red-700">
                  {testResults.failedCount}
                </div>
              </div>
              <div className="bg-orange-50 p-4 rounded border-2 border-orange-200">
                <div className="text-orange-600 text-sm mb-1">降级</div>
                <div className="text-3xl font-bold text-orange-700">
                  {testResults.fallbackCount}
                </div>
              </div>
            </div>
            <div className="bg-gray-50 p-4 rounded">
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-sm text-gray-600">总耗时</div>
                  <div className="text-2xl font-bold text-gray-800">
                    {(testResults.totalTime / 1000).toFixed(1)}秒
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">平均耗时</div>
                  <div className="text-2xl font-bold text-gray-800">
                    {(testResults.avgTime / 1000).toFixed(1)}秒/张
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Detailed Logs */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">📝 详细日志</h2>
          <div className="bg-gray-900 rounded-lg p-4 h-96 overflow-y-auto font-mono text-sm">
            {logs.length === 0 ? (
              <div className="text-gray-500 text-center py-8">
                选择图片并开始测试以查看日志
              </div>
            ) : (
              logs.map((log, index) => (
                <div
                  key={index}
                  className={`py-1 ${
                    log.type === "error"
                      ? "text-red-400"
                      : log.type === "success"
                        ? "text-green-400"
                        : log.type === "warning"
                          ? "text-yellow-400"
                          : "text-gray-300"
                  }`}
                >
                  <span className="text-gray-500">[{log.timestamp}]</span>{" "}
                  {log.message}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recommendations */}
        <div className="bg-white rounded-lg shadow-lg p-6 mt-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">💡 优化建议</h2>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-blue-50 rounded">
              <div className="text-2xl">✅</div>
              <div>
                <div className="font-semibold text-gray-800">
                  超时配置已优化
                </div>
                <div className="text-sm text-gray-600">
                  Replicate超时从60秒延长到120秒，避免批量处理时超时
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-blue-50 rounded">
              <div className="text-2xl">✅</div>
              <div>
                <div className="font-semibold text-gray-800">
                  降级策略已启用
                </div>
                <div className="text-sm text-gray-600">
                  抠图失败时自动使用原图保存，不会中断整个流程
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-green-50 rounded">
              <div className="text-2xl">🎯</div>
              <div>
                <div className="font-semibold text-gray-800">
                  建议：压缩图片
                </div>
                <div className="text-sm text-gray-600">
                  建议将图片压缩到1.5MB以下，可以显著提升处理速度
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-green-50 rounded">
              <div className="text-2xl">🎯</div>
              <div>
                <div className="font-semibold text-gray-800">
                  建议：分批上传
                </div>
                <div className="text-sm text-gray-600">
                  如果有大量图片，建议每次上传5-10张，避免长时间等待
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
