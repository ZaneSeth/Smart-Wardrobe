// 🎯 豆包视频生成API修复测试 - 使用截图中的正确模型名称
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

    console.log("🧪 开始修复版豆包视频生成API测试:", {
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

    // 🎯 基于截图信息的正确测试配置
    const testConfigs = [
      {
        name: "🔥 官方文档确认的模型名称 (最新发现)",
        endpoint: `${DOUBAO_API_BASE}/contents/generations/tasks`,
        priority: 1, // 最高优先级
        body: {
          model: "doubao-seedance-1-0-pro-250528", // 官方文档截图中的确切名称
          content: content,
        },
        notes: "官方API文档截图确认: 全小写+连字符+日期后缀-250528",
      },
      {
        name: "截图确认的正确模型名称 (大写D + 点号)",
        endpoint: `${DOUBAO_API_BASE}/contents/generations/tasks`,
        priority: 2,
        body: {
          model: "Doubao-Seedance-1.0-pro", // 截图中的确切名称
          content: content,
        },
        notes: "截图显示: 10并发数, 600RPM限制",
      },
      {
        name: "小写版本的正确模型名称",
        endpoint: `${DOUBAO_API_BASE}/contents/generations/tasks`,
        priority: 3,
        body: {
          model: "doubao-seedance-1.0-pro", // 小写版本，保持点号
          content: content,
        },
        notes: "如果API要求小写格式",
      },
      {
        name: "使用接入点ID (备选方案)",
        endpoint: `${DOUBAO_API_BASE}/contents/generations/tasks`,
        priority: 4,
        body: {
          model: "ep-m-20251112122034-5qh44", // 你的接入点ID
          content: content,
        },
        notes: "接入点方式，无限流显示",
      },
      {
        name: "连字符格式 (旧版本对比)",
        endpoint: `${DOUBAO_API_BASE}/contents/generations/tasks`,
        priority: 5,
        body: {
          model: "doubao-seedance-1-0-pro", // 连字符版本，用作对比
          content: content,
        },
        notes: "旧版本格式，预期失败",
      },
    ];

    const results = [];
    const startTestTime = Date.now();

    // 按优先级排序测试
    testConfigs.sort((a, b) => a.priority - b.priority);

    // 依次测试每个配置
    for (const config of testConfigs) {
      console.log(`\n🔍 测试配置 [优先级 ${config.priority}]: ${config.name}`);
      console.log(`📍 端点: ${config.endpoint}`);
      console.log(`🎯 模型: ${config.body.model}`);
      console.log(`📝 说明: ${config.notes}`);

      try {
        const startTime = Date.now();

        // 添加请求头以支持流式响应
        const response = await fetch(config.endpoint, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${DOUBAO_API_KEY}`,
            "Content-Type": "application/json",
            Accept: "application/json",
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
          priority: config.priority,
          success: response.ok,
          status: response.status,
          statusText: response.statusText,
          responseTime: responseTime,
          headers: Object.fromEntries(response.headers.entries()),
          data: responseData,
          error: response.ok ? null : responseData,
          notes: config.notes,
        };

        results.push(result);

        // 详细分析响应
        if (response.ok && responseData.id) {
          console.log(`✅ ${config.name} 成功！`);
          console.log(`🆔 任务ID: ${responseData.id}`);

          // 如果是最高优先级的配置成功了，标记为推荐
          if (config.priority === 1) {
            result.recommended = true;
            result.reason = "截图确认的正确模型名称";
          }
        } else {
          console.log(`❌ ${config.name} 失败: HTTP ${response.status}`);
          if (responseData.error) {
            console.log(`错误详情:`, responseData.error);

            // 分析错误类型
            const errorMsg =
              responseData.error.message || JSON.stringify(responseData.error);
            if (errorMsg.includes("model") || errorMsg.includes("Model")) {
              result.errorType = "MODEL_NOT_FOUND";
              result.suggestion = "模型名称不正确或无访问权限";
            } else if (
              errorMsg.includes("rate") ||
              errorMsg.includes("limit")
            ) {
              result.errorType = "RATE_LIMIT";
              result.suggestion = "请求频率超限，注意600 RPM限制";
            } else if (
              errorMsg.includes("auth") ||
              errorMsg.includes("token")
            ) {
              result.errorType = "AUTH_ERROR";
              result.suggestion = "API Key权限问题";
            } else {
              result.errorType = "OTHER";
              result.suggestion = "其他API错误";
            }
          }
        }

        // 如果高优先级的配置成功，可以提前停止测试
        if (response.ok && config.priority <= 2) {
          console.log(`🎯 找到工作的配置，优先级: ${config.priority}`);
          result.skipRemainingTests = true;
        }
      } catch (error) {
        console.error(`❌ ${config.name} 网络错误:`, error.message);
        results.push({
          config: config.name,
          endpoint: config.endpoint,
          model: config.body.model,
          priority: config.priority,
          success: false,
          error: {
            name: error.name,
            message: error.message,
            stack: error.stack?.substring(0, 500),
          },
          notes: config.notes,
          errorType: "NETWORK_ERROR",
          suggestion: "检查网络连接或API服务状态",
        });
      }

      // 如果找到推荐的工作配置，可以跳出循环
      const currentResult = results[results.length - 1];
      if (currentResult?.skipRemainingTests) {
        console.log("🚀 找到最佳配置，停止后续测试");
        break;
      }
    }

    const totalTestTime = Date.now() - startTestTime;

    // 分析结果
    const successful = results.filter((r) => r.success);
    const failed = results.filter((r) => !r.success);
    const recommended = results.find((r) => r.recommended);

    // 提取成功的任务ID
    const taskIds = successful.map((r) => r.data?.id).filter((id) => id);

    // 错误分析
    const errorAnalysis = failed.reduce((acc, result) => {
      const type = result.errorType || "UNKNOWN";
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {});

    // 生成建议
    let recommendation = "";
    let nextSteps = "";

    if (recommended) {
      recommendation = `🎯 推荐使用: ${recommended.model} (${recommended.reason})`;
      nextSteps = `使用模型名称 "${recommended.model}" 进行正式视频生成`;
    } else if (successful.length > 0) {
      const bestResult = successful[0]; // 按优先级排序，第一个就是最佳的
      recommendation = `✅ 可用模型: ${bestResult.model} (优先级: ${bestResult.priority})`;
      nextSteps = `使用模型名称 "${bestResult.model}" 进行视频生成`;
    } else {
      recommendation = "❌ 所有配置都失败";
      const mainError = Object.keys(errorAnalysis)[0];
      if (mainError === "MODEL_NOT_FOUND") {
        nextSteps = "检查模型名称权限或联系豆包技术支持确认可用模型";
      } else if (mainError === "RATE_LIMIT") {
        nextSteps = "等待几分钟后重试，注意600 RPM限制";
      } else if (mainError === "AUTH_ERROR") {
        nextSteps = "检查DOUBAO_API_KEY是否有效和完整";
      } else {
        nextSteps = "检查网络连接和API服务状态";
      }
    }

    // 返回测试结果
    return Response.json({
      success: successful.length > 0,
      message: "豆包视频生成API修复测试完成",
      endpoint: `${DOUBAO_API_BASE}/contents/generations/tasks`,
      testResults: results,
      summary: {
        total: results.length,
        successful: successful.length,
        failed: failed.length,
        taskIds: taskIds,
        totalTestTime: `${totalTestTime}ms`,
        recommendedModel: recommended?.model || null,
      },
      analysis: {
        recommendation: recommendation,
        errorAnalysis: errorAnalysis,
        modelValidation: {
          screenshotConfirmed: "Doubao-Seedance-1.0-pro",
          tested: results.map((r) => r.model),
          working: successful.map((r) => r.model),
        },
        rateLimit: "600 RPM, 10并发数 (截图确认)",
      },
      nextSteps: nextSteps,
      debugInfo: {
        apiKey: `${DOUBAO_API_KEY.substring(0, 8)}***`,
        contentFormat: "image_url + text",
        testPriority: "基于截图信息优先级排序",
      },
    });
  } catch (error) {
    console.error("❌ 修复测试API完整错误:", {
      name: error.name,
      message: error.message,
      stack: error.stack?.substring(0, 500),
    });

    return Response.json(
      {
        error: "修复测试失败",
        details: error.message,
        errorType: error.name || "UNKNOWN_ERROR",
        suggestion: "检查请求格式或API配置",
      },
      { status: 500 },
    );
  }
}

// GET方法 - 查询任务状态或连通性测试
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
    const action = searchParams.get("action") || "connectivity";

    // 查询任务状态
    if (taskId) {
      console.log("🔍 查询任务状态:", taskId);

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

    // 基本连通性和模型测试
    if (action === "models") {
      console.log("🌐 测试可用模型...");

      try {
        const response = await fetch(`${DOUBAO_API_BASE}/models`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${DOUBAO_API_KEY}`,
            "Content-Type": "application/json",
          },
        });

        const responseText = await response.text();
        let responseData;
        try {
          responseData = JSON.parse(responseText);
        } catch (e) {
          responseData = { raw: responseText };
        }

        // 筛选视频生成相关模型
        const videoModels =
          responseData?.data?.filter(
            (m) =>
              m.id?.toLowerCase().includes("seedance") ||
              m.id?.toLowerCase().includes("video"),
          ) || [];

        return Response.json({
          status: response.ok ? "✅ 模型查询成功" : "❌ 模型查询失败",
          apiKey: `${DOUBAO_API_KEY.substring(0, 8)}***`,
          baseUrl: DOUBAO_API_BASE,
          testEndpoint: "/models",
          correctEndpoint: "/contents/generations/tasks",
          response: {
            status: response.status,
            statusText: response.statusText,
            data: responseData,
          },
          videoModels: videoModels,
          screenshotModel: "Doubao-Seedance-1.0-pro",
          recommendation:
            videoModels.length > 0
              ? `找到 ${videoModels.length} 个视频模型`
              : "使用截图确认的模型名称: Doubao-Seedance-1.0-pro",
        });
      } catch (error) {
        return Response.json({
          status: "❌ 模型查询失败",
          error: error.message,
          apiKey: DOUBAO_API_KEY
            ? `${DOUBAO_API_KEY.substring(0, 8)}***`
            : "未设置",
        });
      }
    }

    // 默认连通性测试
    console.log("🌐 测试基本连通性...");

    const testResponse = await fetch(`${DOUBAO_API_BASE}/models`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${DOUBAO_API_KEY}`,
        "Content-Type": "application/json",
      },
    });

    return Response.json({
      status: testResponse.ok ? "✅ 连接正常" : "❌ 连接失败",
      apiKey: `${DOUBAO_API_KEY.substring(0, 8)}***`,
      baseUrl: DOUBAO_API_BASE,
      httpStatus: testResponse.status,
      screenshotConfirmed: {
        model: "Doubao-Seedance-1.0-pro",
        limits: "10并发数, 600RPM",
        接入点: "ep-m-20251112122034-5qh44",
      },
      nextStep: "运行POST测试以验证视频生成功能",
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
