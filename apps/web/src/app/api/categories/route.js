import { supabaseAdmin } from "@/utils/supabase";

export async function GET() {
  try {
    const { data: categories, error } = await supabaseAdmin
      .from("categories")
      .select("*")
      .order("display_order");

    if (error) {
      throw error;
    }

    return Response.json({ categories: categories || [] });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return Response.json(
      { error: "Failed to fetch categories", details: error.message },
      { status: 500 },
    );
  }
}
