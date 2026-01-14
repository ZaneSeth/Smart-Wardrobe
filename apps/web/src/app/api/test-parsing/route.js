import { parseExpertAnalysis } from "../clothing/segment/utils/analysisParser";

/**
 * 测试解析函数的API端点
 */
export async function POST(request) {
  try {
    const { analysis_text } = await request.json();

    if (!analysis_text) {
      return Response.json({ error: "分析文本是必需的" }, { status: 400 });
    }

    console.log(
      "🧪 Testing parsing function with text:",
      analysis_text.substring(0, 100) + "...",
    );

    // 使用增强的解析函数
    const parsedAnalysis = parseExpertAnalysis(analysis_text);

    console.log("✅ Parsing completed:", {
      clothing_type: parsedAnalysis.clothing_type,
      difficulty_score: parsedAnalysis.difficulty_score,
      edge_complexity: parsedAnalysis.edge_complexity,
      recommended_algorithm: parsedAnalysis.recommended_algorithm,
    });

    return Response.json({
      success: true,
      original_text: analysis_text,
      parsed_analysis: parsedAnalysis,
      parsing_method: "parseExpertAnalysis",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ Parsing test error:", error);
    return Response.json(
      {
        success: false,
        error: "解析测试失败",
        details: error.message,
      },
      { status: 500 },
    );
  }
}
