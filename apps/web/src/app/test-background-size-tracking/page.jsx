"use client";

import { useBackgroundSizeTracking } from "@/hooks/useBackgroundSizeTracking";
import { handleFileSelect } from "@/utils/backgroundSizeTracking/fileHandlers";
import { testBackgroundRemoval } from "@/utils/backgroundSizeTracking/testBackgroundRemoval";
import { testSvgBackground } from "@/utils/backgroundSizeTracking/testSvgBackground";
import { testApiBackground } from "@/utils/backgroundSizeTracking/testApiBackground";
import { preCompressImageWebAdvanced } from "@/utils/imageCompression"; // 🚀 新增导入
import { FileSelector } from "@/components/BackgroundSizeTracking/FileSelector";
import { ColorSelector } from "@/components/BackgroundSizeTracking/ColorSelector";
import { TestButtons } from "@/components/BackgroundSizeTracking/TestButtons";
import { ImagePreview } from "@/components/BackgroundSizeTracking/ImagePreview";
import { ResultComparison } from "@/components/BackgroundSizeTracking/ResultComparison";
import { TestLog } from "@/components/BackgroundSizeTracking/TestLog";
import { TestInfo } from "@/components/BackgroundSizeTracking/TestInfo";
import { HypothesisSection } from "@/components/BackgroundSizeTracking/HypothesisSection";
import { bgColors } from "@/components/BackgroundSizeTracking/constants";
import { useState } from "react"; // 🚀 新增导入

export default function TestBackgroundSizeTrackingPage() {
  const {
    selectedFile,
    setSelectedFile,
    previewUrl,
    setPreviewUrl,
    originalSize,
    setOriginalSize,
    testResults,
    setTestResults,
    loading,
    setLoading,
    backgroundModels,
    setBackgroundModels,
    selectedBgColor,
    setSelectedBgColor,
    fileInputRef,
    addTestResult,
    clearFile,
  } = useBackgroundSizeTracking();

  // 🚀 新增状态：预压缩相关
  const [preCompressionEnabled, setPreCompressionEnabled] = useState(true);
  const [compressionInfo, setCompressionInfo] = useState(null);
  const [compressionLoading, setCompressionLoading] = useState(false);

  // 🔧 修改文件选择处理：集成预压缩
  const onFileSelect = async (event) => {
    const file = event.target.files[0];
    if (!file) {
      clearFile();
      setCompressionInfo(null);
      return;
    }

    // 清空之前的结果
    setTestResults([]);
    setBackgroundModels({ svg: null, api: null });
    setCompressionInfo(null);

    // 显示原始文件信息
    const originalSizeMB = (file.size / 1024 / 1024).toFixed(2);
    addTestResult(
      "📁 原始文件选择",
      `文件: ${file.name}, 大小: ${originalSizeMB}MB`,
      "info",
    );

    let processedFile = file;

    // 🚀 如果启用预压缩且文件较大，执行三层防护预压缩
    if (preCompressionEnabled && file.size > 0.5 * 1024 * 1024) {
      // >500KB 触发预压缩
      setCompressionLoading(true);

      try {
        addTestResult(
          "🎯 开始三层防护预压缩",
          "使用Web端移动端同等策略，目标800KB",
          "info",
        );

        const compressionResult = await preCompressImageWebAdvanced(file, {
          targetSizeMB: 0.8, // 800KB，和移动端一致
          minQuality: 0.2,
          maxAttempts: 10, // 更多尝试次数
        });

        processedFile = compressionResult.file;
        setCompressionInfo(compressionResult.compressionInfo);

        if (compressionResult.skipped) {
          addTestResult(
            "✅ 跳过预压缩",
            `文件大小已符合要求（${originalSizeMB}MB）`,
            "success",
          );
        } else {
          const ratio = compressionResult.compressionInfo.compressionRatio;
          const finalSize = compressionResult.compressionInfo.finalSizeMB;
          const estimated =
            compressionResult.compressionInfo.estimatedBase64Size;

          addTestResult(
            "🎉 预压缩完成",
            `${originalSizeMB}MB → ${finalSize}MB (压缩率${ratio}%)\n预计base64: ${estimated}`,
            "success",
          );
        }
      } catch (compressionError) {
        console.error("预压缩失败:", compressionError);
        addTestResult(
          "❌ 预压缩失败",
          `错误: ${compressionError.message}\n继续使用原始文件`,
          "error",
        );
        // 继续使用原始文件
      } finally {
        setCompressionLoading(false);
      }
    }

    // 使用（预）压缩后的文件继续原有流程
    handleFileSelect(
      { target: { files: [processedFile] } },
      setSelectedFile,
      setTestResults,
      setBackgroundModels,
      setPreviewUrl,
      setOriginalSize,
      addTestResult,
    );
  };

  const onTestBackgroundRemoval = () => {
    testBackgroundRemoval(
      selectedFile,
      originalSize,
      addTestResult,
      setLoading,
    );
  };

  const onTestSvgBackground = () => {
    testSvgBackground(
      selectedBgColor,
      originalSize,
      addTestResult,
      setLoading,
      setBackgroundModels,
    );
  };

  const onTestApiBackground = () => {
    testApiBackground(
      selectedBgColor,
      originalSize,
      addTestResult,
      setLoading,
      setBackgroundModels,
    );
  };

  const runFullTest = async () => {
    if (!selectedFile) return;

    setTestResults([]);
    setBackgroundModels({ svg: null, api: null });

    addTestResult(
      "🚀 开始完整尺寸测试",
      "依次测试 Replicate抠图→SVG→API",
      "info",
    );

    await testBackgroundRemoval(
      selectedFile,
      originalSize,
      addTestResult,
      setLoading,
    );
    await new Promise((resolve) => setTimeout(resolve, 2000));

    await testSvgBackground(
      selectedBgColor,
      originalSize,
      addTestResult,
      setLoading,
      setBackgroundModels,
    );
    await new Promise((resolve) => setTimeout(resolve, 1000));

    await testApiBackground(
      selectedBgColor,
      originalSize,
      addTestResult,
      setLoading,
      setBackgroundModels,
    );

    addTestResult("🏁 完整测试结束", "请查看各步骤的尺寸对比结果", "success");
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              🔍 背景添加尺寸追踪测试（移动端环境模拟）
            </h1>
            <p className="text-gray-600 mb-4">
              验证加背景过程中图片尺寸变化的根本原因，
              <strong>现已集成移动端三层防护预压缩策略</strong>
              ，让Web测试环境完全复制移动端的图片处理流程，专注于SVG和API方案的尺寸保持情况。
            </p>

            <div className="bg-blue-50 p-3 rounded-lg border border-blue-200 mb-4">
              <h4 className="text-sm font-semibold text-blue-800 mb-1">
                🚀 新功能：移动端环境模拟
              </h4>
              <p className="text-xs text-blue-700">
                • <strong>三层防护预压缩：</strong>
                完全复制移动端的压缩策略，目标800KB
                <br />• <strong>智能触发：</strong>文件大于500KB自动启动预压缩
                <br />• <strong>真实环境：</strong>
                测试结果现在更接近移动端实际使用情况
                <br />• <strong>详细追踪：</strong>
                显示每步压缩过程和base64编码后的预计大小
              </p>
            </div>

            <HypothesisSection />
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* 左侧：控制面板 */}
            <div className="lg:col-span-1 space-y-6">
              {/* 🚀 预压缩控制面板 */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-200">
                <h3 className="text-lg font-semibold text-blue-800 mb-3 flex items-center">
                  🚀 三层防护预压缩
                  <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                    复制移动端
                  </span>
                </h3>

                {/* 预压缩开关 */}
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-gray-700">
                    启用预压缩（&gt;500KB触发）
                  </label>
                  <button
                    onClick={() =>
                      setPreCompressionEnabled(!preCompressionEnabled)
                    }
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      preCompressionEnabled ? "bg-blue-600" : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                        preCompressionEnabled
                          ? "translate-x-6"
                          : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                {/* 压缩设置信息 */}
                <div className="text-xs space-y-1 text-blue-700">
                  <p>• 目标大小: 800KB (和移动端一致)</p>
                  <p>• 最低质量: 0.2</p>
                  <p>• 最大尝试: 10次</p>
                  <p>• 三层策略: 质量→尺寸→极限</p>
                </div>

                {/* 压缩状态指示 */}
                {compressionLoading && (
                  <div className="mt-3 p-2 bg-yellow-100 rounded border border-yellow-200">
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-600"></div>
                      <span className="text-sm text-yellow-800">
                        预压缩中...
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* 🗜️ 压缩信息显示 */}
              {compressionInfo && (
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <h4 className="font-semibold text-green-800 mb-3 flex items-center">
                    🗜️ 压缩详情
                    {compressionInfo.reachedLimit && (
                      <span className="ml-2 text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full">
                        达到极限
                      </span>
                    )}
                  </h4>

                  <div className="text-sm space-y-1 text-green-700">
                    <div className="grid grid-cols-2 gap-2">
                      <p>
                        <strong>原始:</strong>{" "}
                        {(compressionInfo.originalSize / 1024 / 1024).toFixed(
                          2,
                        )}
                        MB
                      </p>
                      <p>
                        <strong>压缩后:</strong> {compressionInfo.finalSizeMB}MB
                      </p>
                      <p>
                        <strong>压缩率:</strong>{" "}
                        {compressionInfo.compressionRatio}%
                      </p>
                      <p>
                        <strong>最终质量:</strong>{" "}
                        {compressionInfo.finalQuality}
                      </p>
                      <p>
                        <strong>最终宽度:</strong> {compressionInfo.finalWidth}
                        px
                      </p>
                      <p>
                        <strong>尝试次数:</strong> {compressionInfo.attempts}次
                      </p>
                    </div>

                    <div className="mt-2 pt-2 border-t border-green-200">
                      <p className="font-medium">
                        📤 预计base64大小: {compressionInfo.estimatedBase64Size}
                      </p>
                      <p className="text-xs text-green-600 mt-1">
                        ⚠️ base64编码会增加约33%大小
                      </p>
                    </div>

                    {/* 压缩步骤详情 */}
                    {compressionInfo.compressionSteps &&
                      compressionInfo.compressionSteps.length > 0 && (
                        <details className="mt-2">
                          <summary className="cursor-pointer text-xs font-medium text-green-600 hover:text-green-800">
                            查看压缩步骤 (
                            {compressionInfo.compressionSteps.length}步)
                          </summary>
                          <div className="mt-2 max-h-32 overflow-y-auto">
                            {compressionInfo.compressionSteps.map(
                              (step, index) => (
                                <div
                                  key={index}
                                  className="text-xs py-1 border-b border-green-100"
                                >
                                  <span
                                    className={
                                      step.success
                                        ? "text-green-600"
                                        : "text-orange-600"
                                    }
                                  >
                                    步骤{step.attempt}: {step.width}px, 质量
                                    {step.quality.toFixed(2)},{" "}
                                    {step.sizeMB.toFixed(2)}MB{" "}
                                    {step.success ? "✅" : "❌"}
                                  </span>
                                </div>
                              ),
                            )}
                          </div>
                        </details>
                      )}
                  </div>
                </div>
              )}

              <FileSelector
                fileInputRef={fileInputRef}
                onFileSelect={onFileSelect}
                originalSize={originalSize}
                onClear={() => {
                  clearFile();
                  setCompressionInfo(null);
                }}
              />

              <ColorSelector
                bgColors={bgColors}
                selectedBgColor={selectedBgColor}
                onColorSelect={setSelectedBgColor}
              />

              <TestButtons
                selectedFile={selectedFile}
                loading={loading || compressionLoading}
                onRunFullTest={runFullTest}
                onTestBackgroundRemoval={onTestBackgroundRemoval}
                onTestSvgBackground={onTestSvgBackground}
                onTestApiBackground={onTestApiBackground}
                canvasRemoved={true}
              />
            </div>

            {/* 中间：原图预览 */}
            <div className="lg:col-span-1">
              <ImagePreview
                previewUrl={previewUrl}
                originalSize={originalSize}
              />
              <ResultComparison backgroundModels={backgroundModels} />
            </div>

            {/* 右侧：测试日志 */}
            <div className="lg:col-span-1">
              <TestLog
                testResults={testResults}
                onClear={() => setTestResults([])}
              />
            </div>
          </div>

          <TestInfo canvasRemoved={true} />
        </div>
      </div>
    </div>
  );
}
