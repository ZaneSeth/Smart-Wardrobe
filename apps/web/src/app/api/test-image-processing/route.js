import { removeBackgroundWithRembg } from "../clothing/segment/processors/backgroundRemoval.js";

/**
 * 🧪 图片处理测试API - 专注于尺寸追踪
 * 提供单步测试功能，详细追踪每个步骤的尺寸变化
 */

export async function POST(request) {
  try {
    const { image_base64, test_type, options = {} } = await request.json();

    console.log(`🧪 测试请求: ${test_type}`);

    if (!image_base64) {
      return Response.json(
        {
          success: false,
          error: "缺少图片数据",
        },
        { status: 400 },
      );
    }

    // 分析原始图片
    const originalInfo = await analyzeImageDimensions(image_base64);
    console.log("📏 原始图片分析:", originalInfo);

    let result = {
      success: true,
      test_type,
      original: originalInfo,
      timestamp: new Date().toISOString(),
    };

    switch (test_type) {
      case "compression":
        result.compression = await testCompression(image_base64, options);
        break;

      case "background_removal":
        result.background_removal = await testBackgroundRemoval(
          image_base64,
          options,
        );
        break;

      case "background_addition":
        result.background_addition = await testBackgroundAddition(
          image_base64,
          options,
        );
        break;

      case "full_pipeline":
        result.full_pipeline = await testFullPipeline(image_base64, options);
        break;

      default:
        return Response.json(
          {
            success: false,
            error: "未知的测试类型",
          },
          { status: 400 },
        );
    }

    // 计算尺寸一致性评分
    result.consistency_score = calculateConsistencyScore(result);

    return Response.json(result);
  } catch (error) {
    console.error("❌ 测试API错误:", error);
    return Response.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 },
    );
  }
}

/**
 * 📏 分析图片尺寸信息
 */
async function analyzeImageDimensions(base64Image) {
  const startTime = Date.now();

  try {
    // 获取图片数据
    let imageData = base64Image;
    if (imageData.startsWith("data:image/")) {
      imageData = imageData.split(",")[1];
    }

    const imageBuffer = Buffer.from(imageData, "base64");

    // 尝试使用sharp获取精确尺寸
    try {
      const sharp = await import("sharp");
      const metadata = await sharp.default(imageBuffer).metadata();

      return {
        width: metadata.width,
        height: metadata.height,
        aspectRatio: parseFloat((metadata.width / metadata.height).toFixed(3)),
        format: metadata.format?.toUpperCase() || "UNKNOWN",
        fileSize: Math.round(imageBuffer.length / 1024),
        fileSizeFormatted: formatFileSize(imageBuffer.length),
        method: "sharp_metadata",
        processingTime: Date.now() - startTime,
      };
    } catch (sharpError) {
      console.warn("⚠️ Sharp分析失败，使用估算方法");

      // 降级到估算方法
      const estimatedDimensions = estimateImageDimensions(imageData);

      return {
        ...estimatedDimensions,
        format: guessImageFormat(base64Image),
        fileSize: Math.round(imageBuffer.length / 1024),
        fileSizeFormatted: formatFileSize(imageBuffer.length),
        method: "estimated",
        processingTime: Date.now() - startTime,
      };
    }
  } catch (error) {
    console.error("❌ 图片分析失败:", error);

    return {
      width: 0,
      height: 0,
      aspectRatio: 0,
      format: "UNKNOWN",
      fileSize: 0,
      fileSizeFormatted: "0 KB",
      method: "failed",
      error: error.message,
      processingTime: Date.now() - startTime,
    };
  }
}

/**
 * 🗜️ 测试图片压缩
 */
async function testCompression(base64Image, options) {
  const startTime = Date.now();

  try {
    const compressionConfig = {
      enabled: true,
      maxSizeKB: options.maxSizeKB || 512,
      preserveQuality: options.preserveQuality || false,
      reason: "size-tracking-test",
    };

    // 调用上传API进行压缩测试
    const response = await fetch(`${process.env.APP_URL}/api/upload`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        base64: base64Image,
        type: "image/png",
        name: `compression-test-${Date.now()}.png`,
        compressionConfig,
      }),
    });

    if (!response.ok) {
      throw new Error(`压缩测试失败: ${response.status}`);
    }

    const uploadResult = await response.json();

    if (uploadResult.success) {
      // 下载压缩后的图片并分析尺寸
      const compressedImageResponse = await fetch(uploadResult.url);
      const compressedBuffer = await compressedImageResponse.arrayBuffer();
      const compressedBase64 = Buffer.from(compressedBuffer).toString("base64");

      const compressedInfo = await analyzeImageDimensions(compressedBase64);

      return {
        ...compressedInfo,
        compressed_image_url: uploadResult.url,
        compression_ratio: uploadResult.compression_ratio || "unknown",
        quality_setting: compressionConfig.preserveQuality
          ? "high"
          : "standard",
        target_size: compressionConfig.maxSizeKB,
        processing_time: (Date.now() - startTime) / 1000,
        success: true,
      };
    } else {
      throw new Error(uploadResult.error || "压缩失败");
    }
  } catch (error) {
    console.error("❌ 压缩测试失败:", error);

    return {
      success: false,
      error: error.message,
      processing_time: (Date.now() - startTime) / 1000,
    };
  }
}

/**
 * ✂️ 测试背景移除
 */
async function testBackgroundRemoval(base64Image, options) {
  const startTime = Date.now();

  try {
    const originalInfo = await analyzeImageDimensions(base64Image);

    const removalOptions = {
      size: options.size || "auto",
      clothing_info: options.clothing_info || {},
      ...options,
    };

    const result = await removeBackgroundWithRembg(
      base64Image,
      { width: originalInfo.width, height: originalInfo.height },
      removalOptions,
    );

    if (result.success) {
      // 分析处理后的图片尺寸
      const processedInfo = await analyzeImageDimensions(
        result.segmented_image,
      );
      const maskInfo = await analyzeImageDimensions(result.mask_image);

      return {
        processed: processedInfo,
        mask: maskInfo,
        processing_method: result.method,
        confidence: result.confidence,
        analysis: result.analysis,
        processing_time: (Date.now() - startTime) / 1000,
        success: true,
        segmented_image_url: result.segmented_image,
        mask_image_url: result.mask_image,
      };
    } else {
      throw new Error(result.message || "背景移除失败");
    }
  } catch (error) {
    console.error("❌ 背景移除测试失败:", error);

    return {
      success: false,
      error: error.message,
      processing_time: (Date.now() - startTime) / 1000,
    };
  }
}

/**
 * 🎨 测试背景添加
 */
async function testBackgroundAddition(base64Image, options) {
  const startTime = Date.now();

  try {
    const backgroundColor = options.backgroundColor || "#F3F4F6";

    // 调用背景添加API
    const response = await fetch(`${process.env.APP_URL}/api/add-background`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        transparent_image: base64Image.replace(
          /^data:image\/[^;]+;base64,/,
          "",
        ),
        background_color: backgroundColor,
      }),
    });

    if (!response.ok) {
      throw new Error(`背景添加失败: ${response.status}`);
    }

    const addResult = await response.json();

    if (addResult.success) {
      const resultImage = `data:image/png;base64,${addResult.image_with_background}`;
      const resultInfo = await analyzeImageDimensions(resultImage);

      return {
        ...resultInfo,
        background_color: backgroundColor,
        result_image_url: resultImage,
        processing_method: addResult.processing_method || "api",
        processing_time: (Date.now() - startTime) / 1000,
        success: true,
      };
    } else {
      throw new Error(addResult.error || "背景添加处理失败");
    }
  } catch (error) {
    console.error("❌ 背景添加测试失败:", error);

    return {
      success: false,
      error: error.message,
      processing_time: (Date.now() - startTime) / 1000,
    };
  }
}

/**
 * 🔄 测试完整流水线
 */
async function testFullPipeline(base64Image, options) {
  const startTime = Date.now();
  const pipeline = [];

  try {
    // 步骤1: 压缩测试
    console.log("🗜️ 步骤1: 图片压缩");
    const compressionResult = await testCompression(base64Image, {
      maxSizeKB: options.maxSizeKB || 512,
      preserveQuality: options.preserveQuality || false,
    });
    pipeline.push({ step: "compression", ...compressionResult });

    // 获取压缩后的图片用于下一步
    let currentImage = base64Image;
    if (compressionResult.success && compressionResult.compressed_image_url) {
      try {
        const compressedResponse = await fetch(
          compressionResult.compressed_image_url,
        );
        const compressedBuffer = await compressedResponse.arrayBuffer();
        currentImage = `data:image/png;base64,${Buffer.from(compressedBuffer).toString("base64")}`;
      } catch (fetchError) {
        console.warn("⚠️ 无法获取压缩图片，使用原图继续");
      }
    }

    // 步骤2: 背景移除测试
    console.log("✂️ 步骤2: 背景移除");
    const removalResult = await testBackgroundRemoval(currentImage, options);
    pipeline.push({ step: "background_removal", ...removalResult });

    // 获取抠图结果用于下一步
    let maskImage = currentImage;
    if (removalResult.success && removalResult.mask_image_url) {
      maskImage = removalResult.mask_image_url;
    }

    // 步骤3: 背景添加测试
    console.log("🎨 步骤3: 背景添加");
    const additionResult = await testBackgroundAddition(maskImage, {
      backgroundColor: options.backgroundColor || "#F3F4F6",
    });
    pipeline.push({ step: "background_addition", ...additionResult });

    const totalTime = (Date.now() - startTime) / 1000;

    return {
      pipeline,
      total_processing_time: totalTime,
      success: true,
      final_image_url: additionResult.success
        ? additionResult.result_image_url
        : null,
      summary: generatePipelineSummary(pipeline),
    };
  } catch (error) {
    console.error("❌ 完整流水线测试失败:", error);

    return {
      pipeline,
      success: false,
      error: error.message,
      total_processing_time: (Date.now() - startTime) / 1000,
    };
  }
}

/**
 * 📊 计算尺寸一致性评分
 */
function calculateConsistencyScore(result) {
  try {
    const original = result.original;
    if (!original || !original.width || !original.height) {
      return { score: 0, rating: "failed", issues: ["原始图片信息缺失"] };
    }

    const issues = [];
    let totalScore = 100;

    // 检查每个处理步骤的尺寸一致性
    if (result.compression && result.compression.success) {
      const aspectRatioChange =
        (Math.abs(result.compression.aspectRatio - original.aspectRatio) /
          original.aspectRatio) *
        100;
      if (aspectRatioChange > 15) {
        totalScore -= 30;
        issues.push(`压缩后宽高比变化过大: ${aspectRatioChange.toFixed(1)}%`);
      } else if (aspectRatioChange > 5) {
        totalScore -= 15;
        issues.push(`压缩后宽高比轻微变化: ${aspectRatioChange.toFixed(1)}%`);
      }
    }

    if (
      result.background_removal &&
      result.background_removal.success &&
      result.background_removal.processed
    ) {
      const processed = result.background_removal.processed;
      const aspectRatioChange =
        (Math.abs(processed.aspectRatio - original.aspectRatio) /
          original.aspectRatio) *
        100;
      if (aspectRatioChange > 15) {
        totalScore -= 30;
        issues.push(
          `背景移除后宽高比变化过大: ${aspectRatioChange.toFixed(1)}%`,
        );
      } else if (aspectRatioChange > 5) {
        totalScore -= 15;
        issues.push(
          `背景移除后宽高比轻微变化: ${aspectRatioChange.toFixed(1)}%`,
        );
      }
    }

    if (result.background_addition && result.background_addition.success) {
      const aspectRatioChange =
        (Math.abs(
          result.background_addition.aspectRatio - original.aspectRatio,
        ) /
          original.aspectRatio) *
        100;
      if (aspectRatioChange > 15) {
        totalScore -= 30;
        issues.push(
          `背景添加后宽高比变化过大: ${aspectRatioChange.toFixed(1)}%`,
        );
      } else if (aspectRatioChange > 5) {
        totalScore -= 15;
        issues.push(
          `背景添加后宽高比轻微变化: ${aspectRatioChange.toFixed(1)}%`,
        );
      }
    }

    // 完整流水线检查
    if (result.full_pipeline && result.full_pipeline.success) {
      const pipeline = result.full_pipeline.pipeline;
      let previousAspectRatio = original.aspectRatio;

      for (const step of pipeline) {
        if (step.success && step.aspectRatio && step.aspectRatio > 0) {
          const change =
            (Math.abs(step.aspectRatio - previousAspectRatio) /
              previousAspectRatio) *
            100;
          if (change > 10) {
            totalScore -= 10;
            issues.push(`${step.step}步骤宽高比不连续: ${change.toFixed(1)}%`);
          }
          previousAspectRatio = step.aspectRatio;
        }
      }
    }

    const finalScore = Math.max(0, totalScore);

    let rating = "excellent";
    if (finalScore < 60) rating = "poor";
    else if (finalScore < 80) rating = "fair";
    else if (finalScore < 95) rating = "good";

    return {
      score: finalScore,
      rating,
      issues: issues.length > 0 ? issues : ["无显著问题"],
      details: {
        original_aspect_ratio: original.aspectRatio,
        consistency_threshold: 5, // 5% 变化阈值
        max_acceptable_change: 15, // 15% 最大可接受变化
      },
    };
  } catch (error) {
    console.error("❌ 一致性评分计算失败:", error);
    return {
      score: 0,
      rating: "error",
      issues: [`计算错误: ${error.message}`],
    };
  }
}

/**
 * 📋 生成流水线摘要
 */
function generatePipelineSummary(pipeline) {
  const summary = {
    total_steps: pipeline.length,
    successful_steps: pipeline.filter((step) => step.success).length,
    failed_steps: pipeline.filter((step) => !step.success).length,
    total_time: pipeline.reduce(
      (sum, step) => sum + (step.processing_time || 0),
      0,
    ),
    dimension_changes: [],
  };

  let previousDimensions = null;

  for (const step of pipeline) {
    if (step.success && step.width && step.height) {
      const current = {
        step: step.step,
        width: step.width,
        height: step.height,
        aspectRatio: step.aspectRatio,
      };

      if (previousDimensions) {
        const widthChange = (
          ((current.width - previousDimensions.width) /
            previousDimensions.width) *
          100
        ).toFixed(1);
        const heightChange = (
          ((current.height - previousDimensions.height) /
            previousDimensions.height) *
          100
        ).toFixed(1);
        const aspectChange = (
          ((current.aspectRatio - previousDimensions.aspectRatio) /
            previousDimensions.aspectRatio) *
          100
        ).toFixed(1);

        current.changes = {
          width: `${widthChange}%`,
          height: `${heightChange}%`,
          aspectRatio: `${aspectChange}%`,
        };
      }

      summary.dimension_changes.push(current);
      previousDimensions = current;
    }
  }

  return summary;
}

// 辅助函数
function estimateImageDimensions(base64Data) {
  const dataLength = base64Data.length;
  let estimatedPixels = Math.sqrt(dataLength / 6);

  const minSize = 200;
  const maxSize = 2000;

  let width = Math.max(minSize, Math.min(maxSize, Math.round(estimatedPixels)));
  let height = width;

  if (dataLength < 10000) {
    width = height = 400;
  }

  return {
    width,
    height,
    aspectRatio: parseFloat((width / height).toFixed(3)),
  };
}

function guessImageFormat(base64Image) {
  if (base64Image.includes("data:image/jpeg")) return "JPEG";
  if (base64Image.includes("data:image/png")) return "PNG";
  if (base64Image.includes("data:image/webp")) return "WEBP";
  if (
    base64Image.startsWith("/9j/") ||
    base64Image.startsWith("data:image/jpeg")
  )
    return "JPEG";
  if (base64Image.startsWith("iVBORw0KGgo")) return "PNG";
  return "UNKNOWN";
}

function formatFileSize(bytes) {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}
