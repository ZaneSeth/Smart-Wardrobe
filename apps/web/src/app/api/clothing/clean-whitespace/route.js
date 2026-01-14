import sql from "@/app/api/utils/sql";
import queryCache from "@/app/api/utils/queryCache";

/**
 * 🧹 清理数据库中所有衣物的文本字段空格
 *
 * 这个API会：
 * 1. 扫描所有衣物记录
 * 2. 检测name, brand, color等文本字段的首尾空格
 * 3. 批量更新清理空格
 * 4. 返回修复报告
 */
export async function POST(request) {
  try {
    console.log("🧹 开始清理数据库中的空格...");

    const body = await request.json();
    const { dry_run = false } = body; // dry_run模式：只检查不修改

    console.log(
      `📋 运行模式: ${dry_run ? "预览模式（不修改数据）" : "执行模式（将修改数据）"}`,
    );

    // 第一步：查询所有衣物
    const allItems = await sql`
      SELECT id, name, brand, color, size_info, storage_location
      FROM clothing_items
    `;

    console.log(`📦 共查询到 ${allItems.length} 件衣物`);

    // 第二步：检测需要清理的项目
    const itemsToClean = [];

    for (const item of allItems) {
      const changes = {};
      let needsUpdate = false;

      // 检查每个文本字段
      const fields = [
        "name",
        "brand",
        "color",
        "size_info",
        "storage_location",
      ];

      for (const field of fields) {
        const original = item[field];

        if (original && typeof original === "string") {
          const trimmed = original.trim();

          // 如果trim后不同，说明有首尾空格
          if (original !== trimmed) {
            changes[field] = {
              before: original,
              after: trimmed,
              removed_chars: original.length - trimmed.length,
            };
            needsUpdate = true;
          }
        }
      }

      if (needsUpdate) {
        itemsToClean.push({
          id: item.id,
          name: item.name?.trim() || item.name,
          changes: changes,
        });
      }
    }

    console.log(`🔍 发现 ${itemsToClean.length} 件衣物需要清理`);

    // 生成详细报告
    const report = {
      total_items: allItems.length,
      items_need_cleaning: itemsToClean.length,
      items_clean: allItems.length - itemsToClean.length,
      cleaning_details: itemsToClean.map((item) => ({
        id: item.id,
        name: item.name,
        fields_affected: Object.keys(item.changes),
        changes: item.changes,
      })),
    };

    // 第三步：如果不是dry_run模式，执行更新
    if (!dry_run && itemsToClean.length > 0) {
      console.log("✏️ 开始执行批量更新...");

      let updatedCount = 0;
      const updateErrors = [];

      for (const item of itemsToClean) {
        try {
          // 构建更新语句
          const updates = [];
          const values = [];
          let paramCount = 0;

          for (const [field, change] of Object.entries(item.changes)) {
            paramCount++;
            updates.push(`${field} = $${paramCount}`);
            values.push(change.after);
          }

          // 添加ID参数
          paramCount++;
          values.push(item.id);

          const query = `
            UPDATE clothing_items 
            SET ${updates.join(", ")}
            WHERE id = $${paramCount}
          `;

          await sql(query, values);
          updatedCount++;

          console.log(`✅ 清理成功: ID ${item.id} - ${item.name}`);
        } catch (error) {
          console.error(`❌ 清理失败: ID ${item.id}`, error);
          updateErrors.push({
            id: item.id,
            name: item.name,
            error: error.message,
          });
        }
      }

      console.log(`✅ 批量更新完成: ${updatedCount} / ${itemsToClean.length}`);

      // 清除缓存
      queryCache.invalidate("clothing_items");
      queryCache.invalidate("stats");
      console.log("🗑️ 已清除相关缓存");

      // 添加执行结果到报告
      report.execution = {
        executed: true,
        updated_count: updatedCount,
        failed_count: updateErrors.length,
        errors: updateErrors,
      };
    } else if (dry_run) {
      report.execution = {
        executed: false,
        message: "预览模式：未执行任何修改",
        tip: "发送 { dry_run: false } 来执行实际清理",
      };
    } else {
      report.execution = {
        executed: false,
        message: "没有需要清理的数据",
      };
    }

    // 生成摘要
    const summary = {
      mode: dry_run ? "预览模式" : "执行模式",
      total_scanned: allItems.length,
      items_with_whitespace: itemsToClean.length,
      items_updated: report.execution?.updated_count || 0,
      items_failed: report.execution?.failed_count || 0,
      timestamp: new Date().toISOString(),
    };

    console.log("📊 清理摘要:", summary);

    return Response.json({
      success: true,
      summary: summary,
      report: report,
    });
  } catch (error) {
    console.error("❌ 清理空格失败:", error);
    return Response.json(
      {
        success: false,
        error: "Failed to clean whitespace",
        details: error.message,
      },
      { status: 500 },
    );
  }
}

/**
 * GET 方法：查看清理状态和帮助信息
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get("action") || "help";

    if (action === "status") {
      // 快速扫描检查是否有空格问题
      const itemsWithWhitespace = await sql`
        SELECT COUNT(*) as count
        FROM clothing_items
        WHERE name != TRIM(name)
          OR brand != TRIM(brand)
          OR color != TRIM(color)
          OR size_info != TRIM(size_info)
          OR storage_location != TRIM(storage_location)
      `;

      const total = await sql`
        SELECT COUNT(*) as count FROM clothing_items
      `;

      return Response.json({
        status: "ok",
        total_items: parseInt(total[0].count),
        items_with_whitespace: parseInt(itemsWithWhitespace[0].count),
        needs_cleaning: parseInt(itemsWithWhitespace[0].count) > 0,
        recommendation:
          parseInt(itemsWithWhitespace[0].count) > 0
            ? "建议运行清理操作"
            : "数据库中没有空格问题",
      });
    }

    // 默认返回帮助信息
    return Response.json({
      title: "🧹 数据库空格清理工具",
      description: "清理clothing_items表中所有文本字段的首尾空格",
      usage: {
        check_status: {
          method: "GET",
          url: "/api/clothing/clean-whitespace?action=status",
          description: "检查数据库中是否有空格问题",
        },
        preview: {
          method: "POST",
          url: "/api/clothing/clean-whitespace",
          body: { dry_run: true },
          description: "预览模式：查看哪些数据需要清理（不修改数据）",
        },
        execute: {
          method: "POST",
          url: "/api/clothing/clean-whitespace",
          body: { dry_run: false },
          description: "执行模式：实际清理数据库中的空格",
        },
      },
      fields_cleaned: [
        "name - 衣物名称",
        "brand - 品牌",
        "color - 颜色",
        "size_info - 尺码信息",
        "storage_location - 存放位置",
      ],
      safety: {
        note: "此操作只修改首尾空格，不影响文本中间的空格",
        reversible: "不可逆，建议先使用dry_run=true预览",
      },
    });
  } catch (error) {
    console.error("❌ 获取清理状态失败:", error);
    return Response.json(
      {
        error: "Failed to get cleaning status",
        details: error.message,
      },
      { status: 500 },
    );
  }
}
