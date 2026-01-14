import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// GET /api/wear-records - 获取穿搭记录列表
export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "未授权" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const year = searchParams.get("year");
    const month = searchParams.get("month");
    const limit = parseInt(searchParams.get("limit") || "50");
    const offset = parseInt(searchParams.get("offset") || "0");

    let query = `
      SELECT 
        wh.id,
        wh.worn_date,
        wh.outfit_id,
        wh.clothing_item_id,
        wh.occasion_id,
        wh.location,
        wh.rating,
        wh.comfort_rating,
        wh.style_rating,
        wh.notes,
        wh.mood,
        wh.photo_url,
        wh.weather,
        wh.temperature_celsius,
        wh.met_people,
        o.name as outfit_name,
        o.image_url as outfit_image_url,
        o.description as outfit_description,
        oc.name as occasion_name,
        oc.formality_level,
        ci.name as item_name,
        ci.image_url as item_image_url,
        ci.category_id,
        c.name as category_name
      FROM wear_history wh
      LEFT JOIN outfits o ON wh.outfit_id = o.id
      LEFT JOIN occasions oc ON wh.occasion_id = oc.id
      LEFT JOIN clothing_items ci ON wh.clothing_item_id = ci.id
      LEFT JOIN categories c ON ci.category_id = c.id
      WHERE wh.user_id = $1
    `;

    const params = [session.user.id.toString()];
    let paramCount = 1;

    // 按年月筛选
    if (year && month) {
      paramCount++;
      query += ` AND EXTRACT(YEAR FROM wh.worn_date) = $${paramCount}`;
      params.push(parseInt(year));

      paramCount++;
      query += ` AND EXTRACT(MONTH FROM wh.worn_date) = $${paramCount}`;
      params.push(parseInt(month));
    }

    query += ` ORDER BY wh.worn_date DESC, wh.created_at DESC`;

    paramCount++;
    query += ` LIMIT $${paramCount}`;
    params.push(limit);

    paramCount++;
    query += ` OFFSET $${paramCount}`;
    params.push(offset);

    const records = await sql(query, params);

    // 获取总数
    let countQuery = `
      SELECT COUNT(*) as total
      FROM wear_history wh
      WHERE wh.user_id = $1
    `;
    const countParams = [session.user.id.toString()];

    if (year && month) {
      countQuery += ` AND EXTRACT(YEAR FROM wh.worn_date) = $2 AND EXTRACT(MONTH FROM wh.worn_date) = $3`;
      countParams.push(parseInt(year), parseInt(month));
    }

    const [{ total }] = await sql(countQuery, countParams);

    return Response.json({
      success: true,
      records,
      total: parseInt(total),
      limit,
      offset,
    });
  } catch (error) {
    console.error("Error fetching wear records:", error);
    return Response.json(
      { error: "获取穿搭记录失败", details: error.message },
      { status: 500 },
    );
  }
}

// POST /api/wear-records - 创建穿搭记录
export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "未授权" }, { status: 401 });
    }

    const body = await request.json();
    const {
      outfit_id,
      clothing_item_id,
      occasion_id,
      worn_date,
      location,
      rating,
      comfort_rating,
      style_rating,
      notes,
      mood,
      weather,
      temperature_celsius,
      met_people, // Array of names
    } = body;

    // 验证必填项
    if (!outfit_id && !clothing_item_id) {
      return Response.json(
        { error: "必须提供搭配ID或衣物ID" },
        { status: 400 },
      );
    }

    // 插入记录
    const insertQuery = `
      INSERT INTO wear_history (
        user_id,
        outfit_id,
        clothing_item_id,
        occasion_id,
        worn_date,
        location,
        rating,
        comfort_rating,
        style_rating,
        notes,
        mood,
        weather,
        temperature_celsius,
        met_people
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING id, worn_date, created_at
    `;

    const [record] = await sql(insertQuery, [
      session.user.id.toString(),
      outfit_id || null,
      clothing_item_id || null,
      occasion_id || null,
      worn_date || new Date().toISOString().split("T")[0],
      location || null,
      rating || null,
      comfort_rating || null,
      style_rating || null,
      notes || null,
      mood || null,
      weather || null,
      temperature_celsius || null,
      met_people ? JSON.stringify(met_people) : null,
    ]);

    return Response.json({
      success: true,
      record,
      message: "穿搭记录已保存",
    });
  } catch (error) {
    console.error("Error creating wear record:", error);
    return Response.json(
      { error: "保存穿搭记录失败", details: error.message },
      { status: 500 },
    );
  }
}
