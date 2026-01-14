import sql from "@/app/api/utils/sql";

export async function DELETE(request) {
  try {
    const body = await request.json();
    const { group_ids, individual_item_ids } = body;

    // 🔍 详细日志：记录接收到的数据
    console.log("=== DELETE /api/favorites/batch-delete ===");
    console.log("📥 Request body:", JSON.stringify(body, null, 2));
    console.log("📊 Statistics:", {
      group_ids_count: group_ids?.length || 0,
      individual_ids_count: individual_item_ids?.length || 0,
      group_ids_sample: group_ids?.slice(0, 3),
      individual_ids_sample: individual_item_ids?.slice(0, 3),
    });

    // 验证输入
    if (
      (!group_ids || group_ids.length === 0) &&
      (!individual_item_ids || individual_item_ids.length === 0)
    ) {
      console.log("❌ No items specified for deletion");
      return Response.json(
        { error: "No items specified for deletion" },
        { status: 400 },
      );
    }

    let deletedCount = 0;

    // 删除组合收藏（按group_id）
    if (group_ids && group_ids.length > 0) {
      console.log("🗑️ Deleting favorite groups:", group_ids);

      try {
        const groupDeleteResult = await sql`
          DELETE FROM favorites 
          WHERE group_id = ANY(${group_ids})
          AND group_id IS NOT NULL
          RETURNING id, group_id, group_name, category_type
        `;

        deletedCount += groupDeleteResult.length;

        console.log("✅ Deleted group favorite records:", {
          count: groupDeleteResult.length,
          deleted_items: groupDeleteResult.map((r) => ({
            id: r.id,
            group_id: r.group_id,
            group_name: r.group_name,
            category_type: r.category_type,
          })),
        });
      } catch (groupError) {
        console.error("❌ Error deleting groups:", groupError);
        throw new Error(`Failed to delete groups: ${groupError.message}`);
      }
    }

    // 删除单个收藏（按favorite_id）
    if (individual_item_ids && individual_item_ids.length > 0) {
      console.log("🗑️ Deleting individual favorites:", individual_item_ids);

      try {
        const individualDeleteResult = await sql`
          DELETE FROM favorites 
          WHERE id = ANY(${individual_item_ids})
          AND group_id IS NULL
          RETURNING id, clothing_item_id, category_type
        `;

        deletedCount += individualDeleteResult.length;

        console.log("✅ Deleted individual favorite records:", {
          count: individualDeleteResult.length,
          deleted_items: individualDeleteResult.map((r) => ({
            id: r.id,
            clothing_item_id: r.clothing_item_id,
            category_type: r.category_type,
          })),
        });
      } catch (individualError) {
        console.error("❌ Error deleting individuals:", individualError);
        throw new Error(
          `Failed to delete individuals: ${individualError.message}`,
        );
      }
    }

    console.log("🎉 Total deleted:", deletedCount, "favorite records");
    console.log("=== DELETE /api/favorites/batch-delete COMPLETE ===");

    return Response.json({
      success: true,
      message: `Successfully deleted ${deletedCount} favorites`,
      deleted_count: deletedCount,
    });
  } catch (error) {
    console.error("❌ Error in batch delete:", error);
    console.error("❌ Error stack:", error.stack);

    return Response.json(
      {
        error: "Failed to delete favorites",
        details: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}
