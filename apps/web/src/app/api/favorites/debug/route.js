import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const body = await request.json();
    console.log("DEBUG: Received request body:", JSON.stringify(body, null, 2));

    // 检查数据库连接
    const testQuery = await sql`SELECT 1 as test`;
    console.log("DEBUG: Database connection test:", testQuery);

    // 检查衣物表
    const clothingCount =
      await sql`SELECT COUNT(*) as count FROM clothing_items`;
    console.log("DEBUG: Clothing items count:", clothingCount);

    // 检查收藏表
    const favoritesCount = await sql`SELECT COUNT(*) as count FROM favorites`;
    console.log("DEBUG: Favorites count:", favoritesCount);

    // 检查传入的衣物ID是否存在
    if (body.clothing_items && Array.isArray(body.clothing_items)) {
      const clothingIds = body.clothing_items.map((item) => item.id);
      console.log("DEBUG: Checking clothing IDs:", clothingIds);

      const existingItems = await sql`
        SELECT id, name FROM clothing_items WHERE id = ANY(${clothingIds})
      `;
      console.log("DEBUG: Existing clothing items:", existingItems);
    }

    // 检查现有的收藏组合
    const existingGroups = await sql`
      SELECT DISTINCT group_name, category_type, season, created_at 
      FROM favorites 
      WHERE group_name IS NOT NULL 
      ORDER BY created_at DESC
      LIMIT 10
    `;
    console.log("DEBUG: Recent favorite groups:", existingGroups);

    return Response.json({
      success: true,
      debug_info: {
        request_body: body,
        database_connected: testQuery.length > 0,
        clothing_count: clothingCount[0]?.count || 0,
        favorites_count: favoritesCount[0]?.count || 0,
        recent_groups: existingGroups,
      },
    });
  } catch (error) {
    console.error("DEBUG: Error occurred:", error);
    console.error("DEBUG: Error stack:", error.stack);

    return Response.json(
      {
        success: false,
        error: error.message,
        stack: error.stack,
      },
      { status: 500 },
    );
  }
}
