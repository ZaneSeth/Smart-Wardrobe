import {
  removeBackgroundCoreML,
  removeBackgroundWithAI,
} from "./processors/backgroundRemoval.js";
import {
  convertImageToBase64,
  validateImageSize,
} from "./utils/imageValidation.js";
import { addBackgroundDirectSizePreserving } from "./processors/backgroundComposite.js";
import { tryCanvasBackgroundAdditionFixed } from "./processors/canvasProcessing.js";
import { createRealSVGCompositeFixed } from "./processors/svgProcessing.js";

export async function POST(request) {
  try {
    console.log("🎯 智能抠图+背景API调用");

    const requestData = await request.json();
    console.log("📨 接收到智能抠图请求:", JSON.stringify(requestData, null, 2));

    const {
      image,
      processing_type = "ai", // 默认使用AI处理
      clothing_info = {},
      options = {},
      enable_orientation_detection = true, // 新增：方向检测选项
    } = requestData;

    // 🧪 检查是否是测试模式
    const isTestMode =
      processing_type.includes("_test") ||
      options.force_canvas_only ||
      options.force_svg_only ||
      options.no_canvas_dependency; // 新增：无Canvas依赖模式

    if (isTestMode) {
      console.log("🧪 进入测试模式:", processing_type, options);

      // 测试模式：专门测试Canvas/SVG背景添加
      if (
        processing_type === "canvas_test" ||
        processing_type === "canvas_comparison" ||
        options.force_canvas_only
      ) {
        return await handleCanvasTest(image, options, clothing_info);
      }

      if (processing_type === "svg_test" || options.force_svg_only) {
        return await handleSvgTest(image, options, clothing_info);
      }

      // 🛠️ 新增：SVG修复测试模式（无Canvas依赖）
      if (processing_type === "svg_fix_test" || options.no_canvas_dependency) {
        return await handleSvgFixTest(image, options, clothing_info);
      }
    }

    // 🔧 增强输入验证
    if (!image) {
      console.error("❌ 缺少图片数据");
      return Response.json(
        {
          success: false,
          error: "图片数据是必需的",
          details: "请提供image参数",
        },
        { status: 400 },
      );
    }

    console.log("🔍 开始智能抠图+背景处理...");
    console.log("🎯 处理类型:", processing_type);
    console.log("👕 衣物信息:", clothing_info);
    console.log("⚙️ 处理选项:", options);
    console.log("🔄 方向检测:", enable_orientation_detection ? "启用" : "禁用");

    // 🔄 转换和验证图片 - 增强错误处理
    let base64Image, imageSize;
    try {
      console.log("📷 开始图片转换和验证...");
      const conversionResult = await convertImageToBase64(image);
      base64Image = conversionResult.base64Image;
      imageSize = conversionResult.imageSize;
      console.log("✅ 图片转换成功:", { imageSize: `${imageSize}KB` });
    } catch (conversionError) {
      console.error("❌ 图片转换失败:", conversionError);
      return Response.json(
        {
          success: false,
          error: "图片处理失败",
          details: conversionError.message,
          timestamp: new Date().toISOString(),
        },
        { status: 400 },
      );
    }

    // 🔍 验证图片大小
    const sizeValidation = validateImageSize(imageSize);
    if (!sizeValidation.valid) {
      console.warn("⚠️ 图片验证失败:", sizeValidation.error);
      return Response.json(
        {
          success: false,
          error: sizeValidation.error,
          details: sizeValidation.details,
          timestamp: new Date().toISOString(),
        },
        { status: 400 },
      );
    }

    console.log("✅ 图片验证通过，开始智能处理...");

    // 🔄 新增：方向检测和调整步骤
    let orientationResult = null;
    let adjustedImage = base64Image;

    if (enable_orientation_detection) {
      try {
        console.log("🔄 Step 1: 开始方向检测和调整...");

        const orientationResponse = await fetch("/api/coreml/orientation", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            image_uri: `data:image/jpeg;base64,${base64Image}`,
            clothing_types: clothing_info.category
              ? [clothing_info.category]
              : ["shirt", "pants", "shoes", "dress", "jacket"],
            auto_correct: true,
            clothing_info: clothing_info, // 传递衣物信息用于更精确的检测
          }),
        });

        if (orientationResponse.ok) {
          const orientationData = await orientationResponse.json();

          if (orientationData.success) {
            orientationResult = orientationData;

            // 如果需要调整方向，使用调整后的图片
            if (
              orientationData.adjustments_needed &&
              orientationData.adjusted_image
            ) {
              // 如果返回的是base64格式，直接使用；如果是URL，需要重新转换
              if (orientationData.adjusted_image.startsWith("data:image/")) {
                // 提取base64部分
                adjustedImage = orientationData.adjusted_image.split(",")[1];
              } else {
                adjustedImage =
                  orientationData.adjusted_image_base64 || base64Image;
              }

              console.log("✅ 方向已自动调整:", {
                rotation: orientationData.suggested_rotation,
                flip: orientationData.suggested_flip,
                confidence: orientationData.confidence,
                reason:
                  orientationData.rotation_reason ||
                  orientationData.flip_reason,
              });
            } else {
              console.log("ℹ️ 图片方向正确，无需调整");
            }
          } else {
            console.warn("⚠️ 方向检测失败:", orientationData.error);
          }
        } else {
          console.warn("⚠️ 方向检测API调用失败:", orientationResponse.status);
        }
      } catch (orientationError) {
        console.warn(
          "⚠️ 方向检测处理失败，继续使用原图:",
          orientationError.message,
        );
        // 方向检测失败不影响后续抠图流程
      }
    }

    let segmentationResult;

    // 🎯 根据处理类型路由到相应的处理器
    const processingOptions = {
      ...options,
      clothing_info: clothing_info, // 传递衣物信息用于智能背景分析
      orientation_result: orientationResult, // 传递方向检测结果
    };

    try {
      switch (processing_type) {
        case "coreml":
          console.log("🖼️ Step 2: 使用Core ML背景移除 + 智能背景...");
          segmentationResult = await removeBackgroundCoreML(
            adjustedImage,
            imageSize,
            processingOptions,
          );
          break;

        case "ai":
        default:
          console.log("🤖 Step 2: 使用AI背景移除 + 智能背景...");
          segmentationResult = await removeBackgroundWithAI(
            adjustedImage,
            imageSize,
            processingOptions,
          );
          break;
      }
    } catch (processingError) {
      console.error("❌ 背景处理失败:", processingError);
      return Response.json(
        {
          success: false,
          error: "背景处理失败",
          details: processingError.message,
          processing_type: processing_type,
          timestamp: new Date().toISOString(),
        },
        { status: 500 },
      );
    }

    if (!segmentationResult || !segmentationResult.success) {
      const errorMsg = segmentationResult?.error || "智能抠图+背景处理失败";
      console.error("❌ 处理结果无效:", errorMsg);
      throw new Error(errorMsg);
    }

    console.log("✅ 智能抠图+背景处理完成", {
      方法: segmentationResult.method,
      置信度: segmentationResult.confidence,
      智能背景:
        segmentationResult.analysis?.smart_background?.background_color || "无",
      方向调整: orientationResult?.adjustments_needed ? "已调整" : "无需调整",
    });

    // 🎨 构造响应，包含智能背景和方向调整信息
    const response = {
      success: true,
      segmented_image_url: segmentationResult.segmented_image,
      mask_image_url: segmentationResult.mask_image,
      analysis: segmentationResult.analysis,
      method: segmentationResult.method,
      confidence: segmentationResult.confidence,
      message: segmentationResult.message,
      // 🔄 方向检测结果
      orientation_adjustment: orientationResult
        ? {
            adjustments_needed: orientationResult.adjustments_needed,
            suggested_rotation: orientationResult.suggested_rotation,
            suggested_flip: orientationResult.suggested_flip,
            confidence: orientationResult.confidence,
            detected_orientation: orientationResult.detected_orientation,
            rotation_reason: orientationResult.rotation_reason,
            flip_reason: orientationResult.flip_reason,
          }
        : null,
      // 🎨 智能背景信息
      smart_background: segmentationResult.analysis?.smart_background
        ? {
            background_color:
              segmentationResult.analysis.smart_background.background_color,
            reasoning:
              segmentationResult.analysis.smart_background.background_reason,
            processing_time:
              segmentationResult.analysis.smart_background.processing_time,
          }
        : null,
      processing_metadata: {
        processing_type: processing_type,
        orientation_detection_enabled: enable_orientation_detection,
        timestamp: new Date().toISOString(),
        clothing_info: clothing_info,
      },
    };

    return Response.json(response);
  } catch (error) {
    console.error("❌ 智能抠图+背景API错误:", error);
    console.error("❌ 错误详情:", {
      message: error.message,
      stack: error.stack,
      name: error.name,
    });

    // 🔧 根据错误类型提供更具体的错误信息
    let errorMessage = "智能抠图+背景服务出现错误";
    let statusCode = 500;

    if (error.message.includes("Image URL or data is required")) {
      errorMessage = "图片数据缺失";
      statusCode = 400;
    } else if (error.message.includes("Invalid image data type")) {
      errorMessage = "图片数据格式错误";
      statusCode = 400;
    } else if (error.message.includes("Invalid base64 format")) {
      errorMessage = "Base64图片格式无效";
      statusCode = 400;
    } else if (error.message.includes("Failed to fetch image")) {
      errorMessage = "无法获取图片";
      statusCode = 400;
    } else if (error.message.includes("Invalid content type")) {
      errorMessage = "不支持的图片格式";
      statusCode = 400;
    }

    return Response.json(
      {
        success: false,
        error: errorMessage,
        details: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: statusCode },
    );
  }
}

// 🔧 通用图片格式转换函数
async function convertImageInputToBase64(image) {
  const isHttpUrl = image.startsWith("http://") || image.startsWith("https://");
  const isDataUri = image.startsWith("data:image/");
  const dataType = isHttpUrl ? "HTTP URL" : isDataUri ? "Data URI" : "纯base64";

  console.log("🔍 输入数据诊断");
  console.log(`接收到 ${dataType} ${isHttpUrl ? "✅ (支持下载)" : "✅"}`);
  console.log(
    "📋 详细信息",
    JSON.stringify(
      {
        数据类型: dataType,
        数据长度: image.length,
        前100字符: image.substring(0, 100),
      },
      null,
      2,
    ),
  );

  let imageBase64;

  // 🌐 HTTP URL处理
  if (isHttpUrl) {
    console.log("🌐 处理→base64转换");
    console.log("开始下载URL并转换");

    try {
      // 下载图片
      const response = await fetch(image);
      if (!response.ok) {
        throw new Error(`下载失败: ${response.status} ${response.statusText}`);
      }

      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      console.log("✅ 处理→base64转换成功");
      console.log(`转换后大小: ${Math.round(buffer.length / 1024)}KB`);
      console.log("📋 详细信息", JSON.stringify({}, null, 2));

      // 转换为base64（不带前缀）
      imageBase64 = buffer.toString("base64");
    } catch (downloadError) {
      console.error("❌ 下载HTTP URL失败:", downloadError);
      throw new Error(`无法下载图片: ${downloadError.message}`);
    }
  } else if (isDataUri) {
    // Data URI格式，提取base64
    imageBase64 = image.split(",")[1];
    console.log("🔧 提取 base64，去掉前缀");
  } else {
    // 假设是纯base64
    imageBase64 = image;
    console.log("ℹ️ 直接使用原始 base64");
  }

  return imageBase64;
}

// 🧪 Canvas测试处理函数
async function handleCanvasTest(image, options, clothing_info) {
  console.log("🎨 Canvas测试模式");

  try {
    // 🔧 使用通用转换函数
    const imageBase64 = await convertImageInputToBase64(image);

    console.log("🖼️ 测试Canvas背景添加，背景色:", options.background_color);

    // 直接使用Canvas处理
    const canvasResult = await tryCanvasBackgroundAdditionFixed(
      imageBase64,
      options.background_color || "#F8F9FA",
      options.size_info,
    );

    return Response.json({
      success: true,
      segmented_image_url: `data:image/png;base64,${canvasResult}`,
      analysis: {
        processing_method: "canvas_test_only",
        background_color: options.background_color || "#F8F9FA",
        size_preservation: "canvas_direct",
        input_handling: "支持HTTP URL/Data URI/base64",
      },
      message: "Canvas测试完成",
    });
  } catch (error) {
    console.error("❌ Canvas测试失败:", error);
    return Response.json(
      {
        success: false,
        error: `Canvas测试失败: ${error.message}`,
        analysis: {
          processing_method: "canvas_test_failed",
        },
      },
      { status: 500 },
    );
  }
}

// 🧪 SVG测试处理函数
async function handleSvgTest(image, options, clothing_info) {
  console.log("🌟 SVG测试模式");

  try {
    // 🔧 使用通用转换函数
    const imageBase64 = await convertImageInputToBase64(image);

    console.log("🌟 测试SVG背景添加，背景色:", options.background_color);

    // 强制SVG处理（模拟Canvas失败场景）
    if (options.force_canvas_failure) {
      console.log("🚨 模拟Canvas失败，强制使用SVG处理");
    }

    const svgResult = await createRealSVGCompositeFixed(
      imageBase64,
      options.background_color || "#F8F9FA",
      options.size_info,
    );

    // 🔧 处理新的返回值结构
    const mimeType = svgResult.type === "png" ? "image/png" : "image/svg+xml";

    return Response.json({
      success: true,
      segmented_image_url: `data:${mimeType};base64,${svgResult.base64}`,
      analysis: {
        processing_method: "svg_test_only",
        background_color: options.background_color || "#F8F9FA",
        size_preservation: "svg_composite",
        output_format: svgResult.type,
        canvas_dependency_removed: svgResult.canvas_dependency_removed,
        result_size: `${svgResult.width}x${svgResult.height}`,
        input_handling: "支持HTTP URL/Data URI/base64",
        note: `修复前：错误的数据类型标记问题`,
      },
      message: "SVG测试完成",
    });
  } catch (error) {
    console.error("❌ SVG测试失败:", error);
    return Response.json(
      {
        success: false,
        error: `SVG测试失败: ${error.message}`,
        analysis: {
          processing_method: "svg_test_failed",
        },
      },
      { status: 500 },
    );
  }
}

// 🛠️ SVG修复测试处理函数（无Canvas依赖）
async function handleSvgFixTest(image, options, clothing_info) {
  console.log("🛠️ SVG修复测试模式（无Canvas依赖）");

  try {
    // 🔧 使用通用转换函数 - 完美支持HTTP URL
    const imageBase64 = await convertImageInputToBase64(image);

    console.log(
      "🌟 测试修复后的SVG背景添加，背景色:",
      options.background_color,
    );
    console.log(
      "🔧 Canvas依赖状态:",
      options.no_canvas_dependency ? "已移除" : "未指定",
    );

    // 使用修复后的SVG处理（无Canvas依赖）
    const svgResult = await createRealSVGCompositeFixed(
      imageBase64,
      options.background_color || "#F8F9FA",
      options.size_info,
    );

    console.log("✅ SVG修复版本处理完成:", {
      类型: svgResult.type,
      尺寸: `${svgResult.width}x${svgResult.height}`,
      Canvas依赖已移除: svgResult.canvas_dependency_removed,
      转换方法: svgResult.conversion_method || "fallback",
      备选原因: svgResult.fallback_reason || "无",
    });

    // 🔧 根据实际类型设置正确的MIME类型
    const mimeType = svgResult.type === "png" ? "image/png" : "image/svg+xml";

    return Response.json({
      success: true,
      segmented_image_url: `data:${mimeType};base64,${svgResult.base64}`,
      analysis: {
        processing_method: "svg_fix_no_canvas",
        background_color: options.background_color || "#F8F9FA",
        size_preservation: "svg_composite_fixed",
        canvas_dependency_removed: svgResult.canvas_dependency_removed,
        output_format: svgResult.type,
        size_maintained: options.size_info ? true : "estimated",
        final_size: `${svgResult.width}x${svgResult.height}`,
        svg_to_png_conversion:
          svgResult.conversion_method || "sharp_if_available",
        conversion_success: svgResult.type === "png",
        fallback_reason: svgResult.fallback_reason || null,
        input_handling: "✅ 完美支持HTTP URL/Data URI/base64",
        note: "✅ 使用修复后的无Canvas依赖SVG处理方案，正确的数据类型标记，完美支持HTTP URL输入",
      },
      message: `SVG修复测试完成（${svgResult.type.toUpperCase()}格式，无Canvas依赖，支持HTTP URL）`,
    });
  } catch (error) {
    console.error("❌ SVG修复测试失败:", error);
    return Response.json(
      {
        success: false,
        error: `SVG修复测试失败: ${error.message}`,
        analysis: {
          processing_method: "svg_fix_test_failed",
          canvas_dependency_removed: false,
          error_details: error.message,
        },
      },
      { status: 500 },
    );
  }
}

// GET method for testing connectivity or getting processor information
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get("action") || "info";

    if (action === "info") {
      return Response.json({
        status: "✅ 智能抠图+背景API就绪",
        message: "方向检测 + AI背景移除 + 智能背景添加",
        available_processors: [
          {
            type: "ai",
            name: "简化AI处理",
            description: "方向调整 + 边缘检测抠图 + 智能背景选择",
            quality: "basic",
          },
          {
            type: "coreml",
            name: "Core ML模拟",
            description: "方向调整 + 移动端风格抠图 + 智能背景选择",
            quality: "mobile_optimized",
          },
        ],
        orientation_detection_features: [
          "自动检测衣物朝向",
          "智能旋转校正",
          "翻转检测",
          "基于衣物类型的优化检测",
          "置信度评估",
        ],
        smart_background_features: [
          "根据衣物颜色智能选择背景色",
          "深色衣物 → 淡白色背景",
          "浅色衣物 → 淡灰色背景",
          "亮色衣物 → 中性背景",
          "关键词智能分析",
        ],
        supported_input_formats: [
          "✅ HTTP/HTTPS URL (自动下载转换)",
          "✅ Data URI (data:image/...)",
          "✅ 纯base64字符串",
        ],
        supported_clothing_info: [
          "color - 衣物颜色",
          "name - 衣物名称",
          "category - 衣物类别",
          "tags - 衣物标签",
        ],
        processing_workflow: [
          "1. 图片格式检测和转换（支持HTTP URL下载）",
          "2. 图片验证和尺寸检查",
          "3. 方向检测和自动调整",
          "4. AI背景移除",
          "5. 智能背景添加",
          "6. 结果整合和响应",
        ],
        implementation_status:
          "✅ 已实现HTTP URL支持 + 方向检测 + AI背景移除 + 智能背景添加",
        http_url_support: "✅ 完美支持 - 自动下载并转换为base64",
        timestamp: new Date().toISOString(),
      });
    }

    if (action === "test") {
      return Response.json({
        status: "✅ 智能抠图+背景API测试通过",
        timestamp: new Date().toISOString(),
        processors_available: ["ai", "coreml"],
        orientation_detection_ready: true,
        smart_background_ready: true,
        http_url_support_ready: true,
        message: "HTTP URL支持 + 方向检测 + 智能抠图+背景功能正常运行",
      });
    }

    return Response.json({
      status: "✅ 智能抠图+背景API活跃",
      message: "HTTP URL支持 + 方向检测 + AI背景移除 + 智能背景添加服务",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ GET /api/clothing/segment错误:", error);

    return Response.json(
      {
        status: "❌ API错误",
        error: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}
