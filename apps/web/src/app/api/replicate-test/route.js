import {
  validateReplicateConfig,
  getAvailableRembgModels,
} from "../clothing/segment/processors/replicateApi.js";
import { removeBackgroundWithReplicate } from "../clothing/segment/processors/replicateApi.js";

/**
 * Test Replicate configuration and functionality
 */
export async function GET(request) {
  try {
    console.log("🧪 Testing Replicate configuration...");

    // Validate configuration
    const configValidation = validateReplicateConfig();

    // Get available models
    const availableModels = getAvailableRembgModels();

    return Response.json({
      success: true,
      configuration: configValidation,
      available_models: availableModels,
      api_info: {
        endpoint: "https://api.replicate.com/v1/predictions",
        model: "cjwbw/rembg",
        documentation: "https://replicate.com/cjwbw/rembg",
      },
      test_endpoints: {
        config_test: "/api/replicate-test",
        background_removal_test: "/api/replicate-test (POST with image)",
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ Replicate test failed:", error);
    return Response.json(
      {
        success: false,
        error: error.message,
        configuration: validateReplicateConfig(),
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}

/**
 * Test background removal with a sample image
 */
export async function POST(request) {
  try {
    console.log("🧪 Testing Replicate background removal...");

    const { image_base64, model, alpha_matting } = await request.json();

    if (!image_base64) {
      return Response.json(
        { error: "image_base64 is required" },
        { status: 400 },
      );
    }

    // Test configuration first
    const configValidation = validateReplicateConfig();
    if (!configValidation.valid) {
      return Response.json(
        {
          error: "Replicate configuration invalid",
          configuration: configValidation,
        },
        { status: 400 },
      );
    }

    console.log(`🚀 Testing with model: ${model || "u2net"}`);

    // Test background removal
    const startTime = Date.now();

    const result = await removeBackgroundWithReplicate(image_base64, {
      model: model || "u2net",
      alpha_matting: alpha_matting || false,
    });

    const totalTime = Date.now() - startTime;

    return Response.json({
      success: true,
      test_duration_ms: totalTime,
      replicate_result: result,
      configuration: configValidation,
      test_parameters: {
        model: model || "u2net",
        alpha_matting: alpha_matting || false,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ Replicate background removal test failed:", error);

    return Response.json(
      {
        success: false,
        error: error.message,
        error_type: error.name,
        configuration: validateReplicateConfig(),
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}
