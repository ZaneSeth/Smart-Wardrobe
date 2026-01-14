import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    console.log("Testing Supabase connection...");

    // 测试基本的数据库连接
    const [result] = await sql`SELECT 1 as test_connection`;

    // 测试表结构
    const tables = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `;

    // 测试各个主要表的记录数
    const tableCounts = {};

    try {
      const [clothingCount] =
        await sql`SELECT COUNT(*) as count FROM clothing_items`;
      tableCounts.clothing_items = parseInt(clothingCount.count);
    } catch (error) {
      tableCounts.clothing_items = `Error: ${error.message}`;
    }

    try {
      const [favoritesCount] =
        await sql`SELECT COUNT(*) as count FROM favorites`;
      tableCounts.favorites = parseInt(favoritesCount.count);
    } catch (error) {
      tableCounts.favorites = `Error: ${error.message}`;
    }

    try {
      const [categoriesCount] =
        await sql`SELECT COUNT(*) as count FROM categories`;
      tableCounts.categories = parseInt(categoriesCount.count);
    } catch (error) {
      tableCounts.categories = `Error: ${error.message}`;
    }

    try {
      const [outfitsCount] = await sql`SELECT COUNT(*) as count FROM outfits`;
      tableCounts.outfits = parseInt(outfitsCount.count);
    } catch (error) {
      tableCounts.outfits = `Error: ${error.message}`;
    }

    // 检查外键约束
    const foreignKeys = await sql`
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
    `;

    const connectionInfo = {
      status: "success",
      timestamp: new Date().toISOString(),
      testQuery: result ? "✅ 连接成功" : "❌ 连接失败",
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
        },
      },
      { status: 500 },
    );
  }
}
