/**
 * 🔑 Replicate Token Test API
 *
 * Tests if REPLICATE_API_TOKEN is configured and working
 */

export async function POST(request) {
  try {
    const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN;

    console.log("🔍 Testing Replicate API Token...");
    console.log("  Token exists:", !!REPLICATE_API_TOKEN);
    console.log("  Token length:", REPLICATE_API_TOKEN?.length || 0);

    // Check if token is configured
    if (!REPLICATE_API_TOKEN) {
      console.log("❌ REPLICATE_API_TOKEN not configured");
      return Response.json(
        {
          success: false,
          configured: false,
          error: "REPLICATE_API_TOKEN environment variable is not set",
          accessible: false,
        },
        { status: 500 },
      );
    }

    // Test if Replicate token works
    const testResponse = await fetch("https://api.replicate.com/v1/models", {
      headers: {
        Authorization: `Token ${REPLICATE_API_TOKEN}`,
      },
    });

    console.log("Replicate API accessible:", testResponse.ok);
    console.log("Response status:", testResponse.status);

    if (!testResponse.ok) {
      const errorText = await testResponse.text();
      console.error("❌ Replicate API error:", errorText);

      return Response.json(
        {
          success: false,
          configured: true,
          accessible: false,
          status: testResponse.status,
          error: `Replicate API returned status ${testResponse.status}`,
          details: errorText,
        },
        { status: testResponse.status },
      );
    }

    const data = await testResponse.json();
    const modelsCount = data?.results?.length || 0;

    console.log("✅ Replicate API token is valid!");
    console.log("   Models available:", modelsCount);

    return Response.json({
      success: true,
      configured: true,
      accessible: true,
      status: testResponse.status,
      models_count: modelsCount,
      message: "Replicate API token is valid and working!",
    });
  } catch (error) {
    console.error("❌ Token test failed:", error);
    return Response.json(
      {
        success: false,
        configured: !!process.env.REPLICATE_API_TOKEN,
        accessible: false,
        error: error.message,
        details: error.stack,
      },
      { status: 500 },
    );
  }
}
