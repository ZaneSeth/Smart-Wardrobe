import { supabaseAdmin } from "@/utils/supabase";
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

    // 🎯 基础统计查询 - 使用 Supabase client
    const [
      clothingItemsCount,
      favoritesCount,
      outfitsCount,
      categoriesCount,
      tryOnsCount,
      uniqueFavoritedCount,
    ] = await Promise.all([
      supabaseAdmin.from("clothing_items").select("*", { count: "exact", head: true }),
      supabaseAdmin.from("favorites").select("*", { count: "exact", head: true }),
      supabaseAdmin.from("outfits").select("*", { count: "exact", head: true }),
      supabaseAdmin.from("categories").select("*", { count: "exact", head: true }).neq("name", "所有分类"),
      supabaseAdmin.from("try_on_tasks").select("*", { count: "exact", head: true }).eq("status", "completed"),
      supabaseAdmin.from("favorites").select("clothing_item_id", { count: "exact" }),
    ]);

    const baseStats = {
      total_items: clothingItemsCount.count || 0,
      total_favorites: favoritesCount.count || 0,
      total_outfits: outfitsCount.count || 0,
      total_categories: categoriesCount.count || 0,
      total_try_ons: tryOnsCount.count || 0,
      unique_favorited_items: uniqueFavoritedCount.count || 0,
    };

    let response = {
      timestamp: new Date().toISOString(),
      cache_enabled: cache,
      base_stats: {
        total_items: baseStats.total_items,
        total_favorites: baseStats.total_favorites,
        total_outfits: baseStats.total_outfits,
        total_categories: baseStats.total_categories,
        total_try_ons: baseStats.total_try_ons,
        unique_favorited_items: baseStats.unique_favorited_items,
      },
    };

    // 🎯 分类别统计 (如果需要)
    if (include.includes("all") || include.includes("categories")) {
      console.log("📊 Fetching category breakdown...");

      // 获取所有分类
      const { data: categories, error: categoriesError } = await supabaseAdmin
        .from("categories")
        .select("id, name, icon, display_order")
        .neq("name", "所有分类")
        .order("display_order");

      if (categoriesError) throw categoriesError;

      // 获取每个分类的物品数量
      const categoryStats = await Promise.all(
        (categories || []).map(async (cat) => {
          const { count } = await supabaseAdmin
            .from("clothing_items")
            .select("*", { count: "exact", head: true })
            .eq("category_id", cat.id);

          return {
            category_id: cat.id,
            category_name: cat.name,
            category_icon: cat.icon,
            item_count: count || 0,
            display_order: cat.display_order,
          };
        })
      );

      // 按 item_count 降序，然后按 display_order 和 name 排序
      categoryStats.sort((a, b) => {
        if (b.item_count !== a.item_count) {
          return b.item_count - a.item_count;
        }
        if (a.display_order !== b.display_order) {
          return (a.display_order || 0) - (b.display_order || 0);
        }
        return a.category_name.localeCompare(b.category_name);
      });

      response.category_breakdown = categoryStats.map((cat) => ({
        category_id: cat.category_id,
        category_name: cat.category_name,
        category_icon: cat.category_icon,
        item_count: cat.item_count,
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
