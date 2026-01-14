import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { item_ids, new_category_id } = await request.json();

    if (!item_ids || !Array.isArray(item_ids) || item_ids.length === 0) {
      return Response.json(
        { error: "Item IDs array is required" },
        { status: 400 },
      );
    }

    if (!new_category_id) {
      return Response.json(
        { error: "New category ID is required" },
        { status: 400 },
      );
    }

    console.log(
      "🔄 Batch updating category for items:",
      item_ids,
      "to category:",
      new_category_id,
    );

    // 验证分类是否存在
    const categoryCheck = await sql`
      SELECT id, name FROM categories WHERE id = ${new_category_id}
    `;

    if (categoryCheck.length === 0) {
      return Response.json({ error: "Category not found" }, { status: 404 });
    }

    // 批量更新分类
    const updateResult = await sql`
      UPDATE clothing_items 
      SET category_id = ${new_category_id}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ANY(${item_ids})
    `;

    console.log(
      "✅ Updated",
      updateResult.length,
      "items to category:",
      categoryCheck[0].name,
    );

    // 获取更新后的衣物信息
    const updatedItems = await sql`
      SELECT ci.*, c.name as category_name 
      FROM clothing_items ci
      LEFT JOIN categories c ON ci.category_id = c.id
      WHERE ci.id = ANY(${item_ids})
    `;

    return Response.json({
      success: true,
      updated_count: updateResult.length,
      category_name: categoryCheck[0].name,
      updated_items: updatedItems,
    });
  } catch (error) {
    console.error("❌ Error batch updating category:", error);
    return Response.json(
      {
        error: "Failed to update categories",
        details: error.message,
      },
      { status: 500 },
    );
  }
}
