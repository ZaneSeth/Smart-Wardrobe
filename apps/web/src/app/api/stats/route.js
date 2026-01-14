import sql from "@/app/api/utils/sql";
import queryCache from "@/app/api/utils/queryCache";

export async function GET(request) {
  try {
    console.log("📊 Stats API GET request received");

    const { searchParams } = new URL(request.url);
    const include = searchParams.get("include")?.split(",") || ["all"];
    const cache = searchParams.get("cache") !== "false"; // 默认启用缓存

    console.log("🔍 Stats query parameters:", {
      include,
      cache,
    });

    // 🚀 检查缓存
    const cacheKey = `stats_${include.sort().join("_")}`;
    if (cache) {
      const cached = queryCache.get(cacheKey, []);
      if (cached) {
        console.log("✅ Returning cached stats data");
        return Response.json(cached);
      }
    }

    // 🎯 基础统计查询 - 确保准确性
    const baseStatsQuery = `
      SELECT 
        (SELECT COUNT(*) FROM clothing_items) as total_items,
        (SELECT COUNT(*) FROM favorites) as total_favorites,
        (SELECT COUNT(*) FROM outfits) as total_outfits,
        (SELECT COUNT(*) FROM categories WHERE name != '所有分类') as total_categories,
        (SELECT COUNT(*) FROM try_on_tasks WHERE status = 'completed') as total_try_ons,
        (SELECT COUNT(DISTINCT clothing_item_id) FROM favorites) as unique_favorited_items
    `;

    const [baseStats] = await sql(baseStatsQuery);

    let response = {
      timestamp: new Date().toISOString(),
      cache_enabled: cache,
      base_stats: {
        total_items: parseInt(baseStats.total_items),
        total_favorites: parseInt(baseStats.total_favorites),
        total_outfits: parseInt(baseStats.total_outfits),
        total_categories: parseInt(baseStats.total_categories),
        total_try_ons: parseInt(baseStats.total_try_ons),
        unique_favorited_items: parseInt(baseStats.unique_favorited_items),
      },
    };

    // 🎯 分类别统计 (如果需要)
    if (include.includes("all") || include.includes("categories")) {
      console.log("📊 Fetching category breakdown...");

      const categoryStatsQuery = `
        SELECT 
          c.id as category_id,
          c.name as category_name,
          c.icon as category_icon,
          COUNT(ci.id) as item_count
        FROM categories c
        LEFT JOIN clothing_items ci ON c.id = ci.category_id
        WHERE c.name != '所有分类'
        GROUP BY c.id, c.name, c.icon
        ORDER BY item_count DESC, c.display_order ASC, c.name ASC
      `;

      const categoryStats = await sql(categoryStatsQuery);

      response.category_breakdown = categoryStats.map((cat) => ({
        category_id: parseInt(cat.category_id),
        category_name: cat.category_name,
        category_icon: cat.category_icon,
        item_count: parseInt(cat.item_count),
      }));
    }

    // 🎯 季节统计 (如果需要)
    if (include.includes("all") || include.includes("seasons")) {
      console.log("📊 Fetching season breakdown...");

      const seasonStatsQuery = `
        SELECT 
          season,
          COUNT(*) as count
        FROM clothing_items 
        WHERE season IS NOT NULL AND season != ''
        GROUP BY season
        ORDER BY count DESC
      `;

      const seasonStats = await sql(seasonStatsQuery);

      response.season_breakdown = seasonStats.map((season) => ({
        season: season.season,
        count: parseInt(season.count),
      }));
    }

    // 🎯 颜色统计 (如果需要)
    if (include.includes("all") || include.includes("colors")) {
      console.log("📊 Fetching color breakdown...");

      const colorStatsQuery = `
        SELECT 
          color,
          COUNT(*) as count
        FROM clothing_items 
        WHERE color IS NOT NULL AND color != ''
        GROUP BY color
        ORDER BY count DESC
        LIMIT 20
      `;

      const colorStats = await sql(colorStatsQuery);

      response.color_breakdown = colorStats.map((color) => ({
        color: color.color,
        count: parseInt(color.count),
      }));
    }

    // 🎯 收藏统计 (如果需要)
    if (include.includes("all") || include.includes("favorites")) {
      console.log("📊 Fetching favorites breakdown...");

      const favoritesStatsQuery = `
        SELECT 
          category_type,
          season,
          COUNT(*) as count
        FROM favorites
        GROUP BY category_type, season
        ORDER BY count DESC
      `;

      const favoritesStats = await sql(favoritesStatsQuery);

      response.favorites_breakdown = favoritesStats.map((fav) => ({
        category_type: fav.category_type,
        season: fav.season,
        count: parseInt(fav.count),
      }));
    }

    // 🎯 趋势统计 (如果需要)
    if (include.includes("all") || include.includes("trends")) {
      console.log("📊 Fetching trend data...");

      const trendsQuery = `
        SELECT 
          DATE(created_at) as date,
          COUNT(*) as items_added
        FROM clothing_items 
        WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
        GROUP BY DATE(created_at)
        ORDER BY date DESC
      `;

      const trendsData = await sql(trendsQuery);

      response.trends = {
        last_30_days: trendsData.map((trend) => ({
          date: trend.date,
          items_added: parseInt(trend.items_added),
        })),
      };
    }

    // 🎯 数据验证 - 确保一致性
    const validation = {
      category_total_matches: true,
      favorite_ratio:
        response.base_stats.total_favorites > 0
          ? (
              (response.base_stats.unique_favorited_items /
                response.base_stats.total_items) *
              100
            ).toFixed(1) + "%"
          : "0%",
    };

    if (response.category_breakdown) {
      const categorySum = response.category_breakdown.reduce(
        (sum, cat) => sum + cat.item_count,
        0,
      );
      validation.category_total_matches =
        categorySum === response.base_stats.total_items;
      validation.category_sum = categorySum;

      if (!validation.category_total_matches) {
        console.warn("⚠️ Category breakdown doesn't match total items:", {
          category_sum: categorySum,
          total_items: response.base_stats.total_items,
        });
      }
    }

    response.validation = validation;

    console.log("✅ Stats query successful:", {
      total_items: response.base_stats.total_items,
      total_categories: response.base_stats.total_categories,
      total_favorites: response.base_stats.total_favorites,
      total_outfits: response.base_stats.total_outfits,
      validation: validation,
    });

    // 🚀 缓存响应（如果启用缓存）
    if (cache) {
      queryCache.set(cacheKey, [], response);
      console.log("💾 Cached stats data");
    }

    return Response.json(response);
  } catch (error) {
    console.error("❌ Error fetching stats:", error);
    console.error("❌ Error details:", {
      message: error.message,
      stack: error.stack,
      name: error.name,
    });

    return Response.json(
      {
        error: "Failed to fetch statistics",
        details: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}
