import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// 获取用户偏好设置
export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "未授权" }, { status: 401 });
    }

    const userId = session.user.id;

    const preferences = await sql`
      SELECT 
        preferred_styles,
        color_preferences,
        color_dislikes,
        preferred_brands,
        default_season,
        default_occasion_id,
        wear_rotation_days,
        enable_outfit_reminders,
        enable_laundry_reminders,
        enable_wardrobe_suggestions,
        reminder_time,
        profile_public,
        share_statistics,
        measurement_unit,
        currency,
        language,
        timezone,
        created_at,
        updated_at
      FROM user_preferences
      WHERE user_id = ${userId}
      LIMIT 1
    `;

    if (!preferences || preferences.length === 0) {
      // 返回默认偏好
      return Response.json({
        preferences: {
          preferred_styles: [],
          color_preferences: [],
          color_dislikes: [],
          preferred_brands: [],
          default_season: "spring_summer",
          default_occasion_id: null,
          wear_rotation_days: 7,
          enable_outfit_reminders: false,
          enable_laundry_reminders: false,
          enable_wardrobe_suggestions: true,
          reminder_time: "08:00:00",
          profile_public: false,
          share_statistics: false,
          measurement_unit: "cm",
          currency: "CNY",
          language: "zh-CN",
          timezone: "Asia/Shanghai",
        },
      });
    }

    return Response.json({ preferences: preferences[0] });
  } catch (err) {
    console.error("GET /api/user/preferences 错误:", err);
    return Response.json({ error: "服务器内部错误" }, { status: 500 });
  }
}

// 更新用户偏好设置
export async function PUT(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "未授权" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();

    const {
      preferred_styles,
      color_preferences,
      color_dislikes,
      preferred_brands,
      default_season,
      default_occasion_id,
      wear_rotation_days,
      enable_outfit_reminders,
      enable_laundry_reminders,
      enable_wardrobe_suggestions,
      reminder_time,
      profile_public,
      share_statistics,
      measurement_unit,
      currency,
      language,
      timezone,
    } = body || {};

    // 检查是否已存在偏好设置
    const existing = await sql`
      SELECT id FROM user_preferences WHERE user_id = ${userId} LIMIT 1
    `;

    if (existing && existing.length > 0) {
      // 更新现有偏好
      const setClauses = [];
      const values = [];
      let paramCounter = 1;

      if (Array.isArray(preferred_styles)) {
        setClauses.push(`preferred_styles = $${paramCounter++}`);
        values.push(preferred_styles);
      }

      if (Array.isArray(color_preferences)) {
        setClauses.push(`color_preferences = $${paramCounter++}`);
        values.push(color_preferences);
      }

      if (Array.isArray(color_dislikes)) {
        setClauses.push(`color_dislikes = $${paramCounter++}`);
        values.push(color_dislikes);
      }

      if (Array.isArray(preferred_brands)) {
        setClauses.push(`preferred_brands = $${paramCounter++}`);
        values.push(preferred_brands);
      }

      if (typeof default_season === "string") {
        setClauses.push(`default_season = $${paramCounter++}`);
        values.push(default_season);
      }

      if (
        typeof default_occasion_id === "number" ||
        default_occasion_id === null
      ) {
        setClauses.push(`default_occasion_id = $${paramCounter++}`);
        values.push(default_occasion_id);
      }

      if (typeof wear_rotation_days === "number") {
        setClauses.push(`wear_rotation_days = $${paramCounter++}`);
        values.push(wear_rotation_days);
      }

      if (typeof enable_outfit_reminders === "boolean") {
        setClauses.push(`enable_outfit_reminders = $${paramCounter++}`);
        values.push(enable_outfit_reminders);
      }

      if (typeof enable_laundry_reminders === "boolean") {
        setClauses.push(`enable_laundry_reminders = $${paramCounter++}`);
        values.push(enable_laundry_reminders);
      }

      if (typeof enable_wardrobe_suggestions === "boolean") {
        setClauses.push(`enable_wardrobe_suggestions = $${paramCounter++}`);
        values.push(enable_wardrobe_suggestions);
      }

      if (typeof reminder_time === "string") {
        setClauses.push(`reminder_time = $${paramCounter++}`);
        values.push(reminder_time);
      }

      if (typeof profile_public === "boolean") {
        setClauses.push(`profile_public = $${paramCounter++}`);
        values.push(profile_public);
      }

      if (typeof share_statistics === "boolean") {
        setClauses.push(`share_statistics = $${paramCounter++}`);
        values.push(share_statistics);
      }

      if (typeof measurement_unit === "string") {
        setClauses.push(`measurement_unit = $${paramCounter++}`);
        values.push(measurement_unit);
      }

      if (typeof currency === "string") {
        setClauses.push(`currency = $${paramCounter++}`);
        values.push(currency);
      }

      if (typeof language === "string") {
        setClauses.push(`language = $${paramCounter++}`);
        values.push(language);
      }

      if (typeof timezone === "string") {
        setClauses.push(`timezone = $${paramCounter++}`);
        values.push(timezone);
      }

      if (setClauses.length === 0) {
        return Response.json({ error: "没有需要更新的字段" }, { status: 400 });
      }

      setClauses.push(`updated_at = CURRENT_TIMESTAMP`);

      const updateQuery = `
        UPDATE user_preferences 
        SET ${setClauses.join(", ")} 
        WHERE user_id = $${paramCounter}
        RETURNING *
      `;

      const updated = await sql(updateQuery, [...values, userId]);
      return Response.json({ preferences: updated[0] });
    } else {
      // 创建新偏好
      const insertQuery = `
        INSERT INTO user_preferences (
          user_id,
          preferred_styles,
          color_preferences,
          color_dislikes,
          preferred_brands,
          default_season,
          default_occasion_id,
          wear_rotation_days,
          enable_outfit_reminders,
          enable_laundry_reminders,
          enable_wardrobe_suggestions,
          reminder_time,
          profile_public,
          share_statistics,
          measurement_unit,
          currency,
          language,
          timezone
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
        RETURNING *
      `;

      const inserted = await sql(insertQuery, [
        userId,
        preferred_styles || [],
        color_preferences || [],
        color_dislikes || [],
        preferred_brands || [],
        default_season || "spring_summer",
        default_occasion_id || null,
        wear_rotation_days || 7,
        enable_outfit_reminders !== undefined ? enable_outfit_reminders : false,
        enable_laundry_reminders !== undefined
          ? enable_laundry_reminders
          : false,
        enable_wardrobe_suggestions !== undefined
          ? enable_wardrobe_suggestions
          : true,
        reminder_time || "08:00:00",
        profile_public !== undefined ? profile_public : false,
        share_statistics !== undefined ? share_statistics : false,
        measurement_unit || "cm",
        currency || "CNY",
        language || "zh-CN",
        timezone || "Asia/Shanghai",
      ]);

      return Response.json({ preferences: inserted[0] });
    }
  } catch (err) {
    console.error("PUT /api/user/preferences 错误:", err);
    return Response.json({ error: "服务器内部错误" }, { status: 500 });
  }
}
