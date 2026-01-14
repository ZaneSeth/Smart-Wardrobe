import {
  getImageDimensions,
  simulateMobileCompression,
  preCompressImageWeb,
} from "./imageCompression";

export const handleFileSelect = async (
  event,
  setSelectedFile,
  setError,
  clearTracker,
  setPreviewUrl,
  addSizeStep,
) => {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    setError("请选择图片文件");
    return;
  }

  setSelectedFile(file);
  setError(null);
  clearTracker();

  const url = URL.createObjectURL(file);
  setPreviewUrl(url);

  const dimensions = await getImageDimensions(file);

  addSizeStep(
    "📁 原图上传",
    url,
    dimensions.width,
    dimensions.height,
    file.size,
    `原始文件: ${file.name}, 类型: ${file.type}`,
  );

  console.log("📁 原图文件信息:", {
    name: file.name,
    size: `${Math.round(file.size / 1024)}KB`,
    type: file.type,
    dimensions: `${dimensions.width}x${dimensions.height}`,
  });
};

export const runFullDiagnosis = async (
  selectedFile,
  previewUrl,
  compressionSettings,
  setLoading,
  setError,
  setCurrentStep,
  addSizeStep,
) => {
  if (!selectedFile) {
    setError("请先选择图片文件");
    return;
  }

  setLoading(true);
  setError(null);
  setCurrentStep(1);

  try {
    console.log("🔍 开始完整图片尺寸诊断流程...");

    console.log("🎯 步骤0: 预压缩检查...");
    let processedFile = selectedFile;
    const originalSizeMB = selectedFile.size / 1024 / 1024;

    console.log(`📋 原图大小: ${originalSizeMB.toFixed(2)}MB`);

    if (originalSizeMB > 1.5) {
      console.log(
        `⚠️ 图片过大 (${originalSizeMB.toFixed(2)}MB)，开始预压缩到1.5MB以内...`,
      );

      try {
        const preCompressedResult = await preCompressImageWeb(selectedFile, {
          targetSizeMB: 1.5,
          maxWidth: 2048,
          initialQuality: 0.8,
        });

        const preCompressedUrl = URL.createObjectURL(preCompressedResult.file);
        const preCompressedDimensions = await getImageDimensions(
          preCompressedResult.file,
        );

        addSizeStep(
          "🎯 预压缩处理",
          preCompressedUrl,
          preCompressedDimensions.width,
          preCompressedDimensions.height,
          preCompressedResult.file.size,
          `预压缩: ${originalSizeMB.toFixed(2)}MB → ${(preCompressedResult.file.size / 1024 / 1024).toFixed(2)}MB | 压缩尝试: ${preCompressedResult.compressionInfo.attempts}次 | 最终质量: ${preCompressedResult.compressionInfo.finalQuality.toFixed(2)} | ${preCompressedResult.compressionInfo.isWithinTarget ? "✅ 达标(<1.5MB)" : "⚠️ 超标"}`,
        );

        processedFile = preCompressedResult.file;
        console.log(
          `✅ 预压缩完成: ${originalSizeMB.toFixed(2)}MB → ${(preCompressedResult.file.size / 1024 / 1024).toFixed(2)}MB`,
        );
      } catch (preCompressError) {
        console.error("❌ 预压缩失败:", preCompressError);
        addSizeStep(
          "❌ 预压缩失败",
          "",
          0,
          0,
          0,
          `预压缩失败: ${preCompressError.message}，继续使用原图`,
        );
      }
    } else {
      console.log(
        `✅ 图片大小合适 (${originalSizeMB.toFixed(2)}MB)，跳过预压缩`,
      );

      addSizeStep(
        "✅ 预压缩检查",
        previewUrl,
        0,
        0,
        selectedFile.size,
        `图片大小合适 (${originalSizeMB.toFixed(2)}MB)，跳过预压缩直接进入主流程`,
      );
    }

    console.log("📱 步骤1: 模拟移动端压缩...");
    const compressedResult = await simulateMobileCompression(
      processedFile,
      compressionSettings,
    );

    const compressedUrl = URL.createObjectURL(compressedResult.file);
    addSizeStep(
      "📱 移动端压缩",
      compressedUrl,
      compressedResult.width,
      compressedResult.height,
      compressedResult.size,
      `🎯 目标宽度: ${compressedResult.targetWidth}px | 质量范围: ${compressedResult.compressionInfo.qualityRange} | 压缩率: ${compressedResult.compressionInfo.compressionRatio}% | 最终大小: ${compressedResult.compressionInfo.finalSizeMB}MB | 压缩尝试: ${compressedResult.compressionInfo.compressionAttempts}次 | ${compressedResult.compressionInfo.isWithinTarget ? "✅ 达标(<1.5MB)" : "⚠️ 超标"}`,
    );

    setCurrentStep(2);

    console.log("📤 步骤2: 上传压缩后的图片...");
    const formData = new FormData();
    formData.append("file", compressedResult.file);
    formData.append(
      "options",
      JSON.stringify({
        folder: "test-size-diagnosis",
        bucket: "clothing-images",
      }),
    );

    const uploadResponse = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    const uploadData = await uploadResponse.json();

    if (!uploadResponse.ok) {
      throw new Error(uploadData.details || uploadData.error || "上传失败");
    }

    addSizeStep(
      "📤 服务器上传",
      uploadData.url,
      compressedResult.width,
      compressedResult.height,
      compressedResult.size,
      `上传URL: ${uploadData.url}`,
    );

    setCurrentStep(3);

    console.log("🚀 步骤3: 使用简化的 Replicate 抠图处理...");

    const replicateResponse = await fetch(
      "/api/test-background-removal-simple",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image_url: uploadData.url,
          model: "u2netcloth",
          alpha_matting: false,
          test_mode: true,
        }),
      },
    );

    const replicateData = await replicateResponse.json();
    console.log("🚀 简化Replicate API响应:", replicateData);

    if (!replicateResponse.ok || !replicateData.success) {
      console.error("❌ 简化Replicate处理失败:", replicateData);
      throw new Error(
        replicateData.details || replicateData.error || "Replicate 处理失败",
      );
    }

    if (replicateData.processed_url) {
      const processedDimensions = await getImageDimensions(
        replicateData.processed_url,
      );

      addSizeStep(
        "🚀 Replicate 抠图",
        replicateData.processed_url,
        processedDimensions.width,
        processedDimensions.height,
        0,
        `处理成功! 模型: ${replicateData.model_used}, URL: ${replicateData.processed_url.substring(0, 60)}...`,
      );

      console.log("✅ 简化Replicate处理成功:", {
        originalSize: `${compressedResult.width}x${compressedResult.height}`,
        processedSize: `${processedDimensions.width}x${processedDimensions.height}`,
        maintained:
          processedDimensions.width === compressedResult.width &&
          processedDimensions.height === compressedResult.height,
      });
    } else {
      throw new Error("Replicate API 未返回处理后的图片URL");
    }

    setCurrentStep(4);

    console.log("✅ 完整诊断流程完成!");
  } catch (err) {
    console.error("❌ 诊断流程失败:", err);

    if (err.message?.includes("REPLICATE_API_TOKEN")) {
      setError(
        `❌ Replicate API 配置问题: 请确保在环境变量中设置了 REPLICATE_API_TOKEN\n\n详细错误: ${err.message}`,
      );
    } else if (err.message?.includes("clothing_item_id")) {
      setError(
        `❌ API参数错误: ${err.message}\n\n这可能是API路径或参数配置问题`,
      );
    } else if (err.message?.includes("Failed to fetch")) {
      setError(
        `❌ 网络连接失败: ${err.message}\n\n请检查网络连接和API服务状态`,
      );
    } else {
      setError(
        `❌ 诊断失败: ${err.message || err.toString()}\n\n请查看浏览器控制台获取更多详细信息`,
      );
    }
  } finally {
    setLoading(false);
    setCurrentStep(0);
  }
};
