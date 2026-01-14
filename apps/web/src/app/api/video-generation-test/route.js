// 🎯 豆包视频生成API测试 - 使用官方正确端点
const DOUBAO_API_BASE = "https://ark.cn-beijing.volces.com/api/v3";
const DOUBAO_API_KEY = process.env.DOUBAO_API_KEY;

export async function POST(request) {
  try {
    // 检查API Key
    if (!DOUBAO_API_KEY) {
      console.error("DOUBAO_API_KEY未配置");
      return Response.json({ error: "API Key未配置" }, { status: 500 });
    }

    const {
      userPhotoUrl,
      clothingItems,
      prompt,
      options = {},
    } = await request.json();

    console.log("🧪 开始豆包视频生成API测试:", {
      userPhotoUrl: userPhotoUrl ? "✅ 已提供" : "❌ 未提供",
      clothingItemsCount: clothingItems?.length || 0,
      prompt: prompt?.substring(0, 50) + "..." || "无",
      options,
    });

    // 构建正确的content格式
    const content = [];

    // 添加用户照片
    if (userPhotoUrl) {
      content.push({
        type: "image_url",
        image_url: { url: userPhotoUrl },
      });
    }

    // 构建提示词
    let fullPrompt = prompt || "时尚模特展示服装，专业摄影风格";

    // 添加服装信息
    if (clothingItems && clothingItems.length > 0) {
      const clothingDesc = clothingItems.map((item) => item.name).join(", ");
      fullPrompt += `，穿着${clothingDesc}`;
    }

    // 添加视频参数
    const { ratio = "9:16", resolution = "720p", duration = 5 } = options;
    fullPrompt += ` --ratio ${ratio} --resolution ${resolution} --duration ${duration}`;

    content.push({
      type: "text",
      text: fullPrompt,
    });

    // 正确的豆包API端点测试配置
    const testConfigs = [
      {
        name: "豆包视频生成API（图生视频模型）",
        endpoint: `${DOUBAO_API_BASE}/contents/generations/tasks`,
        body: {
          model: "doubao-seedance-1-0-lite-i2v", // 图生视频模型
          content: content,
        },
      },
      {
        name: "豆包视频生成API（文生视频模型）",
        endpoint: `${DOUBAO_API_BASE}/contents/generations/tasks`,
        body: {
          model: "doubao-seedance-1-0-lite-t2v", // 文生视频模型
          content: content,
        },
      },
      {
        name: "豆包视频生成API（使用接入点ID）",
        endpoint: `${DOUBAO_API_BASE}/contents/generations/tasks`,
        body: {
          model: "ep-m-20251112122034-5qh44", // 使用接入点ID
          content: content,
        },
      },
      {
        name: "豆包视频生成API（通用lite模型）",
        endpoint: `${DOUBAO_API_BASE}/contents/generations/tasks`,
        body: {
          model: "doubao-seedance-lite", // 尝试简化版本的模型名
          content: content,
        },
      },
      {
        name: "豆包视频生成API（pro模型）",
        endpoint: `${DOUBAO_API_BASE}/contents/generations/tasks`,
        body: {
          model: "doubao-seedance-1-0-pro", // pro版本模型
          content: content,
        },
      },
    ];

    const results = [];

    // 依次测试每个配置
    for (const config of testConfigs) {
      console.log(`\n🔍 测试配置: ${config.name}`);
      console.log(`📍 端点: ${config.endpoint}`);
      console.log(`🎯 模型: ${config.body.model}`);

      try {
        const startTime = Date.now();

        const response = await fetch(config.endpoint, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${DOUBAO_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(config.body),
        });

        const responseTime = Date.now() - startTime;
        const responseText = await response.text();

        console.log(`📊 ${config.name} 响应:`, {
          status: response.status,
          statusText: response.statusText,
          responseTime: `${responseTime}ms`,
          bodyLength: responseText.length,
          bodyPreview:
            responseText.substring(0, 300) +
            (responseText.length > 300 ? "..." : ""),
        });

        let responseData;
        try {
          responseData = JSON.parse(responseText);
        } catch (e) {
          responseData = { raw: responseText };
        }

        const result = {
          config: config.name,
          endpoint: config.endpoint,
          model: config.body.model,
          success: response.ok,
          status: response.status,
          statusText: response.statusText,
          responseTime: responseTime,
          headers: Object.fromEntries(response.headers.entries()),
          data: responseData,
          error: response.ok ? null : responseData,
        };

        results.push(result);

        // 如果成功，记录任务ID
        if (response.ok && responseData.id) {
          console.log(`✅ ${config.name} 成功！任务ID: ${responseData.id}`);
        } else {
          console.log(`❌ ${config.name} 失败: HTTP ${response.status}`);
          if (responseData.error) {
            console.log(
              `错误详情: ${responseData.error.message || JSON.stringify(responseData.error)}`,
            );
          }
        }
      } catch (error) {
        console.error(`❌ ${config.name} 网络错误:`, error.message);
        results.push({
          config: config.name,
          endpoint: config.endpoint,
          model: config.body.model,
          success: false,
          error: {
            name: error.name,
            message: error.message,
            stack: error.stack?.substring(0, 500),
          },
        });
      }
    }

    // 分析结果
    const successful = results.filter((r) => r.success);
    const failed = results.filter((r) => !r.success);

    // 提取成功的任务ID
    const taskIds = successful.map((r) => r.data?.id).filter((id) => id);

    // 返回测试结果
    return Response.json({
      success: successful.length > 0,
      message: "豆包视频生成API测试完成",
      endpoint: `${DOUBAO_API_BASE}/contents/generations/tasks`,
      testResults: results,
      summary: {
        total: results.length,
        successful: successful.length,
        failed: failed.length,
        taskIds: taskIds,
      },
      analysis:
        successful.length > 0
          ? `✅ 找到 ${successful.length} 个工作端点，创建了 ${taskIds.length} 个任务`
          : "❌ 所有端点都失败",
      recommendation:
        successful.length > 0
          ? `推荐使用: ${successful[0].model} 模型`
          : "检查API Key权限或模型访问权限",
      nextSteps:
        taskIds.length > 0
          ? `可以使用任务ID查询生成状态: ${taskIds.join(", ")}`
          : null,
    });
  } catch (error) {
    console.error("❌ 测试API完整错误:", {
      name: error.name,
      message: error.message,
      stack: error.stack?.substring(0, 500),
    });

    return Response.json(
      {
        error: "测试失败",
        details: error.message,
        errorType: error.name || "UNKNOWN_ERROR",
      },
      { status: 500 },
    );
  }
}

// 简单的GET方法 - 测试连通性和查询任务
export async function GET(request) {
  try {
    if (!DOUBAO_API_KEY) {
      return Response.json({
        status: "❌ 配置错误",
        message: "DOUBAO_API_KEY未设置",
        apiKey: null,
      });
    }

    const { searchParams } = new URL(request.url);
    const taskId = searchParams.get("taskId");

    // 如果有taskId，查询任务状态
    if (taskId) {
      console.log("🔍 测试任务状态查询:", taskId);

      try {
        const response = await fetch(
          `${DOUBAO_API_BASE}/contents/generations/tasks/${taskId}`,
          {
            headers: {
              Authorization: `Bearer ${DOUBAO_API_KEY}`,
              "Content-Type": "application/json",
            },
          },
        );

        const responseText = await response.text();
        let responseData;
        try {
          responseData = JSON.parse(responseText);
        } catch (e) {
          responseData = { raw: responseText };
        }

        return Response.json({
          status: response.ok ? "✅ 查询成功" : "❌ 查询失败",
          taskId: taskId,
          endpoint: `/contents/generations/tasks/${taskId}`,
          response: {
            status: response.status,
            statusText: response.statusText,
            headers: Object.fromEntries(response.headers.entries()),
            data: responseData,
          },
        });
      } catch (error) {
        return Response.json({
          status: "❌ 查询失败",
          taskId: taskId,
          error: error.message,
        });
      }
    }

    // 基本连通性测试
    console.log("🌐 测试基本连通性...");

    const testResponse = await fetch(`${DOUBAO_API_BASE}/models`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${DOUBAO_API_KEY}`,
        "Content-Type": "application/json",
      },
    });

    const responseText = await testResponse.text();
    let responseData;
    try {
      responseData = JSON.parse(responseText);
    } catch (e) {
      responseData = { raw: responseText };
    }

    return Response.json({
      status: testResponse.ok ? "✅ 连接正常" : "❌ 连接失败",
      apiKey: `${DOUBAO_API_KEY.substring(0, 8)}***`,
      baseUrl: DOUBAO_API_BASE,
      testEndpoint: "/models",
      correctEndpoint: "/contents/generations/tasks",
      response: {
        status: testResponse.status,
        statusText: testResponse.statusText,
        headers: Object.fromEntries(testResponse.headers.entries()),
        data: responseData,
      },
      availableModels: responseData?.data
        ? responseData.data.filter((m) => m.id?.includes("seedance"))
        : null,
    });
  } catch (error) {
    return Response.json({
      status: "❌ 测试失败",
      error: error.message,
      apiKey: DOUBAO_API_KEY
        ? `${DOUBAO_API_KEY.substring(0, 8)}***`
        : "未设置",
    });
  }
}
