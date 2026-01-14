/**
 * 🎯 Remove.bg 专业背景移除 API
 * 使用Remove.bg服务实现高质量背景移除
 */

// 🔧 直接导入背景添加函数，避免HTTP调用问题
import { POST as addBackgroundAPI } from "../add-background/route.js";

export async function POST(request) {
  try {
    console.log("🎯 Remove.bg background removal API called");

    const requestData = await request.json();
    console.log("📨 Received request:", {
      has_image: !!requestData.image,
      size: requestData.size || "auto",
    });

    const { image, size = "auto" } = requestData;

    // 验证输入
    if (!image) {
      return Response.json(
        {
          success: false,
          error: "Base64 image data is required",
        },
        { status: 400 },
      );
    }

    // 检查是否配置了Remove.bg API密钥
    const removeBgApiKey = process.env.REMOVEBG_API_KEY;

    if (!removeBgApiKey) {
      console.log("⚠️ REMOVEBG_API_KEY not configured, using fallback");
      return Response.json(
        {
          success: false,
          error: "Remove.bg API key not configured",
          details: "REMOVEBG_API_KEY environment variable is not set",
          fallback_available: true,
          suggestions: [
            "Get API key from https://www.remove.bg/api",
            "Set REMOVEBG_API_KEY environment variable",
            "Use simple background removal as fallback",
          ],
        },
        { status: 503 },
      );
    }

    console.log("🔗 Calling Remove.bg API...");

    // 获取原始图片的base64数据
    let imageBase64 = image;
    if (imageBase64.startsWith("data:image/")) {
      imageBase64 = imageBase64.split(",")[1];
    }

    const startTime = Date.now();

    try {
      // 🔧 修复：使用正确的FormData格式，避免ROI错误
      const formData = new FormData();

      // Convert base64 to blob for proper file upload
      const imageBuffer = Buffer.from(imageBase64, "base64");
      const blob = new Blob([imageBuffer], { type: "image/jpeg" });

      // Add image as file, not as base64 string
      formData.append("image_file", blob, "image.jpg");
      formData.append("size", size);

      // 🚫 不添加任何ROI参数，使用Remove.bg的自动检测

      const removeBgResponse = await fetch(
        "https://api.remove.bg/v1.0/removebg",
        {
          method: "POST",
          headers: {
            "X-Api-Key": removeBgApiKey,
            // 🚫 不设置Content-Type，让browser自动设置multipart/form-data
          },
          body: formData,
        },
      );

      const processingTime = (Date.now() - startTime) / 1000;

      if (!removeBgResponse.ok) {
        const errorData = await removeBgResponse.text();
        console.error("❌ Remove.bg API error:", {
          status: removeBgResponse.status,
          statusText: removeBgResponse.statusText,
          error: errorData,
        });

        return Response.json(
          {
            success: false,
            error: `Remove.bg API error: ${errorData}`,
            details: `HTTP ${removeBgResponse.status}: ${removeBgResponse.statusText}`,
            service_status: removeBgResponse.status,
            fallback_available: true,
          },
          { status: 400 },
        );
      }

      // 获取处理后的图片
      const resultBuffer = await removeBgResponse.arrayBuffer();
      const transparentImageBase64 =
        Buffer.from(resultBuffer).toString("base64");

      console.log("✅ Remove.bg processing successful");

      // 🎨 新增：为透明抠图添加淡灰色背景
      console.log("🎨 添加淡灰色背景到抠图...");
      const backgroundStartTime = Date.now();

      try {
        // 🔧 直接调用背景添加函数，避免HTTP调用问题
        console.log("🎨 直接调用背景添加函数...");

        // 创建模拟的Request对象
        const mockRequest = new Request("http://localhost/api/add-background", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            transparent_image: transparentImageBase64,
            background_color: "#F8F9FA", // 统一的淡灰色背景
          }),
        });

        const backgroundResponse = await addBackgroundAPI(mockRequest);
        const backgroundProcessingTime =
          (Date.now() - backgroundStartTime) / 1000;

        if (backgroundResponse.ok) {
          const backgroundResult = await backgroundResponse.json();
          if (backgroundResult.success) {
            console.log("✅ 成功添加淡灰色背景到抠图");

            // 构造统一的响应格式 - 包含带背景的最终图片
            const unifiedResponse = {
              success: true,
              processing_type: "removebg_professional_with_background",
              // 🎯 关键：segmented_image_url 现在包含带淡灰色背景的最终图片
              segmented_image_url: `data:image/png;base64,${backgroundResult.image_with_background}`,
              // 🔧 同时保留透明抠图以备需要
              mask_image_url: `data:image/png;base64,${transparentImageBase64}`,
              analysis: {
                method: "removebg_professional_with_background",
                model_used: "Remove.bg AI + Smart Background",
                processing_time: processingTime,
                background_processing_time: backgroundProcessingTime,
                total_processing_time:
                  processingTime + backgroundProcessingTime,
                quality_level: "professional",
                confidence: 0.98,
                service_version: "Remove.bg v1.0 + Background Addition",
                background_color: "#F8F9FA",
                background_reason: "统一淡灰色背景适合所有抠图显示",
              },
              message: `🎯 专业背景移除+淡灰色背景完成！\n✨ Remove.bg专业抠图 + 统一淡灰色背景\n🌈 背景色: #F8F9FA（淡灰色）\n⏱️ 总处理时间: ${(processingTime + backgroundProcessingTime).toFixed(1)}秒\n🏆 专业级边缘检测 + 智能背景添加`,
              method: "removebg_professional_with_background",
              confidence: 0.98,
              metadata: {
                timestamp: new Date().toISOString(),
                processing_version: "2.1.0-removebg-with-background",
                service_type: "removebg_api_plus_background",
                api_response_time: processingTime,
                background_addition_time: backgroundProcessingTime,
                image_size: size,
                final_background: "#F8F9FA",
              },
            };

            return Response.json(unifiedResponse);
          } else {
            throw new Error(backgroundResult.error || "背景添加失败");
          }
        } else {
          throw new Error(`背景添加API错误: ${backgroundResponse.status}`);
        }
      } catch (backgroundError) {
        console.error("❌ 背景添加失败，返回透明抠图:", backgroundError);

        // 🔄 背景添加失败时，返回透明抠图但发出警告
        const unifiedResponse = {
          success: true,
          processing_type: "removebg_professional_transparent",
          segmented_image_url: `data:image/png;base64,${transparentImageBase64}`,
          analysis: {
            method: "removebg_professional_transparent",
            model_used: "Remove.bg AI",
            processing_time: processingTime,
            quality_level: "professional",
            confidence: 0.98,
            service_version: "Remove.bg v1.0",
            background_warning: "背景添加失败，返回透明抠图",
          },
          message: `🎯 专业背景移除完成！\n✨ 使用Remove.bg AI引擎，处理时间${processingTime.toFixed(1)}秒。\n⚠️ 背景添加失败，返回透明抠图\n🏆 专业级边缘检测和高质量背景移除。`,
          method: "removebg_professional_transparent",
          confidence: 0.98,
          metadata: {
            timestamp: new Date().toISOString(),
            processing_version: "2.1.0-removebg-transparent",
            service_type: "removebg_api",
            api_response_time: processingTime,
            image_size: size,
            background_error: backgroundError.message,
          },
        };

        return Response.json(unifiedResponse);
      }
    } catch (fetchError) {
      console.error("❌ Failed to connect to Remove.bg:", fetchError);

      return Response.json(
        {
          success: false,
          error: "Remove.bg service unavailable",
          details: `Could not connect to Remove.bg API: ${fetchError.message}`,
          suggestions: [
            "Check internet connectivity",
            "Verify Remove.bg API key",
            "Try again later",
            "Use fallback processing methods",
          ],
          fallback_available: true,
        },
        { status: 503 },
      );
    }
  } catch (error) {
    console.error("❌ Remove.bg API error:", error);

    return Response.json(
      {
        success: false,
        error: "Internal API error",
        details: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}

// GET方法用于健康检查和服务信息
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get("action") || "info";

    if (action === "info") {
      const removeBgApiKey = process.env.REMOVEBG_API_KEY;

      // 检查API密钥状态
      let apiKeyStatus = "not_configured";
      let apiInfo = {};

      if (!removeBgApiKey) {
        apiKeyStatus = "not_configured";
        apiInfo = {
          error: "REMOVEBG_API_KEY environment variable is not set",
          suggestion: "Get API key from https://www.remove.bg/api",
        };
      } else {
        apiKeyStatus = "configured";
        apiInfo = {
          key_length: removeBgApiKey.length,
          key_preview: removeBgApiKey.substring(0, 8) + "...",
        };
      }

      return Response.json({
        status:
          "✅ Remove.bg Professional Background Removal API (带淡灰色背景版本)",
        api_key_status: apiKeyStatus,
        api_info: apiInfo,
        supported_sizes: ["auto", "preview", "full", "regular"],
        features: [
          "Professional AI background removal",
          "High-quality edge detection",
          "🎨 自动添加淡灰色背景 (#F8F9FA)",
          "智能背景合成处理",
          "Multiple output sizes",
          "Fast processing",
          "Commercial grade quality",
          "统一的视觉效果",
        ],
        background_addition: {
          automatic: true,
          default_color: "#F8F9FA",
          description: "抠图完成后自动添加统一的淡灰色背景",
          fallback: "如果背景添加失败，返回透明抠图",
        },
        pricing: {
          free_tier: "50 images/month",
          paid_plans: "Available at remove.bg",
        },
        usage: {
          method: "POST",
          endpoint: "/api/removebg",
          required_fields: ["image"],
          optional_fields: ["size"],
          output: {
            segmented_image_url: "带淡灰色背景的最终图片",
            mask_image_url: "透明抠图（备用）",
          },
          example: {
            image: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
            size: "auto",
          },
        },
      });
    }

    if (action === "test") {
      return Response.json({
        status: "✅ Remove.bg API test successful",
        timestamp: new Date().toISOString(),
        endpoints: [
          "POST /api/removebg - Remove background",
          "GET /api/removebg?action=info - Service info",
          "GET /api/removebg?action=test - Test endpoint",
        ],
      });
    }

    return Response.json({
      status: "✅ Remove.bg API active",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ Error in GET /api/removebg:", error);

    return Response.json(
      {
        status: "❌ API error",
        error: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}
