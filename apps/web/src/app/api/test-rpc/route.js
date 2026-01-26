import { supabaseAdmin } from "@/utils/supabase";
import { auth } from "@/auth";
import { Pool } from "@neondatabase/serverless";

/**
 * RPC 函数测试端点
 * 
 * 使用方法:
 * GET /api/test-rpc?type=records  - 测试 get_wear_records_with_details
 * GET /api/test-rpc?type=count    - 测试 get_wear_records_count
 * GET /api/test-rpc?type=stats    - 测试 get_wear_stats
 * GET /api/test-rpc?type=all      - 测试所有函数
 */
export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "未授权" }, { status: 401 });
    }

    let userId = session.user.id;
    
    // 检查 userId 是否为有效的 UUID 格式
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(userId)) {
      // 如果不是 UUID，尝试通过 email 查询对应的 UUID
      // 这适用于迁移后仍使用旧 integer ID 的 session
      if (session.user.email) {
        try {
          const pool = new Pool({
            connectionString: process.env.DATABASE_URL,
          });
          
          const result = await pool.query(
            'SELECT id FROM auth_users WHERE email = $1',
            [session.user.email]
          );
          
          await pool.end();
          
          if (result.rows.length > 0 && uuidRegex.test(result.rows[0].id)) {
            userId = result.rows[0].id;
            console.log(`✅ 已通过 email 查询到 UUID: ${userId} (原 ID: ${session.user.id})`);
          } else {
            return Response.json({
              success: false,
              error: "用户 ID 格式错误",
              details: `当前 user_id "${userId}" 不是有效的 UUID 格式，且无法通过 email 查询到对应的 UUID。`,
              suggestion: "请重新登录以获取正确的 UUID 格式的用户 ID。",
              current_user_id: userId,
              current_user_email: session.user.email,
            }, { status: 400 });
          }
        } catch (dbError) {
          console.error("查询 UUID 失败:", dbError);
          return Response.json({
            success: false,
            error: "用户 ID 格式错误",
            details: `当前 user_id "${userId}" 不是有效的 UUID 格式。RPC 函数需要 UUID 类型的 user_id。`,
            suggestion: "请重新登录以获取正确的 UUID 格式的用户 ID。",
            current_user_id: userId,
            current_user_email: session.user.email,
            db_error: dbError.message,
          }, { status: 400 });
        }
      } else {
        return Response.json({
          success: false,
          error: "用户 ID 格式错误",
          details: `当前 user_id "${userId}" 不是有效的 UUID 格式。RPC 函数需要 UUID 类型的 user_id。`,
          suggestion: "请重新登录以获取正确的 UUID 格式的用户 ID。",
          current_user_id: userId,
        }, { status: 400 });
      }
    }
    
    const { searchParams } = new URL(request.url);
    const testType = searchParams.get("type") || "all";
    const year = searchParams.get("year") ? parseInt(searchParams.get("year")) : null;
    const month = searchParams.get("month") ? parseInt(searchParams.get("month")) : null;

    const results = {};

    // 测试 1: get_wear_records_with_details
    if (testType === "all" || testType === "records") {
      try {
        const { data: records, error: recordsError } = await supabaseAdmin.rpc(
          "get_wear_records_with_details",
          {
            p_user_id: userId,
            p_year: year,
            p_month: month,
            p_limit: 5,
            p_offset: 0,
          }
        );

        if (recordsError) {
          results.records = { error: recordsError.message, code: recordsError.code };
        } else {
          results.records = {
            success: true,
            count: records?.length || 0,
            sample: records?.[0] || null, // 返回第一条记录作为示例
          };
        }
      } catch (err) {
        results.records = { error: err.message };
      }
    }

    // 测试 2: get_wear_records_count
    if (testType === "all" || testType === "count") {
      try {
        const { data: count, error: countError } = await supabaseAdmin.rpc(
          "get_wear_records_count",
          {
            p_user_id: userId,
            p_year: year,
            p_month: month,
          }
        );

        if (countError) {
          results.count = { error: countError.message, code: countError.code };
        } else {
          results.count = {
            success: true,
            total: count,
          };
        }
      } catch (err) {
        results.count = { error: err.message };
      }
    }

    // 测试 3: get_wear_stats
    if (testType === "all" || testType === "stats") {
      try {
        const currentYear = year || new Date().getFullYear();
        const currentMonth = month || new Date().getMonth() + 1;

        const { data: stats, error: statsError } = await supabaseAdmin.rpc(
          "get_wear_stats",
          {
            p_user_id: userId,
            p_year: currentYear,
            p_month: currentMonth,
          }
        );

        if (statsError) {
          results.stats = { error: statsError.message, code: statsError.code };
        } else {
          results.stats = {
            success: true,
            data: stats,
            summary: {
              monthly_count: stats?.monthly_count || 0,
              top_occasions_count: stats?.top_occasions?.length || 0,
              top_outfits_count: stats?.top_rated_outfits?.length || 0,
              daily_records_count: stats?.daily_records?.length || 0,
            },
          };
        }
      } catch (err) {
        results.stats = { error: err.message };
      }
    }

    // 测试 4: check_duplicate_wear_records（需要 outfit_id）
    if (testType === "duplicate") {
      const outfitId = searchParams.get("outfit_id");
      if (!outfitId) {
        return Response.json(
          { error: "需要提供 outfit_id 参数" },
          { status: 400 }
        );
      }

      try {
        const { data: duplicates, error: dupError } = await supabaseAdmin.rpc(
          "check_duplicate_wear_records",
          {
            p_user_id: userId,
            p_outfit_id: outfitId,
          }
        );

        if (dupError) {
          results.duplicates = { error: dupError.message, code: dupError.code };
        } else {
          results.duplicates = {
            success: true,
            count: duplicates?.length || 0,
            records: duplicates,
          };
        }
      } catch (err) {
        results.duplicates = { error: err.message };
      }
    }

    // 返回测试结果
    const hasErrors = Object.values(results).some((r) => r.error);
    
    return Response.json({
      success: !hasErrors,
      test_type: testType,
      user_id: userId,
      filters: { year, month },
      results,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("RPC test error:", error);
    return Response.json(
      {
        success: false,
        error: "测试失败",
        details: error.message,
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}
