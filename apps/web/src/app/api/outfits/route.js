import sql from "@/app/api/utils/sql";

export async function GET() {
  try {
    console.log("GET /api/outfits - Fetching all outfits");

    const outfits = await sql`
      SELECT o.*, 
             COUNT(oi.id) as item_count,
             ARRAY_AGG(
               JSON_BUILD_OBJECT(
                 'id', ci.id,
                 'name', ci.name,
                 'image_url', ci.image_url,
                 'position_x', oi.position_x,
                 'position_y', oi.position_y,
                 'scale_factor', oi.scale_factor,
                 'rotation', oi.rotation
               )
             ) FILTER (WHERE ci.id IS NOT NULL) as items
      FROM outfits o
      LEFT JOIN outfit_items oi ON o.id = oi.outfit_id
      LEFT JOIN clothing_items ci ON oi.clothing_item_id = ci.id
      GROUP BY o.id
      ORDER BY o.created_at DESC
    `;

    console.log(`Successfully fetched ${outfits.length} outfits`);
    console.log(
      "Outfits summary:",
      outfits.map((o) => ({
        id: o.id,
        name: o.name,
        item_count: o.item_count,
      })),
    );

    return Response.json({ outfits });
  } catch (error) {
    console.error("Error fetching outfits:", error);
    console.error("Error details:", {
      name: error.name,
      message: error.message,
      stack: error.stack,
    });
    return Response.json({ error: "Failed to fetch outfits" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { name, description, items, season } = await request.json();

    if (!name) {
      return Response.json(
        { error: "Outfit name is required" },
        { status: 400 },
      );
    }

    const [outfit, outfitItems] = await sql.transaction([
      sql`
        INSERT INTO outfits (name, description, season)
        VALUES (${name}, ${description}, ${season || "spring_summer"})
        RETURNING *
      `,
      ...(items || []).map(
        (item) => sql`
        INSERT INTO outfit_items (outfit_id, clothing_item_id, position_x, position_y, scale_factor, rotation)
        VALUES (currval('outfits_id_seq'), ${item.clothing_item_id}, ${item.position_x || 0}, ${item.position_y || 0}, ${item.scale_factor || 1}, ${item.rotation || 0})
        RETURNING *
      `,
      ),
    ]);

    return Response.json({ outfit: outfit[0], items: outfitItems });
  } catch (error) {
    console.error("Error creating outfit:", error);
    return Response.json({ error: "Failed to create outfit" }, { status: 500 });
  }
}
