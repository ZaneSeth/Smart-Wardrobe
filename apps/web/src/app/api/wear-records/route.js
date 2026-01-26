import { supabaseAdmin } from "@/utils/supabase";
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

    const userId = session.user.id;

    // 使用 RPC 函数获取记录
    const { data: records, error: recordsError } = await supabaseAdmin.rpc(
      "get_wear_records_with_details",
      {
        p_user_id: userId,
        p_year: year ? parseInt(year) : null,
        p_month: month ? parseInt(month) : null,
        p_limit: limit,
        p_offset: offset,
      }
    );

    if (recordsError) {
      console.error("Error fetching wear records:", recordsError);
      throw recordsError;
    }

    // 使用 RPC 函数获取总数
    const { data: total, error: countError } = await supabaseAdmin.rpc(
      "get_wear_records_count",
      {
        p_user_id: userId,
        p_year: year ? parseInt(year) : null,
        p_month: month ? parseInt(month) : null,
      }
    );

    if (countError) {
      console.error("Error fetching count:", countError);
      // 如果计数失败，使用记录长度作为近似值
      const approximateTotal = records ? records.length + offset : 0;
      return Response.json({
        success: true,
        records: records || [],
        total: approximateTotal,
        limit,
        offset,
      });
    }

    return Response.json({
      success: true,
      records: records || [],
      total: total || 0,
      limit,
      offset,
    });
  } catch (error) {
    console.error("Error fetching wear records:", error);
    return Response.json(
      { error: "获取穿搭记录失败", details: error.message },
      { status: 500 }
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
        { status: 400 }
      );
    }

    // 使用 Supabase 客户端插入（比 RPC 更简单）
    const { data: record, error: insertError } = await supabaseAdmin
      .from("wear_history")
      .insert({
        user_id: session.user.id,
        outfit_id: outfit_id || null,
        clothing_item_id: clothing_item_id || null,
        occasion_id: occasion_id || null,
        worn_date: worn_date || new Date().toISOString().split("T")[0],
        location: location || null,
        rating: rating || null,
        comfort_rating: comfort_rating || null,
        style_rating: style_rating || null,
        notes: notes || null,
        mood: mood || null,
        weather: weather || null,
        temperature_celsius: temperature_celsius || null,
        met_people: met_people || null,
      })
      .select("id, worn_date, created_at")
      .single();

    if (insertError) {
      console.error("Error creating wear record:", insertError);
      throw insertError;
    }

    return Response.json({
      success: true,
      record,
      message: "穿搭记录已保存",
    });
  } catch (error) {
    console.error("Error creating wear record:", error);
    return Response.json(
      { error: "保存穿搭记录失败", details: error.message },
      { status: 500 }
    );
  }
}
