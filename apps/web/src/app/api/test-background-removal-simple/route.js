/**
 * 简化版背景移除API（生产版本）
 * ✅ 使用测试成功的 HTTP URL 方案
 *
 * 🔧 修复方案：
 * - Data URI → 上传到 Supabase → 获取 HTTP URL
 * - HTTP URL → 直接使用 Replicate 处理
 * - 避免 base64 编码问题，提高稳定性
 */

import { uploadBuffer } from "@/app/api/utils/supabase-storage.js";

export async function POST(request) {
  try {
    const {
      image_url,
      model = "u2netcloth",
      alpha_matting = false,
      return_transparent_only = false,
      test_mode = false,
    } = await request.json();

    if (!image_url) {
      return Response.json({ error: "image_url is required" }, { status: 400 });
    }

    console.log(
      "🔧 [API] Starting background removal with HTTP URL strategy...",
    );
    console.log(
      "📷 [API] Image URL type:",
      image_url.startsWith("data:") ? "Data URI" : "HTTP URL",
    );
    console.log("🤖 [API] Model:", model, "| Alpha Matting:", alpha_matting);
    console.log("🎯 [API] Return transparent only:", return_transparent_only);

    let httpUrl = image_url;

    // Step 1: 如果是 data URI，先上传到 Supabase 获取 HTTP URL
    if (image_url.startsWith("data:image/")) {
      console.log("📤 [API] Data URI detected, uploading to Supabase...");

      // 验证和处理 data URI
      const match = image_url.match(
        /^data:image\/(jpeg|jpg|png|webp);base64,(.+)$/,
      );
      if (!match) {
        throw new Error("Invalid data URI format");
      }

      const imageType = match[1];
      let base64Data = match[2];

      console.log("📊 [API] Data URI info:", {
        type: imageType,
        base64Length: base64Data.length,
        estimatedSizeKB: Math.round((base64Data.length * 0.75) / 1024),
      });

      // 修复 base64 padding
      const paddingNeeded = (4 - (base64Data.length % 4)) % 4;
      if (paddingNeeded > 0) {
        console.log(`🔧 [API] Adding ${paddingNeeded} padding characters`);
        base64Data = base64Data + "=".repeat(paddingNeeded);
      }

      // 验证 base64 数据
      let buffer;
      try {
        buffer = Buffer.from(base64Data, "base64");
        console.log("✅ [API] Base64 decode successful:", {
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
        console.error("❌ [API] Base64 validation failed:", error.message);
        throw new Error(`Invalid base64 data: ${error.message}`);
      }

      // 上传到 Supabase
      console.log("📤 [API] Uploading to Supabase...");
      const uploadResult = await uploadBuffer(buffer, {
        folder: "background-removal-temp",
        extension: imageType === "jpg" ? "jpeg" : imageType,
        mimeType: `image/${imageType}`,
      });

      httpUrl = uploadResult.url;
      console.log("✅ [API] Upload successful:", httpUrl);
    } else if (image_url.startsWith("http")) {
      console.log("🌐 [API] HTTP URL provided, using directly");
    } else {
      throw new Error("Invalid image URL format");
    }

    // Step 2: 使用 HTTP URL 调用 Replicate
    console.log("🚀 [API] Calling Replicate with HTTP URL...");
    const resultImageUrl = await removeBackgroundWithReplicate(
      httpUrl,
      model,
      alpha_matting,
    );

    console.log("✅ [API] Background removal successful!");

    return Response.json({
      success: true,
      original_url: image_url.substring(0, 100) + "...",
      uploaded_url: image_url.startsWith("data:") ? httpUrl : undefined,
      processed_url: resultImageUrl,
      method: "http_url_via_supabase",
      model_used: model,
      alpha_matting_enabled: alpha_matting,
      return_transparent_only,
      test_mode,
      processing_details: {
        upload_to_supabase: image_url.startsWith("data:"),
        used_http_url: true,
        processed_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("❌ [API] Background removal failed:", error);
    return Response.json(
      {
        success: false,
        error: error.message,
        details: error.stack,
      },
      { status: 500 },
    );
  }
}

/**
 * 调用 Replicate API
 */
async function removeBackgroundWithReplicate(imageUrl, model, alphaMatting) {
  const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN;

  if (!REPLICATE_API_TOKEN) {
    throw new Error("REPLICATE_API_TOKEN not configured");
  }

  console.log("🚀 [REPLICATE] Creating prediction...");
  console.log("📋 [REPLICATE] Input URL:", imageUrl.substring(0, 100));

  // 模型版本
  const modelVersions = {
    u2netcloth:
      "fb8af171cfa1616ddcf1242c093f9c46bcada5ad4cf6f2fbe8b81b330ec5c003",
    u2net: "fb8af171cfa1616ddcf1242c093f9c46bcada5ad4cf6f2fbe8b81b330ec5c003",
    silueta: "fb8af171cfa1616ddcf1242c093f9c46bcada5ad4cf6f2fbe8b81b330ec5c003",
  };

  const version = modelVersions[model] || modelVersions["u2netcloth"];

  // 创建预测
  const createResponse = await fetch(
    "https://api.replicate.com/v1/predictions",
    {
      method: "POST",
      headers: {
        Authorization: `Token ${REPLICATE_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        version: version,
        input: {
          image: imageUrl, // 使用 HTTP URL
          model: model,
          alpha_matting: alphaMatting,
          alpha_matting_foreground_threshold: 270,
          alpha_matting_background_threshold: 20,
          alpha_matting_erode_size: 10,
        },
      }),
    },
  );

  if (!createResponse.ok) {
    const errorData = await createResponse.text();
    console.error("❌ [REPLICATE] Create failed:", errorData);
    throw new Error(
      `Replicate API failed: ${createResponse.status} - ${errorData}`,
    );
  }

  const prediction = await createResponse.json();
  console.log("📄 [REPLICATE] Prediction created:", prediction.id);

  // 如果立即完成
  if (prediction.status === "succeeded" && prediction.output) {
    console.log("⚡ [REPLICATE] Immediate success!");
    return prediction.output;
  }

  // 轮询等待完成
  let completedPrediction = prediction;
  let attempts = 0;
  const maxAttempts = 60;

  while (
    completedPrediction.status !== "succeeded" &&
    completedPrediction.status !== "failed" &&
    attempts < maxAttempts
  ) {
    await new Promise((resolve) => setTimeout(resolve, 3000));
    attempts++;

    console.log(
      `⏳ [REPLICATE] Checking status (${attempts}/${maxAttempts})...`,
    );

    const statusResponse = await fetch(
      `https://api.replicate.com/v1/predictions/${prediction.id}`,
      {
        headers: {
          Authorization: `Token ${REPLICATE_API_TOKEN}`,
        },
      },
    );

    if (!statusResponse.ok) {
      throw new Error(`Status check failed: ${statusResponse.status}`);
    }

    completedPrediction = await statusResponse.json();
    console.log(`📊 [REPLICATE] Status: ${completedPrediction.status}`);

    if (completedPrediction.logs) {
      console.log(`📝 [REPLICATE] Logs:`, completedPrediction.logs.slice(-200));
    }

    if (completedPrediction.status === "failed") {
      console.error("❌ [REPLICATE] Failed:", completedPrediction.error);
      throw new Error(
        `Replicate failed: ${completedPrediction.error || "Unknown error"}`,
      );
    }
  }

  if (completedPrediction.status !== "succeeded") {
    throw new Error("Replicate timed out");
  }

  if (!completedPrediction.output) {
    throw new Error("No output from Replicate");
  }

  console.log("✅ [REPLICATE] Success! Output:", completedPrediction.output);
  return completedPrediction.output;
}
