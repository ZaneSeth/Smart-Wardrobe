import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// GET /api/wear-records/stats - 获取穿搭统计数据
export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "未授权" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const year = parseInt(searchParams.get("year") || new Date().getFullYear());
    const month = parseInt(
      searchParams.get("month") || new Date().getMonth() + 1,
    );

    const userId = session.user.id.toString();

    // 1. 本月穿搭次数
    const [monthlyCount] = await sql(
      `
      SELECT COUNT(*) as count
      FROM wear_history
      WHERE user_id = $1
        AND EXTRACT(YEAR FROM worn_date) = $2
        AND EXTRACT(MONTH FROM worn_date) = $3
    `,
      [userId, year, month],
    );

    // 2. 本月最常穿的场合
    const topOccasions = await sql(
      `
      SELECT 
        oc.name,
        COUNT(*) as count
      FROM wear_history wh
      LEFT JOIN occasions oc ON wh.occasion_id = oc.id
      WHERE wh.user_id = $1
        AND EXTRACT(YEAR FROM wh.worn_date) = $2
        AND EXTRACT(MONTH FROM wh.worn_date) = $3
        AND wh.occasion_id IS NOT NULL
      GROUP BY oc.id, oc.name
      ORDER BY count DESC
      LIMIT 5
    `,
      [userId, year, month],
    );

    // 3. 本月评分最高的搭配
    const topRatedOutfits = await sql(
      `
      SELECT 
        o.id,
        o.name,
        o.image_url,
        AVG(wh.rating) as avg_rating,
        COUNT(*) as wear_count
      FROM wear_history wh
      INNER JOIN outfits o ON wh.outfit_id = o.id
      WHERE wh.user_id = $1
        AND EXTRACT(YEAR FROM wh.worn_date) = $2
        AND EXTRACT(MONTH FROM wh.worn_date) = $3
        AND wh.rating IS NOT NULL
      GROUP BY o.id, o.name, o.image_url
      ORDER BY avg_rating DESC, wear_count DESC
      LIMIT 5
    `,
      [userId, year, month],
    );

    // 4. 本月最常穿的衣物
    const topClothingItems = await sql(
      `
      SELECT 
        ci.id,
        ci.name,
        ci.image_url,
        c.name as category_name,
        COUNT(*) as wear_count
      FROM wear_history wh
      INNER JOIN clothing_items ci ON wh.clothing_item_id = ci.id
      LEFT JOIN categories c ON ci.category_id = c.id
      WHERE wh.user_id = $1
        AND EXTRACT(YEAR FROM wh.worn_date) = $2
        AND EXTRACT(MONTH FROM wh.worn_date) = $3
      GROUP BY ci.id, ci.name, ci.image_url, c.name
      ORDER BY wear_count DESC
      LIMIT 10
    `,
      [userId, year, month],
    );

    // 5. 本月每天的穿搭记录（用于日历视图）
    const dailyRecords = await sql(
      `
      SELECT 
        worn_date,
        COUNT(*) as count,
        ARRAY_AGG(
          json_build_object(
            'id', wh.id,
            'outfit_id', wh.outfit_id,
            'outfit_name', o.name,
            'rating', wh.rating
          )
        ) as records
      FROM wear_history wh
      LEFT JOIN outfits o ON wh.outfit_id = o.id
      WHERE wh.user_id = $1
        AND EXTRACT(YEAR FROM wh.worn_date) = $2
        AND EXTRACT(MONTH FROM wh.worn_date) = $3
      GROUP BY worn_date
      ORDER BY worn_date
    `,
      [userId, year, month],
    );

    // 6. 平均评分统计
    const [avgRatings] = await sql(
      `
      SELECT 
        AVG(rating) as avg_rating,
        AVG(comfort_rating) as avg_comfort,
        AVG(style_rating) as avg_style
      FROM wear_history
      WHERE user_id = $1
        AND EXTRACT(YEAR FROM worn_date) = $2
        AND EXTRACT(MONTH FROM worn_date) = $3
        AND rating IS NOT NULL
    `,
      [userId, year, month],
    );

    return Response.json({
      success: true,
      year,
      month,
      stats: {
        monthly_count: parseInt(monthlyCount.count),
        top_occasions: topOccasions,
        top_rated_outfits: topRatedOutfits,
        top_clothing_items: topClothingItems,
        daily_records: dailyRecords,
        avg_ratings: {
          overall: parseFloat(avgRatings.avg_rating || 0).toFixed(1),
          comfort: parseFloat(avgRatings.avg_comfort || 0).toFixed(1),
          style: parseFloat(avgRatings.avg_style || 0).toFixed(1),
        },
      },
    });
  } catch (error) {
    console.error("Error fetching wear stats:", error);
    return Response.json(
      { error: "获取统计数据失败", details: error.message },
      { status: 500 },
    );
  }
}
