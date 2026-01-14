import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    console.log("Checking for orphaned favorites...");

    // 查找所有孤儿收藏记录（引用了不存在的衣物）
    const orphanedFavorites = await sql`
      SELECT 
        f.id,
        f.clothing_item_id,
        f.category_type,
        f.season,
        f.group_id,
        f.group_name,
        f.created_at
      FROM favorites f
      LEFT JOIN clothing_items ci ON f.clothing_item_id = ci.id
      WHERE ci.id IS NULL
      ORDER BY f.created_at DESC
    `;

    // 统计信息
    const stats = {
      orphanedCount: orphanedFavorites.length,
      orphanedFavorites: orphanedFavorites,
      checkTime: new Date().toISOString(),
    };

    if (orphanedFavorites.length > 0) {
      // 按类别统计孤儿记录
      const categoryStats = {};
      orphanedFavorites.forEach((fav) => {
        const key = `${fav.category_type}_${fav.season}`;
        if (!categoryStats[key]) {
          categoryStats[key] = {
            category_type: fav.category_type,
            season: fav.season,
            count: 0,
          };
        }
        categoryStats[key].count++;
      });

      stats.categoryBreakdown = Object.values(categoryStats);

      console.log(`Found ${orphanedFavorites.length} orphaned favorites`);
    } else {
      console.log("No orphaned favorites found");
    }

    // 同时检查数据完整性
    const integrityStats = await sql`
      SELECT 
        COUNT(*) as total_favorites,
        COUNT(ci.id) as valid_favorites,
        COUNT(*) - COUNT(ci.id) as orphaned_favorites
      FROM favorites f
      LEFT JOIN clothing_items ci ON f.clothing_item_id = ci.id
    `;

    stats.integrityCheck = integrityStats[0];

    return Response.json(stats);
  } catch (error) {
    console.error("Error checking orphaned favorites:", error);

    return Response.json(
      {
        error: error.message,
        checkTime: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}

// 可以添加一个清理孤儿记录的POST方法
export async function POST(request) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === "cleanup") {
      console.log("Cleaning up orphaned favorites...");

      // 删除所有孤儿收藏记录
      const deletedRecords = await sql`
        DELETE FROM favorites 
        WHERE clothing_item_id NOT IN (
          SELECT id FROM clothing_items
        )
        RETURNING id, clothing_item_id, category_type, season
      `;

      console.log(`Cleaned up ${deletedRecords.length} orphaned favorites`);

      return Response.json({
        action: "cleanup",
        deletedCount: deletedRecords.length,
        deletedRecords,
        cleanupTime: new Date().toISOString(),
      });
    } else {
      return Response.json(
        {
          error:
            "Invalid action. Use action: 'cleanup' to clean up orphaned records.",
        },
        { status: 400 },
      );
    }
  } catch (error) {
    console.error("Error during cleanup:", error);

    return Response.json(
      {
        error: error.message,
        cleanupTime: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}
