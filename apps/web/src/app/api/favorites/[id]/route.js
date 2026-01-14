import sql from "@/app/api/utils/sql";

export async function DELETE(request, { params }) {
  try {
    const { id } = params;

    console.log(
      "DELETE /api/favorites/[id] - Received request for favorite ID:",
      id,
    );

    if (!id) {
      console.error("No ID provided in request");
      return Response.json(
        { error: "Favorite ID is required" },
        { status: 400 },
      );
    }

    console.log("Deleting favorite with ID:", id);

    const [deleted] = await sql`
      DELETE FROM favorites WHERE id = ${id}
      RETURNING *
    `;

    if (!deleted) {
      console.error("Favorite not found for ID:", id);
      return Response.json({ error: "Favorite not found" }, { status: 404 });
    }

    console.log("Successfully deleted favorite:", deleted);
    return Response.json({ success: true, deleted });
  } catch (error) {
    console.error("Error in DELETE /api/favorites/[id]:", error);
    console.error("Error details:", {
      name: error.name,
      message: error.message,
      stack: error.stack,
    });
    return Response.json(
      { error: "Failed to delete favorite" },
      { status: 500 },
    );
  }
}
