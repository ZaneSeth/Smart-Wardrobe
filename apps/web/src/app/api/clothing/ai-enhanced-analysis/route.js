import sql from "@/app/api/utils/sql";

/**
 * ⚠️ 此 API 已更新为使用 GPT-4o-mini
 * 现在作为 /api/clothing/analyze 的包装器
 *
 * AI增强分析API - 使用 GPT-4o-mini（通过 GPTsAPI）
 * 提供全面的衣物分析，包含方向检测
 */
export async function POST(request) {
  try {
    const {
      image_uri,
      enable_coreml = false, // 现在默认关闭，因为已使用云端分析
      enable_gpt_vision = true, // 实际使用 GPT-4o-mini
      analysis_type = "comprehensive",
      quality_threshold = 0.7,
    } = await request.json();

    if (!image_uri) {
      return Response.json({ error: "Image URI is required" }, { status: 400 });
    }

    console.log("🚀 AI Enhanced Analysis - 使用新的 GPT-4o-mini API...");
    console.log("Settings:", {
      enable_coreml,
      enable_gpt_vision,
      analysis_type,
      quality_threshold,
    });

    const startTime = Date.now();

    // 🆕 直接调用新的统一分析 API
    const analysisResponse = await fetch(
      `${process.env.EXPO_PUBLIC_BASE_URL || ""}/api/clothing/analyze`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image_url: image_uri,
          analysis_type: analysis_type,
        }),
      },
    );

    if (!analysisResponse.ok) {
      throw new Error(`Analysis API failed: ${analysisResponse.statusText}`);
    }

    const analysisData = await analysisResponse.json();
    const processingTime = Date.now() - startTime;

    if (!analysisData.success) {
      throw new Error(analysisData.error || "Analysis failed");
    }

    // 🔄 转换为旧的返回格式以保持兼容性
    const enhancedResults = {
      method: "gpt_4o_mini_unified",
      confidence: analysisData.analysis?.confidence || 0.85,
      data: analysisData.analysis,
      quality_met:
        (analysisData.analysis?.confidence || 0.85) >= quality_threshold,
      fusion_timestamp: new Date().toISOString(),
      // 🆕 包含方向检测结果
      orientation: analysisData.orientation,
    };

    const recommendations = generateRecommendations(enhancedResults, {
      enable_coreml,
      enable_gpt_vision,
      analysis_type,
    });

    console.log("✅ AI Enhanced Analysis completed in", processingTime, "ms");

    return Response.json({
      success: true,
      results: {
        processing_time: processingTime,
        confidence_score: analysisData.confidence || enhancedResults.confidence,
        analysis_type,
        coreml_results: null, // 新API不使用 CoreML
        gpt_vision_results: {
          method: "gpt_4o_mini_cloud",
          processing_time: analysisData.processing_time,
          privacy_preserving: false,
          data: analysisData.analysis,
          ai_model: "gptsapi-gpt-4o-mini",
        },
        enhanced_results: enhancedResults,
        recommendations: recommendations,
        settings: {
          enable_coreml,
          enable_gpt_vision,
          quality_threshold,
        },
        migration_info: {
          message: "此API现在使用 GPT-4o-mini 替代 GPT-4 Vision",
          new_api: "/api/clothing/analyze",
          features: ["更快的响应", "更低的成本", "集成方向检测"],
        },
      },
    });
  } catch (error) {
    console.error("❌ AI Enhanced Analysis failed:", error);
    return Response.json(
      {
        error: "AI Enhanced Analysis failed",
        details: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}

// 生成智能建议
function generateRecommendations(enhancedResults, settings) {
  const recommendations = [];

  // 基于置信度的建议
  if (enhancedResults.confidence < 0.7) {
    recommendations.push({
      type: "quality_improvement",
      priority: "high",
      message: "分析置信度较低，建议提供更清晰的图片",
    });
  }

  // 方向调整建议
  if (enhancedResults.orientation?.needs_rotation) {
    recommendations.push({
      type: "orientation_adjustment",
      priority: "medium",
      message: `图片方向需要调整：${enhancedResults.orientation.reason}`,
    });
  }

  // 基于分析结果的建议
  if (enhancedResults.data?.style) {
    recommendations.push({
      type: "styling_advice",
      priority: "low",
      message: `检测到${enhancedResults.data.style}风格，适合${enhancedResults.data.season === "spring_summer" ? "春夏" : "秋冬"}季节穿着`,
    });
  }

  return recommendations;
}
