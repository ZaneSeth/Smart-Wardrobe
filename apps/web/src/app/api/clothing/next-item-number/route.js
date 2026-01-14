import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get("category_id");

    if (!categoryId) {
      return Response.json(
        { error: "category_id is required" },
        { status: 400 },
      );
    }

    console.log("🔢 Getting next item number for category:", categoryId);

    // 获取分类信息和该分类下的最大编号
    const [categoryInfo] = await sql`
      SELECT c.name, 
             COALESCE(MAX(CAST(SUBSTRING(ci.item_number FROM '\\d+$') AS INTEGER)), 0) as max_number
      FROM categories c
      LEFT JOIN clothing_items ci ON ci.category_id = c.id
      WHERE c.id = ${categoryId}
      GROUP BY c.name
    `;

    if (!categoryInfo) {
      return Response.json({ error: "Category not found" }, { status: 404 });
    }

    const nextNumber = categoryInfo.max_number + 1;
    const categoryPrefix =
      {
        上装: "T",
        下装: "B",
        连衣裙: "D",
        外套: "C",
        鞋子: "S",
        配饰: "A",
      }[categoryInfo.name] || "O";

    const itemNumber = `${categoryPrefix}${String(nextNumber).padStart(3, "0")}`;

    console.log(
      `✅ Next item number for ${categoryInfo.name}: ${itemNumber} (next: ${nextNumber})`,
    );

    return Response.json({
      category_id: categoryId,
      category_name: categoryInfo.name,
      next_number: nextNumber,
      item_number: itemNumber,
      prefix: categoryPrefix,
    });
  } catch (error) {
    console.error("❌ Error getting next item number:", error);
    return Response.json(
      { error: "Failed to get next item number" },
      { status: 500 },
    );
  }
}
