/**
 * ⚠️ 已废弃：此 API 已被整合到 /api/clothing/analyze
 *
 * 旧版使用 GPT-4 Vision 进行方向检测的 API
 * 新版已迁移到 GPT-4o-mini，并集成到衣物分析 API 中
 *
 * 如需方向检测，请使用：
 * POST /api/clothing/analyze
 * 返回结果会包含 orientation 字段
 */

export async function POST(request) {
  return Response.json(
    {
      error: "API已废弃",
      message: "此 API 已整合到 /api/clothing/analyze，请使用新版 API",
      migration_guide: {
        old_api: "POST /api/coreml/orientation",
        new_api: "POST /api/clothing/analyze",
        changes: [
          "方向检测已集成到 AI 分析中",
          "使用 GPT-4o-mini 替代 GPT-4 Vision",
          "一次调用完成分析和方向检测",
          "返回结果中包含 orientation 字段",
        ],
        response_format: {
          orientation: {
            needs_rotation: "boolean",
            suggested_rotation: "0 | 90 | -90 | 180",
            confidence: "0-1",
            reason: "string",
            detected_features: "string",
          },
        },
      },
    },
    { status: 410 }, // 410 Gone
  );
}

export async function GET(request) {
  return Response.json(
    {
      error: "API已废弃",
      message: "此 API 已整合到 /api/clothing/analyze",
      redirect: "/api/clothing/analyze",
    },
    { status: 410 },
  );
}
