/**
 * GPT-4o-mini 测试端点
 * 通过 GPTsAPI (api.gptsapi.net) 访问 GPT-4o-mini
 */

const GPTSAPI_BASE_URL = "https://api.gptsapi.net/v1";
const GPTSAPI_MODEL = "gpt-4o-mini";

export async function GET(request) {
  try {
    const apiKey = process.env.GPTSAPI_API_KEY;

    if (!apiKey) {
      return Response.json(
        {
          success: false,
          error: "GPTSAPI_API_KEY 未配置",
          solution: {
            message: "需要配置 GPTsAPI 密钥",
            steps: [
              "1. 访问 https://gptsapi.net 注册账号",
              "2. 获取你的 API Key",
              "3. 在 Anything Project Settings → Secrets 添加",
              "4. 密钥名称: GPTSAPI_API_KEY",
              "5. 保存后刷新页面测试",
            ],
          },
          timestamp: new Date().toISOString(),
        },
        { status: 500 },
      );
    }

    // 返回配置状态
    return Response.json({
      success: true,
      status: "configured",
      config: {
        api_key_configured: true,
        api_key_preview: `${apiKey.substring(0, 8)}...${apiKey.substring(apiKey.length - 4)}`,
        api_key_length: apiKey.length,
        base_url: GPTSAPI_BASE_URL,
        model: GPTSAPI_MODEL,
      },
      message: "配置检查通过，使用 POST 请求进行实际测试",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ GPT-4o-mini 配置检查失败:", error);
    return Response.json(
      {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}

/**
 * POST - 测试 GPT-4o-mini 实际调用
 */
export async function POST(request) {
  try {
    const { test_message, test_image_url } = await request.json();
    const apiKey = process.env.GPTSAPI_API_KEY;

    if (!apiKey) {
      return Response.json(
        {
          success: false,
          error: "GPTSAPI_API_KEY 未配置",
        },
        { status: 500 },
      );
    }

    console.log("🧪 开始 GPT-4o-mini 测试...");
    console.log("🌐 Base URL:", GPTSAPI_BASE_URL);
    console.log("🤖 模型:", GPTSAPI_MODEL);

    const startTime = Date.now();

    // 构建消息
    const messages = [];

    if (test_image_url) {
      // 图片分析模式
      console.log("📸 测试图片分析:", test_image_url);
      messages.push({
        role: "user",
        content: [
          {
            type: "text",
            text:
              test_message ||
              '请分析这张衣物图片，返回 JSON 格式：{"category": "分类", "color": "颜色", "style": "风格", "description": "描述"}',
          },
          {
            type: "image_url",
            image_url: {
              url: test_image_url,
            },
          },
        ],
      });
    } else {
      // 纯文本模式
      console.log("💬 测试文本对话");
      messages.push({
        role: "user",
        content: test_message || "你好，请用中文回答：什么是智能衣橱？",
      });
    }

    // 调用 GPTsAPI (GPT-4o-mini)
    const response = await fetch(`${GPTSAPI_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: GPTSAPI_MODEL,
        messages: messages,
        max_tokens: 500,
      }),
    });

    const processingTime = Date.now() - startTime;

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ GPTsAPI 调用失败:", errorText);

      // 尝试解析错误
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch {
        errorData = { message: errorText };
      }

      return Response.json(
        {
          success: false,
          error: `GPTsAPI 错误: ${response.status} ${response.statusText}`,
          error_details: errorData,
          timestamp: new Date().toISOString(),
        },
        { status: 500 },
      );
    }

    const data = await response.json();
    const aiResponse = data.choices?.[0]?.message?.content || "";

    console.log("✅ GPT-4o-mini 测试完成");
    console.log("📝 AI 回复:", aiResponse.substring(0, 200));

    return Response.json({
      success: true,
      test_result: {
        api_callable: true,
        processing_time: processingTime,
        model: GPTSAPI_MODEL,
        base_url: GPTSAPI_BASE_URL,
        ai_response: aiResponse,
        usage: data.usage,
      },
      raw_response: data,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ GPT-4o-mini 测试失败:", error);
    return Response.json(
      {
        success: false,
        error: error.message,
        error_details: error.stack,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}
