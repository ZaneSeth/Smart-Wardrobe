/**
 * 🚀 Replicate API Background Removal with HTTP URL approach
 * High-quality background removal using Replicate's cloud infrastructure
 *
 * ✅ 修复方案：使用 HTTP URL 代替 base64 data URI
 * - 上传到 Supabase 获取 HTTP URL
 * - 使用 HTTP URL 调用 Replicate
 * - 避免 base64 编码问题
 */

import { uploadBuffer } from "@/app/api/utils/supabase-storage.js";

/**
 * Remove background using Replicate with HTTP URL approach
 * @param {string} base64Image - Base64 encoded image data
 * @param {Object} options - Processing options
 * @returns {Object} Processing result
 */
export async function removeBackgroundWithReplicate(base64Image, options = {}) {
  console.log(
    "🚀 Starting Replicate background removal with HTTP URL approach...",
  );

  const startTime = Date.now();

  try {
    // Validate Replicate API token
    const replicateToken = process.env.REPLICATE_API_TOKEN;
    if (!replicateToken) {
      throw new Error(
        "REPLICATE_API_TOKEN environment variable is not configured",
      );
    }

    // 🔧 处理 base64 数据
    let imageData = base64Image;

    console.log("🔧 Processing base64 image data...");

    // Remove data URL prefix if present
    if (imageData.startsWith("data:image/")) {
      const match = imageData.match(
        /^data:image\/(jpeg|jpg|png|webp);base64,(.+)$/,
      );
      if (match) {
        imageData = match[2];
        console.log("✅ Extracted base64 from data URI");
      } else {
        imageData = imageData.split(",")[1];
        console.log("⚠️ Used fallback extraction method");
      }
    }

    // 🔧 修复 base64 padding
    const paddingNeeded = (4 - (imageData.length % 4)) % 4;
    if (paddingNeeded > 0) {
      console.log(`🔧 Adding ${paddingNeeded} padding characters`);
      imageData = imageData + "=".repeat(paddingNeeded);
    }

    // ✅ 关键修复：上传到 Supabase 获取 HTTP URL
    console.log("📤 Uploading to Supabase to get HTTP URL...");

    let buffer;
    try {
      buffer = Buffer.from(imageData, "base64");
      console.log("✅ Base64 decode successful:", {
        bufferSize: buffer.length,
        bufferSizeKB: Math.round(buffer.length / 1024),
      });

      // 验证图片格式（检查文件头）
      const isPNG = buffer[0] === 0x89 && buffer[1] === 0x50;
      const isJPEG = buffer[0] === 0xff && buffer[1] === 0xd8;
      const isWEBP = buffer[0] === 0x52 && buffer[1] === 0x49;

      if (!isPNG && !isJPEG && !isWEBP) {
        throw new Error("Unknown or invalid image format");
      }
    } catch (error) {
      console.error("❌ Base64 validation failed:", error.message);
      throw new Error(`Invalid base64 data: ${error.message}`);
    }

    // 上传到 Supabase
    const uploadResult = await uploadBuffer(buffer, {
      folder: "background-removal-input",
      extension: "jpeg",
      mimeType: "image/jpeg",
    });

    const httpUrl = uploadResult.url;
    console.log("✅ Upload successful, HTTP URL:", httpUrl);

    // ✅ 使用 HTTP URL 调用 Replicate
    console.log("🌐 Creating Replicate prediction with HTTP URL...");

    const prediction = await createReplicatePrediction(
      httpUrl,
      replicateToken,
      options,
    );

    console.log("⏳ Waiting for prediction completion...");

    // Wait for prediction to complete
    const completedPrediction = await waitForPredictionCompletion(
      prediction.id,
      replicateToken,
    );

    // Process the result
    const result = await processReplicateResult(completedPrediction, startTime);

    console.log("✅ Replicate background removal completed successfully");
    return result;
  } catch (error) {
    console.error("❌ Replicate background removal failed:", error);
    throw new Error(`Replicate background removal failed: ${error.message}`);
  }
}

/**
 * Create a prediction using Replicate API with HTTP URL
 * @param {string} imageUrl - HTTP URL of the image
 * @param {string} apiToken - Replicate API token
 * @param {Object} options - Processing options
 * @returns {Object} Prediction object
 */
async function createReplicatePrediction(imageUrl, apiToken, options) {
  console.log(
    "🌐 Creating prediction with HTTP URL:",
    imageUrl.substring(0, 100),
  );

  const requestBody = {
    version: "fb8af171cfa1616ddcf1242c093f9c46bcada5ad4cf6f2fbe8b81b330ec5c003", // cjwbw/rembg latest version
    input: {
      image: imageUrl, // ✅ 使用 HTTP URL 代替 data URI
      model: options.model || "u2net",
      alpha_matting: options.alpha_matting || false,
      alpha_matting_foreground_threshold:
        options.alpha_matting_foreground_threshold || 240,
      alpha_matting_background_threshold:
        options.alpha_matting_background_threshold || 10,
      alpha_matting_erode_size: options.alpha_matting_erode_size || 10,
    },
  };

  const response = await fetch("https://api.replicate.com/v1/predictions", {
    method: "POST",
    headers: {
      Authorization: `Token ${apiToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorData = await response.text();
    console.error("❌ Replicate API error response:", errorData);
    throw new Error(
      `Failed to create Replicate prediction: ${response.status} - ${errorData}`,
    );
  }

  return await response.json();
}

/**
 * Wait for prediction to complete by polling
 * @param {string} predictionId - Prediction ID
 * @param {string} apiToken - Replicate API token
 * @param {number} maxWaitTime - Maximum wait time in seconds (default: 120)
 * @returns {Object} Completed prediction
 */
async function waitForPredictionCompletion(
  predictionId,
  apiToken,
  maxWaitTime = 120, // ✅ 修复：从60秒改为120秒，匹配config.js配置
) {
  const startTime = Date.now();
  const maxWaitMs = maxWaitTime * 1000;

  while (Date.now() - startTime < maxWaitMs) {
    const response = await fetch(
      `https://api.replicate.com/v1/predictions/${predictionId}`,
      {
        headers: {
          Authorization: `Token ${apiToken}`,
        },
      },
    );

    if (!response.ok) {
      throw new Error(`Failed to get prediction status: ${response.status}`);
    }

    const prediction = await response.json();

    console.log(`📊 Prediction status: ${prediction.status}`);

    if (prediction.status === "succeeded") {
      return prediction;
    }

    if (prediction.status === "failed") {
      throw new Error(
        `Prediction failed: ${prediction.error || "Unknown error"}`,
      );
    }

    if (prediction.status === "canceled") {
      throw new Error("Prediction was canceled");
    }

    // Wait 2 seconds before next poll
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }

  throw new Error(`Prediction timed out after ${maxWaitTime} seconds`);
}

/**
 * Process the completed Replicate result
 * @param {Object} prediction - Completed prediction object
 * @param {number} startTime - Processing start time
 * @returns {Object} Formatted result
 */
async function processReplicateResult(prediction, startTime) {
  const processingTime = (Date.now() - startTime) / 1000;

  if (!prediction.output) {
    throw new Error("No output received from Replicate prediction");
  }

  // Replicate returns a URL to the processed image
  const outputImageUrl = prediction.output;

  // Download the image and convert to base64 for consistency with existing system
  console.log("📥 Downloading processed image from Replicate...");

  const imageResponse = await fetch(outputImageUrl);
  if (!imageResponse.ok) {
    throw new Error(
      `Failed to download processed image: ${imageResponse.status}`,
    );
  }

  const imageBuffer = await imageResponse.arrayBuffer();
  const base64Result = Buffer.from(imageBuffer).toString("base64");
  const dataUrl = `data:image/png;base64,${base64Result}`;

  return {
    success: true,
    method: "replicate_rembg_http_url",
    confidence: 0.95,
    segmented_image: dataUrl,
    mask_image: null,
    original_url: outputImageUrl,
    analysis: {
      background_removal: {
        service: "Replicate cjwbw/rembg (HTTP URL)",
        model: prediction.input?.model || "u2net",
        processing_time: processingTime,
        quality: "professional",
        prediction_id: prediction.id,
        replicate_url: outputImageUrl,
        method: "http_url_via_supabase",
      },
      total_processing_time: processingTime,
      method: "replicate_rembg_http_url",
    },
    message: `🚀 Replicate背景移除完成（HTTP URL方案）！\n🤖 模型: ${prediction.input?.model || "u2net"}\n⏱️ 用时${processingTime.toFixed(1)}秒`,
  };
}

/**
 * Get available rembg models for Replicate
 * @returns {Array} Available model options
 */
export function getAvailableRembgModels() {
  return [
    {
      value: "u2net",
      label: "U²-Net (General purpose)",
      description: "Best for general use cases",
    },
    {
      value: "u2netcloth",
      label: "U²-Net Cloth",
      description: "Optimized for clothing and fashion",
    },
    {
      value: "silueta",
      label: "Silueta",
      description: "Good for people and objects",
    },
    {
      value: "isnet-general-use",
      label: "IS-Net General",
      description: "High accuracy general model",
    },
  ];
}

/**
 * Validate Replicate configuration
 * @returns {Object} Validation result
 */
export function validateReplicateConfig() {
  const token = process.env.REPLICATE_API_TOKEN;

  return {
    valid: !!token,
    message: token
      ? "✅ Replicate API token configured"
      : "❌ REPLICATE_API_TOKEN not found in environment variables",
    token_present: !!token,
  };
}
