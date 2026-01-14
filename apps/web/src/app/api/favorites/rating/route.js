import sql from "@/app/api/utils/sql";

/**
 * 更新收藏项目的评价
 */
export async function PUT(request) {
  try {
    const { group_id, category_type, rating } = await request.json();

    if (!group_id || !category_type) {
      return Response.json(
        { error: "Group ID and category type are required" },
        { status: 400 },
      );
    }

    if (rating < 0 || rating > 3) {
      return Response.json(
        { error: "Rating must be between 0 and 3" },
        { status: 400 },
      );
    }

    // 更新收藏组合中所有项目的评价
    const result = await sql`
      UPDATE favorites 
      SET rating = ${rating},
          updated_at = CURRENT_TIMESTAMP
      WHERE group_id = ${group_id} 
        AND category_type = ${category_type}
      RETURNING id, rating
    `;

    if (result.length === 0) {
      return Response.json(
        { error: "No favorite items found to update" },
        { status: 404 },
      );
    }

    console.log(
      `✅ Updated rating for group ${group_id} (${category_type}) to ${rating}`,
    );

    return Response.json({
      success: true,
      message: "Rating updated successfully",
      updated_count: result.length,
      rating: rating,
    });
  } catch (error) {
    console.error("❌ Error updating favorite rating:", error);
    return Response.json(
      {
        error: "Failed to update rating",
        details: error.message,
      },
      { status: 500 },
    );
  }
}

/**
 * 获取收藏项目的评价
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const group_id = searchParams.get("group_id");
    const category_type = searchParams.get("category_type");

    if (!group_id || !category_type) {
      return Response.json(
        { error: "Group ID and category type are required" },
        { status: 400 },
      );
    }

    // 获取收藏组合的评价（取第一个项目的评价作为组合评价）
    const result = await sql`
      SELECT rating
      FROM favorites 
      WHERE group_id = ${group_id} 
        AND category_type = ${category_type}
      LIMIT 1
    `;

    const rating = result.length > 0 ? result[0].rating : 0;

    return Response.json({
      success: true,
      group_id,
      category_type,
      rating,
    });
  } catch (error) {
    console.error("❌ Error getting favorite rating:", error);
    return Response.json(
      {
        error: "Failed to get rating",
        details: error.message,
      },
      { status: 500 },
    );
  }
}
