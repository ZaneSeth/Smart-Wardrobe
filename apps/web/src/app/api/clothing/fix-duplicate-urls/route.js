import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    console.log("🔧 [Fix] Starting duplicate URL fix process...");

    // 1. 查找有问题的衣物（image_url 和 processed_image_url 相同）
    const problematicItems = await sql`
      SELECT id, name, image_url, processed_image_url, background_removal_applied
      FROM clothing_items 
      WHERE image_url = processed_image_url 
        AND processed_image_url IS NOT NULL
        AND background_removal_applied = true
      ORDER BY id DESC
    `;

    console.log("🔍 [Fix] Found problematic items:", problematicItems.length);

    if (problematicItems.length === 0) {
      return Response.json({
        success: true,
        message: "没有发现重复URL问题",
        fixed: 0,
      });
    }

    let fixedCount = 0;
    const results = [];

    for (const item of problematicItems) {
      try {
        // 从处理后的URL中提取原始UUID
        const processedUrl = item.processed_image_url;
        const uuidMatch = processedUrl.match(
          /([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})/,
        );

        if (!uuidMatch) {
          console.error(
            `❌ [Fix] Cannot extract UUID from ${item.id}: ${processedUrl}`,
          );
          results.push({
            id: item.id,
            name: item.name,
            success: false,
            reason: "无法提取UUID",
          });
          continue;
        }

        const originalUuid = uuidMatch[1];
        const reconstructedOriginalUrl = `https://raw.createusercontent.com/${originalUuid}/`;

        console.log(`🔧 [Fix] Item ${item.id}: Reconstructing URL...`);
        console.log(`   Original UUID: ${originalUuid}`);
        console.log(`   Reconstructed: ${reconstructedOriginalUrl}`);

        // 测试重建的URL是否可访问
        try {
          const testResponse = await fetch(reconstructedOriginalUrl, {
            method: "HEAD",
          });
          if (!testResponse.ok) {
            console.error(
              `❌ [Fix] Reconstructed URL not accessible for ${item.id}: ${testResponse.status}`,
            );
            results.push({
              id: item.id,
              name: item.name,
              success: false,
              reason: `重建URL不可访问 (${testResponse.status})`,
            });
            continue;
          }
        } catch (error) {
          console.error(
            `❌ [Fix] Failed to test reconstructed URL for ${item.id}:`,
            error,
          );
          results.push({
            id: item.id,
            name: item.name,
            success: false,
            reason: "重建URL测试失败",
          });
          continue;
        }

        // 更新数据库
        await sql`
          UPDATE clothing_items 
          SET 
            image_url = ${reconstructedOriginalUrl},
            original_image_url = ${reconstructedOriginalUrl},
            storage_type = 'processed',
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ${item.id}
        `;

        console.log(`✅ [Fix] Successfully fixed item ${item.id}`);
        fixedCount++;

        results.push({
          id: item.id,
          name: item.name,
          success: true,
          originalUrl: reconstructedOriginalUrl,
          processedUrl: processedUrl,
        });
      } catch (error) {
        console.error(`❌ [Fix] Failed to fix item ${item.id}:`, error);
        results.push({
          id: item.id,
          name: item.name,
          success: false,
          reason: error.message,
        });
      }
    }

    console.log(
      `🎉 [Fix] Completed: ${fixedCount}/${problematicItems.length} items fixed`,
    );

    return Response.json({
      success: true,
      message: `成功修复 ${fixedCount} 个衣物的URL问题`,
      total: problematicItems.length,
      fixed: fixedCount,
      results: results,
    });
  } catch (error) {
    console.error("❌ [Fix] Fix process failed:", error);
    return Response.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 },
    );
  }
}
