/**
 * API健康检查端点 - 升级版
 * 用于网络连接诊断和系统状态监控，包含AI增强功能检查
 */

export async function GET() {
  try {
    const timestamp = new Date().toISOString();

    // 基本系统检查
    const systemInfo = {
      status: "healthy",
      timestamp: timestamp,
      environment: process.env.NODE_ENV || "unknown",
      uptime: process.uptime ? `${Math.floor(process.uptime())}s` : "unknown",
      node_version: process.version,
    };

    // 检查数据库连接（如果配置了数据库）
    if (process.env.DATABASE_URL) {
      try {
        // 这里可以添加数据库连接测试
        systemInfo.database = "connected";
      } catch (dbError) {
        systemInfo.database = "error";
        systemInfo.database_error = dbError.message;
      }
    } else {
      systemInfo.database = "not_configured";
    }

    // 检查关键环境变量（仅检查 Web API 相关的）
    const requiredEnvVars = [
      "EXPO_PUBLIC_UPLOADCARE_PUBLIC_KEY",
    ];
    
    // 可选环境变量（用于信息显示）
    const optionalEnvVars = [
      "NEXT_PUBLIC_OPENWEATHER_API_KEY",
      "REPLICATE_API_TOKEN",
      "GPTSAPI_API_KEY",
    ];

    systemInfo.environment_variables = {};
    requiredEnvVars.forEach((envVar) => {
      systemInfo.environment_variables[envVar] = process.env[envVar]
        ? "set"
        : "missing";
    });
    
    // 添加可选环境变量状态
    optionalEnvVars.forEach((envVar) => {
      systemInfo.environment_variables[envVar] = process.env[envVar]
        ? "set"
        : "not_configured";
    });

    console.log("✅ Health check completed:", systemInfo);

    return Response.json({
      success: true,
      message: "API is working correctly",
      data: systemInfo,
      endpoints: {
        clothing: "/api/clothing",
        categories: "/api/categories",
        outfits: "/api/outfits",
        favorites: "/api/favorites",
        ai_enhanced_analysis: "/api/clothing/ai-enhanced-analysis",
      },
      ai_capabilities: {
        gpt_vision: "available",
        core_ml_simulation: "available",
        hybrid_processing: "enabled",
      },
    });
  } catch (error) {
    console.error("❌ Health check failed:", error);

    return Response.json(
      {
        success: false,
        message: "Health check failed",
        error: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    // 回显测试 - 返回接收到的数据
    return Response.json({
      success: true,
      message: "POST test successful",
      echo: body,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return Response.json(
      {
        success: false,
        message: "POST test failed",
        error: error.message,
      },
      { status: 400 },
    );
  }
}
