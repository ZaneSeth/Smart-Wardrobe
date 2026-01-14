import sql from "@/app/api/utils/sql";

export async function DELETE(request) {
  try {
    const { category_types, season } = await request.json();

    if (
      !category_types ||
      !Array.isArray(category_types) ||
      category_types.length === 0
    ) {
      return Response.json(
        { error: "category_types array is required" },
        { status: 400 },
      );
    }

    if (!season) {
      return Response.json({ error: "season is required" }, { status: 400 });
    }

    // 删除指定分类和季节的所有收藏
    const result = await sql`
      DELETE FROM favorites 
      WHERE category_type = ANY(${category_types}) 
      AND season = ${season}
    `;

    return Response.json({
      message: "收藏文件夹删除成功",
      deletedCount: result.rowCount,
    });
  } catch (error) {
    console.error("删除收藏文件夹失败:", error);
    return Response.json({ error: "删除收藏文件夹失败" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { group_id } = await request.json();

    if (!group_id) {
      return Response.json({ error: "group_id is required" }, { status: 400 });
    }

    console.log("Deleting favorite group:", group_id);

    // 删除指定组合的所有收藏
    const result = await sql`
      DELETE FROM favorites 
      WHERE group_id = ${group_id}
    `;

    console.log("Deleted favorite group result:", {
      group_id,
      deletedCount: result.length,
    });

    return Response.json({
      message: "收藏组合删除成功",
      deletedCount: result.length,
      group_id: group_id,
    });
  } catch (error) {
    console.error("删除收藏组合失败:", error);
    return Response.json({ error: "删除收藏组合失败" }, { status: 500 });
  }
}
