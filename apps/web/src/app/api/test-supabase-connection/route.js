import { Pool } from "@neondatabase/serverless";
import { supabaseAdmin } from "@/utils/supabase";

export async function GET(request) {
  let pool = null;
  try {
    console.log("Testing Supabase connection...");

    // 检查数据库连接字符串
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL environment variable is not set");
    }

    // 创建 PostgreSQL 连接池
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });

    // 测试基本的数据库连接
    const connectionResult = await pool.query("SELECT 1 as test_connection");
    const result = connectionResult.rows[0];

    // 测试表结构
    const tablesResult = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);
    const tables = tablesResult.rows;

    // 测试各个主要表的记录数
    const tableCounts = {};

    try {
      const clothingResult = await pool.query(
        "SELECT COUNT(*) as count FROM clothing_items"
      );
      tableCounts.clothing_items = parseInt(clothingResult.rows[0].count);
    } catch (error) {
      tableCounts.clothing_items = `Error: ${error.message}`;
    }

    try {
      const favoritesResult = await pool.query(
        "SELECT COUNT(*) as count FROM favorites"
      );
      tableCounts.favorites = parseInt(favoritesResult.rows[0].count);
    } catch (error) {
      tableCounts.favorites = `Error: ${error.message}`;
    }

    try {
      const categoriesResult = await pool.query(
        "SELECT COUNT(*) as count FROM categories"
      );
      tableCounts.categories = parseInt(categoriesResult.rows[0].count);
    } catch (error) {
      tableCounts.categories = `Error: ${error.message}`;
    }

    try {
      const outfitsResult = await pool.query(
        "SELECT COUNT(*) as count FROM outfits"
      );
      tableCounts.outfits = parseInt(outfitsResult.rows[0].count);
    } catch (error) {
      tableCounts.outfits = `Error: ${error.message}`;
    }

    // 检查外键约束
    const foreignKeysResult = await pool.query(`
      SELECT 
        tc.constraint_name, 
        tc.table_name, 
        kcu.column_name, 
        ccu.table_name AS foreign_table_name,
        ccu.column_name AS foreign_column_name 
      FROM 
        information_schema.table_constraints AS tc 
        JOIN information_schema.key_column_usage AS kcu
          ON tc.constraint_name = kcu.constraint_name
        JOIN information_schema.constraint_column_usage AS ccu
          ON ccu.constraint_name = tc.constraint_name
      WHERE constraint_type = 'FOREIGN KEY'
      ORDER BY tc.table_name, tc.constraint_name
    `);
    const foreignKeys = foreignKeysResult.rows;

    // 测试 Supabase 客户端连接
    let supabaseStatus = "unknown";
    try {
      const { data, error } = await supabaseAdmin
        .from("categories")
        .select("id")
        .limit(1);
      supabaseStatus = error ? `Error: ${error.message}` : "✅ 连接成功";
    } catch (supabaseError) {
      supabaseStatus = `Error: ${supabaseError.message}`;
    }

    const connectionInfo = {
      status: "success",
      timestamp: new Date().toISOString(),
      testQuery: result ? "✅ 连接成功" : "❌ 连接失败",
      supabaseClient: supabaseStatus,
      database: {
        tables: tables.map((t) => t.table_name),
        tableCounts,
        foreignKeys: foreignKeys.map((fk) => ({
          constraint: fk.constraint_name,
          table: fk.table_name,
          column: fk.column_name,
          references: `${fk.foreign_table_name}.${fk.foreign_column_name}`,
        })),
      },
      environment: {
        nodeEnv: process.env.NODE_ENV,
        hasDbUrl: !!process.env.DATABASE_URL,
        dbUrlPrefix: process.env.DATABASE_URL
          ? process.env.DATABASE_URL.substring(0, 20) + "..."
          : "Not set",
        hasSupabaseUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
        hasSupabaseKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
      },
    };

    console.log("Supabase connection test completed successfully");
    return Response.json(connectionInfo);
  } catch (error) {
    console.error("Supabase connection test failed:", error);

    return Response.json(
      {
        status: "error",
        timestamp: new Date().toISOString(),
        error: error.message,
        details: {
          name: error.name,
          stack: error.stack?.split("\n").slice(0, 5), // 只显示前5行堆栈
        },
        environment: {
          nodeEnv: process.env.NODE_ENV,
          hasDbUrl: !!process.env.DATABASE_URL,
          dbUrlPrefix: process.env.DATABASE_URL
            ? process.env.DATABASE_URL.substring(0, 20) + "..."
            : "Not set",
          hasSupabaseUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
          hasSupabaseKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
        },
      },
      { status: 500 },
    );
  } finally {
    // 确保关闭数据库连接
    if (pool) {
      await pool.end();
    }
  }
}
