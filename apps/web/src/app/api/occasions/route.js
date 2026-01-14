import sql from "@/app/api/utils/sql";

// GET /api/occasions - 获取场合列表
export async function GET(request) {
  try {
    const occasions = await sql`
      SELECT 
        id,
        name,
        description,
        formality_level,
        season_preference,
        color_suggestions,
        style_tags
      FROM occasions
      ORDER BY formality_level ASC, name ASC
    `;

    return Response.json({
      success: true,
      occasions,
    });
  } catch (error) {
    console.error("Error fetching occasions:", error);
    return Response.json(
      { error: "获取场合列表失败", details: error.message },
      { status: 500 },
    );
  }
}

// POST /api/occasions - 创建场合
export async function POST(request) {
  try {
    const body = await request.json();
    const {
      name,
      description,
      formality_level,
      season_preference,
      color_suggestions,
      style_tags,
    } = body;

    if (!name) {
      return Response.json({ error: "场合名称不能为空" }, { status: 400 });
    }

    const [occasion] = await sql`
      INSERT INTO occasions (
        name,
        description,
        formality_level,
        season_preference,
        color_suggestions,
        style_tags
      ) VALUES (
        ${name},
        ${description || null},
        ${formality_level || 3},
        ${season_preference || null},
        ${color_suggestions || null},
        ${style_tags || null}
      )
      RETURNING *
    `;

    return Response.json({
      success: true,
      occasion,
    });
  } catch (error) {
    console.error("Error creating occasion:", error);
    return Response.json(
      { error: "创建场合失败", details: error.message },
      { status: 500 },
    );
  }
}
