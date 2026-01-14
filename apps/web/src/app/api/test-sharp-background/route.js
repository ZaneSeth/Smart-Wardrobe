/**
 * 🧪 Sharp背景合成测试API
 * 专门测试Sharp在服务端进行背景合成的性能和效果
 */

export async function POST(request) {
  const startTime = Date.now();

  try {
    const {
      transparent_image,
      background_color = "#F8F9FA",
      options = {},
    } = await request.json();

    console.log("🎨 Sharp背景合成测试开始");
    console.log("📊 背景色:", background_color);
    console.log("⚙️ 选项:", options);

    if (!transparent_image) {
      return Response.json(
        {
          success: false,
          error: "缺少透明图片数据",
        },
        { status: 400 },
      );
    }

    // 测试结果容器
    const testResult = {
      success: false,
      method: "sharp",
      background_color,
      options,
      steps: [],
      performance: {
        total_time: 0,
        sharp_processing_time: 0,
        image_analysis_time: 0,
        base64_conversion_time: 0,
      },
      analysis: {
        original_size: 0,
        processed_size: 0,
        compression_ratio: 0,
        format_info: {},
      },
    };

    // 添加测试步骤日志
    const addStep = (name, status, details = {}, duration = 0) => {
      const timestamp = Date.now();
      testResult.steps.push({
        step: name,
        status,
        details,
        duration,
        timestamp: new Date(timestamp).toISOString(),
      });
      console.log(
        `${status === "success" ? "✅" : status === "error" ? "❌" : "ℹ️"} ${name}:`,
        details,
      );
    };

    // Step 1: 解析输入图片
    addStep("解析输入图片", "info", { message: "开始分析透明图片" });

    let imageBuffer;
    const imageAnalysisStart = Date.now();

    try {
      // 处理base64数据
      let base64Data = transparent_image;
      if (base64Data.startsWith("data:image/")) {
        const base64Parts = base64Data.split(",");
        if (base64Parts.length > 1) {
          base64Data = base64Parts[1];
        }
      }

      imageBuffer = Buffer.from(base64Data, "base64");
      testResult.analysis.original_size = imageBuffer.length;

      addStep(
        "Base64解码",
        "success",
        {
          size: `${(imageBuffer.length / 1024).toFixed(1)} KB`,
          buffer_length: imageBuffer.length,
        },
        Date.now() - imageAnalysisStart,
      );
    } catch (error) {
      addStep("Base64解码", "error", { error: error.message });
      throw new Error(`Base64解码失败: ${error.message}`);
    }

    testResult.performance.image_analysis_time =
      Date.now() - imageAnalysisStart;

    // Step 2: Sharp环境检查
    addStep("Sharp环境检查", "info", { message: "检查Sharp库可用性" });

    let sharp;
    try {
      sharp = await import("sharp");
      addStep("Sharp库加载", "success", {
        version: "latest",
        platform: process.platform,
      });
    } catch (error) {
      addStep("Sharp库加载", "error", { error: error.message });
      throw new Error(`Sharp库不可用: ${error.message}`);
    }

    // Step 3: 图片元数据分析
    addStep("图片元数据分析", "info", { message: "获取原始图片信息" });

    let metadata;
    try {
      metadata = await sharp.default(imageBuffer).metadata();

      const formatInfo = {
        format: metadata.format,
        width: metadata.width,
        height: metadata.height,
        channels: metadata.channels,
        hasAlpha: metadata.channels === 4,
        space: metadata.space,
        density: metadata.density,
      };

      testResult.analysis.format_info = formatInfo;

      addStep("元数据获取", "success", formatInfo);

      // 验证透明通道
      if (!formatInfo.hasAlpha) {
        addStep("透明通道检查", "warning", {
          message: "图片可能没有透明通道",
          channels: metadata.channels,
        });
      } else {
        addStep("透明通道检查", "success", {
          message: "检测到透明通道",
        });
      }
    } catch (error) {
      addStep("元数据分析", "error", { error: error.message });
      throw new Error(`元数据分析失败: ${error.message}`);
    }

    // Step 4: 背景色处理
    addStep("背景色处理", "info", { background_color });

    let backgroundColor = background_color;
    let rgbColor;

    try {
      // 处理不同格式的颜色值
      if (backgroundColor.startsWith("#")) {
        // 十六进制颜色
        const hex = backgroundColor.slice(1);
        if (hex.length === 6) {
          rgbColor = {
            r: parseInt(hex.slice(0, 2), 16),
            g: parseInt(hex.slice(2, 4), 16),
            b: parseInt(hex.slice(4, 6), 16),
          };
        } else {
          throw new Error("无效的十六进制颜色格式");
        }
      } else if (backgroundColor.startsWith("rgb")) {
        // rgb/rgba格式（简单解析）
        const matches = backgroundColor.match(/\d+/g);
        if (matches && matches.length >= 3) {
          rgbColor = {
            r: parseInt(matches[0]),
            g: parseInt(matches[1]),
            b: parseInt(matches[2]),
          };
        } else {
          throw new Error("无效的RGB颜色格式");
        }
      } else {
        // 默认颜色
        backgroundColor = "#F8F9FA";
        rgbColor = { r: 248, g: 249, b: 250 };
      }

      addStep("颜色解析", "success", {
        original: background_color,
        processed: backgroundColor,
        rgb: rgbColor,
      });
    } catch (error) {
      addStep("颜色解析", "error", { error: error.message });
      // 使用默认颜色
      backgroundColor = "#F8F9FA";
      rgbColor = { r: 248, g: 249, b: 250 };
      addStep("颜色降级", "warning", {
        message: "使用默认背景色",
        fallback: backgroundColor,
        rgb: rgbColor,
      });
    }

    // Step 5: Sharp背景合成
    addStep("Sharp背景合成", "info", { message: "开始图片合成处理" });

    const sharpProcessingStart = Date.now();
    let processedBuffer;

    try {
      // 配置合成选项
      const compositeOptions = {
        quality: options.quality || 90,
        format: options.format || "webp",
        progressive: options.progressive !== false,
        effort: options.effort || 4,
      };

      addStep("合成配置", "success", compositeOptions);

      // 执行背景合成
      const sharpInstance = sharp.default(imageBuffer);

      // 根据输出格式选择处理方式
      if (compositeOptions.format === "webp") {
        processedBuffer = await sharpInstance
          .flatten({ background: rgbColor })
          .webp({
            quality: compositeOptions.quality,
            effort: compositeOptions.effort,
          })
          .toBuffer();
      } else if (compositeOptions.format === "jpeg") {
        processedBuffer = await sharpInstance
          .flatten({ background: rgbColor })
          .jpeg({
            quality: compositeOptions.quality,
            progressive: compositeOptions.progressive,
          })
          .toBuffer();
      } else if (compositeOptions.format === "png") {
        processedBuffer = await sharpInstance
          .flatten({ background: rgbColor })
          .png({
            quality: compositeOptions.quality,
          })
          .toBuffer();
      } else {
        // 默认使用WebP
        processedBuffer = await sharpInstance
          .flatten({ background: rgbColor })
          .webp({ quality: compositeOptions.quality })
          .toBuffer();
        compositeOptions.format = "webp";
      }

      testResult.performance.sharp_processing_time =
        Date.now() - sharpProcessingStart;

      addStep("Sharp合成", "success", {
        processing_time: testResult.performance.sharp_processing_time,
        output_format: compositeOptions.format,
        output_size: `${(processedBuffer.length / 1024).toFixed(1)} KB`,
      });
    } catch (error) {
      addStep("Sharp合成", "error", { error: error.message });
      throw new Error(`Sharp合成失败: ${error.message}`);
    }

    // Step 6: 结果分析
    addStep("结果分析", "info", { message: "分析处理结果" });

    const base64ConversionStart = Date.now();

    try {
      testResult.analysis.processed_size = processedBuffer.length;
      testResult.analysis.compression_ratio =
        testResult.analysis.original_size > 0
          ? (
              testResult.analysis.processed_size /
              testResult.analysis.original_size
            ).toFixed(3)
          : "unknown";

      const sizeDiff =
        testResult.analysis.original_size - testResult.analysis.processed_size;
      const sizeReduction =
        testResult.analysis.original_size > 0
          ? ((sizeDiff / testResult.analysis.original_size) * 100).toFixed(1)
          : "0";

      addStep("尺寸分析", "success", {
        original_size: `${(testResult.analysis.original_size / 1024).toFixed(1)} KB`,
        processed_size: `${(testResult.analysis.processed_size / 1024).toFixed(1)} KB`,
        size_reduction: `${sizeReduction}%`,
        compression_ratio: testResult.analysis.compression_ratio,
      });
    } catch (error) {
      addStep("结果分析", "error", { error: error.message });
    }

    // Step 7: Base64编码
    addStep("Base64编码", "info", { message: "转换为base64输出" });

    let resultBase64;
    try {
      resultBase64 = processedBuffer.toString("base64");
      const mimeType =
        options.format === "jpeg"
          ? "image/jpeg"
          : options.format === "png"
            ? "image/png"
            : "image/webp";
      resultBase64 = `data:${mimeType};base64,${resultBase64}`;

      testResult.performance.base64_conversion_time =
        Date.now() - base64ConversionStart;

      addStep("Base64编码", "success", {
        encoding_time: testResult.performance.base64_conversion_time,
        mime_type: mimeType,
        result_length: resultBase64.length,
      });
    } catch (error) {
      addStep("Base64编码", "error", { error: error.message });
      throw new Error(`Base64编码失败: ${error.message}`);
    }

    // Step 8: 最终验证
    addStep("最终验证", "info", { message: "验证处理结果" });

    try {
      // 验证结果图片
      const verifyBuffer = Buffer.from(
        resultBase64.replace(/^data:image\/[^;]+;base64,/, ""),
        "base64",
      );

      const verifyMetadata = await sharp.default(verifyBuffer).metadata();

      const dimensionsMatch =
        verifyMetadata.width === metadata.width &&
        verifyMetadata.height === metadata.height;

      addStep("尺寸验证", dimensionsMatch ? "success" : "warning", {
        original: `${metadata.width}x${metadata.height}`,
        result: `${verifyMetadata.width}x${verifyMetadata.height}`,
        dimensions_match: dimensionsMatch,
      });

      // 验证无透明通道
      const hasTransparency = verifyMetadata.channels === 4;
      addStep("透明度移除验证", hasTransparency ? "warning" : "success", {
        result_channels: verifyMetadata.channels,
        transparency_removed: !hasTransparency,
      });
    } catch (error) {
      addStep("最终验证", "error", { error: error.message });
    }

    // 计算总耗时
    testResult.performance.total_time = Date.now() - startTime;

    addStep("测试完成", "success", {
      total_time: testResult.performance.total_time,
      success: true,
    });

    // 返回成功结果
    testResult.success = true;
    testResult.result_image = resultBase64;

    return Response.json({
      ...testResult,
      message: "Sharp背景合成测试成功",
      summary: {
        total_steps: testResult.steps.length,
        successful_steps: testResult.steps.filter((s) => s.status === "success")
          .length,
        warning_steps: testResult.steps.filter((s) => s.status === "warning")
          .length,
        error_steps: testResult.steps.filter((s) => s.status === "error")
          .length,
        performance_score: calculatePerformanceScore(testResult.performance),
      },
    });
  } catch (error) {
    const totalTime = Date.now() - startTime;

    console.error("❌ Sharp背景合成测试失败:", error);

    return Response.json(
      {
        success: false,
        error: error.message,
        performance: {
          total_time: totalTime,
        },
        message: "Sharp背景合成测试失败",
        fallback_suggestion: "可以考虑使用Skia客户端方案或其他处理方式",
      },
      { status: 500 },
    );
  }
}

/**
 * 计算性能评分
 */
function calculatePerformanceScore(performance) {
  const { total_time, sharp_processing_time } = performance;

  let score = 100;

  // 基于总时间评分
  if (total_time > 5000)
    score -= 30; // 5秒以上
  else if (total_time > 3000)
    score -= 20; // 3秒以上
  else if (total_time > 1000) score -= 10; // 1秒以上

  // 基于Sharp处理时间评分
  if (sharp_processing_time > 2000) score -= 20;
  else if (sharp_processing_time > 1000) score -= 10;
  else if (sharp_processing_time > 500) score -= 5;

  return Math.max(0, score);
}

/**
 * GET请求返回测试说明
 */
export async function GET() {
  return Response.json({
    message: "Sharp背景合成测试API",
    description: "测试Sharp在服务端进行透明图片背景合成的功能和性能",
    usage: {
      method: "POST",
      required_fields: {
        transparent_image: "base64格式的透明图片（必需）",
      },
      optional_fields: {
        background_color: "背景色（十六进制或RGB，默认#F8F9FA）",
        options: {
          quality: "输出质量（1-100，默认90）",
          format: "输出格式（webp/jpeg/png，默认webp）",
          progressive: "是否渐进式（默认true）",
          effort: "WebP压缩强度（1-6，默认4）",
        },
      },
    },
    example_request: {
      transparent_image: "data:image/png;base64,iVBORw0KGgo...",
      background_color: "#F8F9FA",
      options: {
        quality: 90,
        format: "webp",
        effort: 4,
      },
    },
    performance_benchmarks: {
      excellent: "< 1秒",
      good: "1-3秒",
      fair: "3-5秒",
      poor: "> 5秒",
    },
  });
}
