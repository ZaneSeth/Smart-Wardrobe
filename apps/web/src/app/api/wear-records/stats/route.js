import { supabaseAdmin } from "@/utils/supabase";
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
      searchParams.get("month") || new Date().getMonth() + 1
    );

    const userId = session.user.id;

    // 使用 RPC 函数获取所有统计数据
    const { data: stats, error } = await supabaseAdmin.rpc("get_wear_stats", {
      p_user_id: userId,
      p_year: year,
      p_month: month,
    });

    if (error) {
      console.error("Error fetching wear stats:", error);
      throw error;
    }

    // stats 已经是完整的 JSON 对象
    return Response.json({
      success: true,
      year,
      month,
      stats: {
        monthly_count: stats.monthly_count || 0,
        top_occasions: stats.top_occasions || [],
        top_rated_outfits: stats.top_rated_outfits || [],
        top_clothing_items: stats.top_clothing_items || [],
        daily_records: stats.daily_records || [],
        avg_ratings: stats.avg_ratings || {
          overall: "0.0",
          comfort: "0.0",
          style: "0.0",
        },
      },
    });
  } catch (error) {
    console.error("Error fetching wear stats:", error);
    return Response.json(
      { error: "获取统计数据失败", details: error.message },
      { status: 500 }
    );
  }
}
