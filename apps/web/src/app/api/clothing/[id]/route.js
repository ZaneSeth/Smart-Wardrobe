import sql from "@/app/api/utils/sql";
import queryCache from "@/app/api/utils/queryCache";

// 🧹 Helper function: 清理文本字段的首尾空格
function trimTextFields(data) {
  const trimmed = {};
  for (const [key, value] of Object.entries(data)) {
    // 如果是字符串，trim；否则保持原值
    trimmed[key] = typeof value === "string" ? value.trim() : value;
  }
  return trimmed;
}

export async function GET(request, { params }) {
  try {
    const { id } = params;

    if (!id) {
      return Response.json(
        { error: "ID parameter is required" },
        { status: 400 },
      );
    }

    console.log(`🔍 Fetching clothing item with ID: ${id}`);

    // 🚀 尝试从缓存获取
    const cacheKey = `clothing_item_${id}`;
    const cached = queryCache.get(cacheKey, [id]);
    if (cached) {
      console.log("✅ Returning cached item data");
      return Response.json(cached);
    }

    const [item] = await sql`
      SELECT c.*, cat.name as category_name 
      FROM clothing_items c
      LEFT JOIN categories cat ON c.category_id = cat.id
      WHERE c.id = ${id}
    `;

    if (!item) {
      return Response.json(
        { error: "Clothing item not found" },
        { status: 404 },
      );
    }

    console.log("✅ Found clothing item:", item.name);

    const response = { item };

    // 🚀 缓存单个项目数据
    queryCache.set(cacheKey, [id], response);

    return Response.json(response);
  } catch (error) {
    console.error("❌ Error fetching clothing item:", error);
    return Response.json(
      {
        error: "Failed to fetch clothing item",
        details: error.message,
      },
      { status: 500 },
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = params;

    if (!id) {
      return Response.json(
        { error: "ID parameter is required" },
        { status: 400 },
      );
    }

    console.log(`🗑️ Deleting clothing item with ID: ${id}`);

    // 首先检查物品是否存在
    const [existingItem] = await sql`
      SELECT id, name FROM clothing_items WHERE id = ${id}
    `;

    if (!existingItem) {
      return Response.json(
        { error: "Clothing item not found" },
        { status: 404 },
      );
    }

    console.log(`📦 Found item to delete: ${existingItem.name}`);

    // 删除衣物记录
    const [deletedItem] = await sql`
      DELETE FROM clothing_items 
      WHERE id = ${id}
      RETURNING id, name
    `;

    console.log(`✅ Successfully deleted clothing item: ${deletedItem.name}`);

    // 🚀 清除相关缓存
    queryCache.invalidate("clothing_items"); // 清除列表缓存
    queryCache.invalidate(`clothing_item_${id}`); // 清除该项目缓存
    queryCache.invalidate("stats"); // 🆕 清除统计缓存
    console.log("🗑️ Invalidated clothing caches after DELETE");

    return Response.json({
      success: true,
      message: "Clothing item deleted successfully",
      deleted_item: deletedItem,
    });
  } catch (error) {
    console.error("❌ Error deleting clothing item:", error);
    console.error("❌ Error details:", {
      message: error.message,
      stack: error.stack,
      name: error.name,
    });

    return Response.json(
      {
        error: "Failed to delete clothing item",
        details: error.message,
      },
      { status: 500 },
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = params;

    if (!id) {
      return Response.json(
        { error: "ID parameter is required" },
        { status: 400 },
      );
    }

    const updateData = await request.json();
    console.log(`📝 Updating clothing item with ID: ${id}`, updateData);

    // 🧹 清理所有文本字段的首尾空格
    const cleanedData = trimTextFields(updateData);
    console.log("🧹 Cleaned update data (trimmed whitespace):", cleanedData);

    // 构建动态更新查询
    const updates = [];
    const values = [];
    let paramCount = 0;

    // 允许更新的字段
    const allowedFields = [
      "name",
      "category_id",
      "image_url",
      "color",
      "brand",
      "season",
      "size_info",
      "storage_location",
      "tags",
    ];

    for (const field of allowedFields) {
      if (cleanedData[field] !== undefined) {
        // 🧹 使用清理后的数据
        paramCount++;
        updates.push(`${field} = $${paramCount}`);
        values.push(cleanedData[field]); // 🧹 使用清理后的数据
      }
    }

    if (updates.length === 0) {
      return Response.json(
        { error: "No valid fields to update" },
        { status: 400 },
      );
    }

    // 添加updated_at字段
    paramCount++;
    updates.push(`updated_at = $${paramCount}`);
    values.push(new Date().toISOString());

    // 添加ID参数
    paramCount++;
    values.push(id);

    const query = `
      UPDATE clothing_items 
      SET ${updates.join(", ")}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    console.log("📝 Update query:", query);
    console.log("📝 Values:", values);

    const [updatedItem] = await sql(query, values);

    if (!updatedItem) {
      return Response.json(
        { error: "Clothing item not found" },
        { status: 404 },
      );
    }

    console.log(`✅ Successfully updated clothing item: ${updatedItem.name}`);

    // 🚀 清除相关缓存
    queryCache.invalidate("clothing_items"); // 清除列表缓存
    queryCache.invalidate(`clothing_item_${id}`); // 清除该项目缓存
    queryCache.invalidate("stats"); // 🆕 清除统计缓存
    console.log("🗑️ Invalidated clothing caches after PUT");

    return Response.json({
      success: true,
      item: updatedItem,
    });
  } catch (error) {
    console.error("❌ Error updating clothing item:", error);
    return Response.json(
      {
        error: "Failed to update clothing item",
        details: error.message,
      },
      { status: 500 },
    );
  }
}
