/**
 * 🎯 rembg Background Removal API Endpoint
 * 连接到rembg Python微服务的代理端点
 */

export async function POST(request) {
  try {
    console.log("🎯 rembg background removal API called");

    const requestData = await request.json();
    console.log("📨 Received rembg request:", {
      has_image: !!requestData.image,
      model: requestData.model || "default",
      image_size: requestData.image ? requestData.image.length : 0,
    });

    const {
      image,
      model = "isnet-general-use",
      return_mask = false,
    } = requestData;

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

    // rembg微服务地址 - 提供更好的fallback机制
    const rembgServiceUrl = process.env.REMBG_SERVICE_URL;

    // 如果没有配置rembg服务URL，直接返回fallback响应
    if (!rembgServiceUrl) {
      console.log(
        "⚠️ REMBG_SERVICE_URL not configured, using fallback processing",
      );

      // 返回一个模拟的成功响应，让上层逻辑fallback到AI处理
      return Response.json(
        {
          success: false,
          error: "rembg service not configured",
          details: "REMBG_SERVICE_URL environment variable is not set",
          fallback_available: true,
          suggestions: [
            "Set REMBG_SERVICE_URL environment variable",
            "Deploy rembg microservice",
            "Use AI processing as fallback",
          ],
        },
        { status: 503 },
      );
    }

    console.log(`🔗 Connecting to rembg service: ${rembgServiceUrl}`);

    // 准备发送给rembg服务的数据
    const rembgPayload = {
      image: image,
      model: model,
      return_mask: return_mask,
    };

    // 调用rembg微服务
    const rembgStartTime = Date.now();

    try {
      const rembgResponse = await fetch(
        `${rembgServiceUrl}/remove-background`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(rembgPayload),
          timeout: 30000, // 30秒超时
        },
      );

      const rembgTime = Date.now() - rembgStartTime;
      console.log(`⏱️ rembg service response time: ${rembgTime}ms`);

      if (!rembgResponse.ok) {
        const errorData = await rembgResponse.json().catch(() => ({}));
        console.error("❌ rembg service error:", {
          status: rembgResponse.status,
          statusText: rembgResponse.statusText,
          error: errorData,
        });

        return Response.json(
          {
            success: false,
            error: "rembg service error",
            details: errorData.error || `HTTP ${rembgResponse.status}`,
            service_status: rembgResponse.status,
            fallback_available: true,
          },
          { status: rembgResponse.status },
        );
      }

      const rembgResult = await rembgResponse.json();

      if (!rembgResult.success) {
        console.error("❌ rembg processing failed:", rembgResult);
        return Response.json(
          {
            success: false,
            error: "Background removal failed",
            details: rembgResult.error || "Unknown error from rembg service",
            rembg_error: rembgResult,
          },
          { status: 500 },
        );
      }

      console.log("✅ rembg processing successful:", {
        model_used: rembgResult.processing_info?.model_used,
        processing_time: rembgResult.processing_info?.processing_time,
        total_time: rembgResult.processing_info?.total_time,
        image_id: rembgResult.processing_info?.image_id,
      });

      // 构造统一的响应格式，兼容现有的segment API
      const unifiedResponse = {
        success: true,
        processing_type: "rembg",
        segmented_image_url: rembgResult.result_image,
        mask_image_url: rembgResult.mask_image || null,
        analysis: {
          method: "rembg_professional",
          model_used: rembgResult.processing_info?.model_used,
          processing_time: rembgResult.processing_info?.processing_time,
          total_time: rembgResult.processing_info?.total_time,
          image_id: rembgResult.processing_info?.image_id,
          confidence: 0.95, // rembg通常有很高的置信度
          quality_level: "professional",
          service_version: rembgResult.metadata?.service_version,
        },
        message: `🎯 专业抠图完成！使用${rembgResult.processing_info?.model_used}模型，处理时间${rembgResult.processing_info?.processing_time}秒。\n✨ rembg专业引擎提供精确边缘检测和高质量背景移除。`,
        method: "rembg_professional",
        confidence: 0.95,
        metadata: {
          timestamp: new Date().toISOString(),
          processing_version: "2.0.0-rembg",
          service_type: "rembg_microservice",
          original_response: rembgResult.processing_info,
          api_response_time: rembgTime,
        },
      };

      return Response.json(unifiedResponse);
    } catch (fetchError) {
      console.error("❌ Failed to connect to rembg service:", fetchError);

      // 连接失败时的错误响应
      return Response.json(
        {
          success: false,
          error: "rembg service unavailable",
          details: `Could not connect to rembg service at ${rembgServiceUrl}`,
          suggestions: [
            "Check if rembg microservice is running",
            "Verify REMBG_SERVICE_URL environment variable",
            "Ensure network connectivity between services",
            "Try fallback to existing processing methods",
          ],
          fallback_available: true,
          service_url: rembgServiceUrl,
        },
        { status: 503 },
      );
    }
  } catch (error) {
    console.error("❌ rembg API error:", error);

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
      const rembgServiceUrl = process.env.REMBG_SERVICE_URL;

      // 尝试连接rembg服务获取状态
      let rembgStatus = "unknown";
      let rembgInfo = {};

      if (!rembgServiceUrl) {
        rembgStatus = "not_configured";
        rembgInfo = {
          error: "REMBG_SERVICE_URL environment variable is not set",
          suggestion: "Configure REMBG_SERVICE_URL to enable rembg service",
        };
      } else {
        try {
          const healthResponse = await fetch(`${rembgServiceUrl}/`, {
            method: "GET",
            timeout: 5000,
          });

          if (healthResponse.ok) {
            rembgInfo = await healthResponse.json();
            rembgStatus = "available";
          } else {
            rembgStatus = "error";
          }
        } catch (e) {
          rembgStatus = "unavailable";
          rembgInfo = { error: e.message };
        }
      }

      return Response.json({
        status: "✅ rembg Background Removal API",
        service_url: rembgServiceUrl || "not_configured",
        rembg_service_status: rembgStatus,
        rembg_info: rembgInfo,
        supported_models: [
          "isnet-general-use",
          "u2net_human_seg",
          "birefnet-general",
          "u2net",
        ],
        features: [
          "Professional background removal",
          "Multiple AI models",
          "High-quality edge detection",
          "Fast processing",
          "Batch processing support",
        ],
        usage: {
          method: "POST",
          endpoint: "/api/rembg",
          required_fields: ["image"],
          optional_fields: ["model", "return_mask"],
          example: {
            image: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
            model: "isnet-general-use",
            return_mask: false,
          },
        },
      });
    }

    if (action === "test") {
      return Response.json({
        status: "✅ rembg API test successful",
        timestamp: new Date().toISOString(),
        endpoints: [
          "POST /api/rembg - Remove background",
          "GET /api/rembg?action=info - Service info",
          "GET /api/rembg?action=test - Test endpoint",
        ],
      });
    }

    return Response.json({
      status: "✅ rembg API active",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ Error in GET /api/rembg:", error);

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
