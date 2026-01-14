/**
 * GPT-4o Mini 配置检查 API
 * 验证 OpenAI API Key 是否正确配置并可用
 */
export async function GET() {
  try {
    // 检查 API Key 配置状态
    const apiKey = process.env.AUTHORIZATION__BEARER_OPENAI_API_KEY;

    const configStatus = {
      timestamp: new Date().toISOString(),
      api_key_configured: !!apiKey,
      api_key_preview: apiKey
        ? `${apiKey.substring(0, 7)}...${apiKey.substring(apiKey.length - 4)}`
        : null,
      api_key_length: apiKey ? apiKey.length : 0,
      api_key_format_valid: apiKey
        ? apiKey.startsWith("sk-") || apiKey.startsWith("sk-proj-")
        : false,
    };
    console.log("🔍 GPT-4o Mini 配置检查:", configStatus);
    return Response.json({
      success: true,
      status: "healthy",
      config: configStatus,
      recommendations: configStatus.api_key_configured
        ? ["✅ API Key 已配置", "建议运行实际测试验证功能"]
        : [
            "❌ 需要配置 AUTHORIZATION__BEARER_OPENAI_API_KEY",
            "前往 Project Settings → Secrets 添加密钥",
          ],
    });
  } catch (error) {
    console.error("❌ 配置检查失败:", error);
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
 * POST - 实际测试 GPT-4o Mini API 调用
 */
export async function POST(request) {
  try {
    const { test_image_url } = await request.json();
    // 使用默认测试图片（如果未提供）
    const imageUrl =
      test_image_url ||
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400";

    console.log("🧪 开始 GPT-4o Mini 实际测试...");
    console.log("📸 测试图片:", imageUrl);

    const startTime = Date.now();

    // 🔥 直接调用 OpenAI API，而不是通过 /api/clothing/analyze
    const apiKey = process.env.AUTHORIZATION__BEARER_OPENAI_API_KEY;

    if (!apiKey) {
      return Response.json(
        {
          success: false,
          error: "OpenAI API Key 未配置",
          timestamp: new Date().toISOString(),
        },
        { status: 500 },
      );
    }

    console.log("🔑 使用 API Key:", `${apiKey.substring(0, 7)}...`);

    // 直接调用 OpenAI GPT-4o Mini
    const openaiResponse = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: '请分析这件衣物，返回 JSON 格式：{\"category\": \"分类\", \"color\": \"颜色\", \"style\": \"风格\", \"description\": \"描述\"}',
                },
                {
                  type: "image_url",
                  image_url: {
                    url: imageUrl,
                  },
                },
              ],
            },
          ],
          max_tokens: 500,
          temperature: 0.3,
        }),
      },
    );

    const processingTime = Date.now() - startTime;

    if (!openaiResponse.ok) {
      const errorData = await openaiResponse.json().catch(() => ({}));
      console.error("❌ OpenAI API 调用失败:", errorData);

      // 检查是否是额度不足错误
      const errorStr = JSON.stringify(errorData);
      if (
        errorStr.includes("insufficient_quota") ||
        errorStr.includes("exceeded your current quota")
      ) {
        console.error("❌ OpenAI 额度不足");
        return Response.json(
          {
            success: false,
            error: "OpenAI 账户余额不足",
            error_type: "insufficient_quota",
            solution: {
              message: "你的 OpenAI 账户需要充值",
              steps: [
                "1. 访问 https://platform.openai.com/account/billing/overview",
                "2. 添加支付方式并充值至少 $5 USD",
                "3. 等待几分钟让余额生效",
                "4. 回来重新测试",
              ],
              billing_url:
                "https://platform.openai.com/account/billing/overview",
              usage_url: "https://platform.openai.com/account/usage",
            },
            raw_error: errorData,
            timestamp: new Date().toISOString(),
          },
          { status: 402 },
        );
      }

      return Response.json(
        {
          success: false,
          error: `OpenAI API 错误: ${openaiResponse.status} ${openaiResponse.statusText}`,
          error_details: errorData,
          timestamp: new Date().toISOString(),
        },
        { status: 500 },
      );
    }

    const openaiData = await openaiResponse.json();
    const aiResponse = openaiData.choices?.[0]?.message?.content || "";

    console.log("✅ GPT-4o Mini 测试完成:", aiResponse);

    return Response.json({
      success: true,
      test_result: {
        api_callable: true,
        processing_time: processingTime,
        model: "gpt-4o-mini",
        ai_response: aiResponse,
        tokens_used: openaiData.usage,
      },
      raw_response: openaiData,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ GPT-4o Mini 测试失败:", error);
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
