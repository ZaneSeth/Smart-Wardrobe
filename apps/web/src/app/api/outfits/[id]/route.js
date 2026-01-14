import sql from "@/app/api/utils/sql";

export async function DELETE(request, { params }) {
  try {
    const { id } = params;

    if (!id) {
      return Response.json({ error: "Outfit ID is required" }, { status: 400 });
    }

    await sql`
      DELETE FROM outfits WHERE id = ${id}
    `;

    return Response.json({ success: true });
  } catch (error) {
    console.error("Error deleting outfit:", error);
    return Response.json({ error: "Failed to delete outfit" }, { status: 500 });
  }
}

export async function GET(request, { params }) {
  try {
    const { id } = params;

    console.log("GET /api/outfits/[id] - Received request for outfit ID:", id);

    if (!id) {
      console.error("No ID provided in request");
      return Response.json({ error: "Outfit ID is required" }, { status: 400 });
    }

    console.log("Querying database for outfit with ID:", id);

    const [outfit] = await sql`
      SELECT o.*, 
             ARRAY_AGG(
               JSON_BUILD_OBJECT(
                 'id', ci.id,
                 'name', ci.name,
                 'image_url', ci.image_url,
                 'color', ci.color,
                 'brand', ci.brand,
                 'category_name', c.name,
                 'position_x', oi.position_x,
                 'position_y', oi.position_y,
                 'scale_factor', oi.scale_factor,
                 'rotation', oi.rotation
               )
             ) FILTER (WHERE ci.id IS NOT NULL) as items
      FROM outfits o
      LEFT JOIN outfit_items oi ON o.id = oi.outfit_id
      LEFT JOIN clothing_items ci ON oi.clothing_item_id = ci.id
      LEFT JOIN categories c ON ci.category_id = c.id
      WHERE o.id = ${id}
      GROUP BY o.id
    `;

    console.log("Database query result:", outfit);

    if (!outfit) {
      console.error("Outfit not found for ID:", id);
      return Response.json({ error: "Outfit not found" }, { status: 404 });
    }

    console.log("Successfully found outfit, returning data");
    return Response.json({ outfit });
  } catch (error) {
    console.error("Error in GET /api/outfits/[id]:", error);
    console.error("Error details:", {
      name: error.name,
      message: error.message,
      stack: error.stack,
    });
    return Response.json({ error: "Failed to fetch outfit" }, { status: 500 });
  }
}
