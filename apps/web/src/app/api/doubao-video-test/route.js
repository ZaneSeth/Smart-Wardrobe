export async function POST(request) {
  try {
    const body = await request.json();
    const { testMode, imageUrl, textPrompt, endpointId, options } = body;

    console.log("🧪 豆包视频生成API测试开始");
    console.log("📦 请求参数:", { testMode, endpointId, options });

    // 验证必要参数
    if (!endpointId) {
      return Response.json(
        { error: { message: "缺少接入点ID", code: "MISSING_ENDPOINT" } },
        { status: 400 },
      );
    }

    if (!textPrompt) {
      return Response.json(
        { error: { message: "缺少文本提示词", code: "MISSING_PROMPT" } },
        { status: 400 },
      );
    }

    if (testMode === "image-to-video" && !imageUrl) {
      return Response.json(
        {
          error: {
            message: "图生视频模式需要提供图片URL",
            code: "MISSING_IMAGE",
          },
        },
        { status: 400 },
      );
    }

    // 🚀 修复：构建正确的content格式（而不是错误的request格式）
    const content = [];

    // 添加图片（如果是图生视频模式）
    if (testMode === "image-to-video" && imageUrl) {
      content.push({
        type: "image_url",
        image_url: { url: imageUrl },
      });
    }

    // 构建完整的提示词，包含视频参数
    let fullPrompt = textPrompt;
    const {
      ratio = "9:16",
      resolution = "720p",
      duration = 5,
      framerate = 24,
    } = options || {};

    // 将视频参数添加到提示词中（豆包支持的格式）
    fullPrompt += ` --ratio ${ratio} --resolution ${resolution} --duration ${duration} --fps ${framerate}`;

    // 添加文本内容
    content.push({
      type: "text",
      text: fullPrompt,
    });

    // ✅ 使用正确的豆包API格式
    const requestBody = {
      model: endpointId,
      content: content, // 🎯 关键修复：使用content而不是request
    };

    console.log(
      "📤 发送到豆包API的请求体（修复版）:",
      JSON.stringify(requestBody, null, 2),
    );

    // 调用豆包API
    const startTime = Date.now();

    const response = await fetch(
      "https://ark.cn-beijing.volces.com/api/v3/contents/generations/tasks",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.DOUBAO_API_KEY}`,
        },
        body: JSON.stringify(requestBody),
      },
    );

    const responseTime = Date.now() - startTime;
    const responseText = await response.text();

    console.log(`📊 豆包API响应状态: ${response.status}`);
    console.log(`⏱️ 响应时间: ${responseTime}ms`);
    console.log("📄 响应内容:", responseText);

    let responseData;
    try {
      responseData = JSON.parse(responseText);
    } catch (parseError) {
      responseData = { rawResponse: responseText };
    }

    // 构建测试结果
    const testResult = {
      success: response.ok,
      status: response.status,
      statusText: response.statusText,
      responseTime,
      testConfig: {
        mode: testMode,
        endpoint: endpointId,
        hasImage: testMode === "image-to-video" && !!imageUrl,
        promptLength: textPrompt.length,
        options,
      },
      request: {
        url: "https://ark.cn-beijing.volces.com/api/v3/contents/generations/tasks",
        method: "POST",
        body: requestBody,
      },
      response: {
        headers: Object.fromEntries(response.headers.entries()),
        data: responseData,
      },
    };

    if (response.ok) {
      console.log("✅ 豆包API调用成功");

      // 如果是异步任务，提取任务ID
      if (responseData.id) {
        testResult.taskId = responseData.id;
        testResult.message = "视频生成任务已启动，可使用任务ID查询进度";
      }

      return Response.json(testResult, { status: 200 });
    } else {
      console.log("❌ 豆包API调用失败");

      // 分析不同类型的错误
      let errorAnalysis = "未知错误";

      if (response.status === 404) {
        errorAnalysis = "模型或接入点不存在，或者没有访问权限";
      } else if (response.status === 400) {
        if (responseData?.error?.message?.includes("image not found")) {
          errorAnalysis = "图片URL无法访问，请检查图片链接是否有效";
        } else if (responseData?.error?.message?.includes("image_url")) {
          errorAnalysis = "图片URL参数格式错误";
        } else {
          errorAnalysis = "请求参数错误，请检查输入数据";
        }
      } else if (response.status === 401) {
        errorAnalysis = "API密钥无效或已过期";
      } else if (response.status === 403) {
        errorAnalysis = "没有访问权限，可能是模型未开通或配额不足";
      } else if (response.status === 429) {
        errorAnalysis = "请求频率过高，请稍后再试";
      } else if (response.status >= 500) {
        errorAnalysis = "豆包API服务端错误，请稍后重试";
      }

      testResult.errorAnalysis = errorAnalysis;

      return Response.json(testResult, { status: response.status });
    }
  } catch (error) {
    console.error("🚨 豆包视频测试API错误:", error);

    return Response.json(
      {
        success: false,
        error: {
          name: error.name,
          message: error.message,
          stack: error.stack,
        },
        errorAnalysis: "服务器内部错误，请稍后重试",
      },
      { status: 500 },
    );
  }
}

// GET方法 - 支持连通性测试和任务状态查询
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const taskId = searchParams.get("taskId");

    // 如果提供了taskId，进行任务状态查询
    if (taskId) {
      console.log("🔍 查询任务状态:", taskId);

      const response = await fetch(
        `https://ark.cn-beijing.volces.com/api/v3/contents/generations/tasks/${taskId}`,
        {
          headers: {
            Authorization: `Bearer ${process.env.DOUBAO_API_KEY}`,
            "Content-Type": "application/json",
          },
        },
      );

      const responseText = await response.text();
      console.log(`📊 任务状态查询响应 (${response.status}):`, responseText);

      let responseData;
      try {
        responseData = JSON.parse(responseText);
      } catch (e) {
        responseData = { rawResponse: responseText };
      }

      // 计算进度百分比
      const getProgressFromStatus = (status) => {
        const statusMap = {
          created: 10,
          queued: 30,
          running: 60,
          succeeded: 100,
          failed: 0,
        };
        return statusMap[status] || 5;
      };

      const result = {
        success: response.ok,
        status: response.status,
        statusText: response.statusText,
        testType: "task_query",
        taskId: taskId,
        response: {
          headers: Object.fromEntries(response.headers.entries()),
          data: responseData,
        },
      };

      if (response.ok) {
        // 解析任务状态
        const taskStatus = responseData.status;
        const progress = getProgressFromStatus(taskStatus);

        result.taskInfo = {
          id: responseData.id || taskId,
          status: taskStatus,
          progress: progress,
          videoUrl: responseData.content?.video_url || null,
          error: responseData.error?.message || null,
          createdAt: responseData.created_at || null,
          updatedAt: responseData.updated_at || null,
          usage: responseData.usage || null,
        };

        result.message = `任务状态: ${taskStatus} (${progress}%)`;

        // 根据状态提供不同的消息
        if (taskStatus === "succeeded") {
          result.message = "✅ 视频生成成功！";
        } else if (taskStatus === "failed") {
          result.message = "❌ 视频生成失败";
        } else if (taskStatus === "running") {
          result.message = "🎬 视频生成中，请耐心等待...";
        } else if (taskStatus === "queued") {
          result.message = "⏳ 任务排队中...";
        } else if (taskStatus === "created") {
          result.message = "📋 任务已创建，等待开始...";
        }

        console.log("✅ 任务状态查询成功:", result.taskInfo);
      } else {
        // 查询失败
        let errorMessage = "查询失败";
        if (response.status === 404) {
          errorMessage = "任务不存在或已过期";
        } else if (response.status === 401) {
          errorMessage = "API密钥无效";
        } else if (response.status === 403) {
          errorMessage = "没有查询权限";
        }

        result.message = errorMessage;
        result.errorAnalysis = errorMessage;

        console.log("❌ 任务状态查询失败:", errorMessage);
      }

      return Response.json(result, { status: 200 });
    }

    // 如果没有taskId，进行连通性测试
    console.log("🔍 豆包API连通性测试");

    const response = await fetch(
      "https://ark.cn-beijing.volces.com/api/v3/models",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${process.env.DOUBAO_API_KEY}`,
          "Content-Type": "application/json",
        },
      },
    );

    const responseText = await response.text();
    let responseData;

    try {
      responseData = JSON.parse(responseText);
    } catch (e) {
      responseData = { rawResponse: responseText };
    }

    const testResult = {
      success: response.ok,
      status: response.status,
      statusText: response.statusText,
      testType: "connectivity",
      endpoint: "https://ark.cn-beijing.volces.com/api/v3/models",
      response: responseData,
      message: response.ok ? "豆包API连接正常" : "豆包API连接失败",
    };

    console.log(`📊 连通性测试结果: ${response.status}`);

    return Response.json(testResult, { status: 200 });
  } catch (error) {
    console.error("🚨 GET请求处理错误:", error);

    return Response.json(
      {
        success: false,
        testType: "error",
        error: {
          name: error.name,
          message: error.message,
        },
        message: "请求处理失败",
      },
      { status: 500 },
    );
  }
}
