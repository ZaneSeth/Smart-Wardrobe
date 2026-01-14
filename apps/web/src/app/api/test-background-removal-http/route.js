/**
 * 🔧 HTTP URL 版本的背景移除测试API
 * 通过上传到 Supabase 获取 HTTP URL，避免 data URI 问题
 */

import { uploadBuffer } from "@/app/api/utils/supabase-storage.js";

export async function POST(request) {
  try {
    const {
      image_url,
      model = "u2netcloth",
      alpha_matting = false,
    } = await request.json();

    if (!image_url) {
      return Response.json({ error: "image_url is required" }, { status: 400 });
    }

    console.log("🔧 [HTTP-TEST] Starting background removal with HTTP URL...");

    // Step 1: 验证和处理输入
    let base64Data, imageType;

    if (image_url.startsWith("data:image/")) {
      const match = image_url.match(
        /^data:image\/(jpeg|jpg|png|webp);base64,(.+)$/,
      );
      if (!match) {
        throw new Error("Invalid data URI format");
      }
      imageType = match[1];
      base64Data = match[2];

      console.log("📊 [HTTP-TEST] Data URI detected:", {
        type: imageType,
        base64Length: base64Data.length,
        estimatedSizeKB: Math.round((base64Data.length * 0.75) / 1024),
      });
    } else if (image_url.startsWith("http")) {
      console.log("🌐 [HTTP-TEST] HTTP URL provided, using directly");
      // 直接使用 HTTP URL
      const resultImageUrl = await removeBackgroundWithReplicate(
        image_url,
        model,
        alpha_matting,
      );

      return Response.json({
        success: true,
        original_url: image_url,
        processed_url: resultImageUrl,
        method: "http_url_direct",
      });
    } else {
      throw new Error("Invalid image URL format");
    }

    // Step 2: 修复 Base64 padding
    const paddingNeeded = (4 - (base64Data.length % 4)) % 4;
    if (paddingNeeded > 0) {
      console.log(`🔧 [HTTP-TEST] Adding ${paddingNeeded} padding characters`);
      base64Data = base64Data + "=".repeat(paddingNeeded);
    }

    // Step 3: 验证 base64 数据可以解码
    console.log("🔍 [HTTP-TEST] Validating base64 data...");
    let buffer;
    try {
      buffer = Buffer.from(base64Data, "base64");
      console.log("✅ [HTTP-TEST] Base64 decode successful:", {
        bufferSize: buffer.length,
        bufferSizeKB: Math.round(buffer.length / 1024),
      });

      // 验证图片格式（通过检查文件头）
      const isPNG = buffer[0] === 0x89 && buffer[1] === 0x50;
      const isJPEG = buffer[0] === 0xff && buffer[1] === 0xd8;
      const isWEBP = buffer[0] === 0x52 && buffer[1] === 0x49;

      const detectedFormat = isPNG
        ? "PNG"
        : isJPEG
          ? "JPEG"
          : isWEBP
            ? "WEBP"
            : "UNKNOWN";

      console.log("🔍 [HTTP-TEST] Image format detected:", detectedFormat);

      if (!isPNG && !isJPEG && !isWEBP) {
        throw new Error("Unknown or invalid image format");
      }

      // 如果检测到的格式与声明的不匹配，使用检测到的格式
      if (detectedFormat !== imageType.toUpperCase()) {
        console.log(
          `⚠️ [HTTP-TEST] Format mismatch: declared ${imageType}, detected ${detectedFormat}, using detected format`,
        );
        imageType = detectedFormat.toLowerCase();
      }
    } catch (error) {
      console.error("❌ [HTTP-TEST] Base64 validation failed:", error.message);
      throw new Error(`Invalid base64 data: ${error.message}`);
    }

    // Step 4: 直接上传到 Supabase 获取 HTTP URL
    console.log("📤 [HTTP-TEST] Uploading to Supabase...");
    const uploadResult = await uploadBuffer(buffer, {
      folder: "test-background-removal",
      extension: imageType === "jpg" ? "jpeg" : imageType,
      mimeType: `image/${imageType}`,
    });
    const httpUrl = uploadResult.url;
    console.log("✅ [HTTP-TEST] Upload successful:", httpUrl);

    // Step 5: 使用 HTTP URL 调用 Replicate
    console.log("🚀 [HTTP-TEST] Calling Replicate with HTTP URL...");
    const resultImageUrl = await removeBackgroundWithReplicate(
      httpUrl,
      model,
      alpha_matting,
    );

    console.log("✅ [HTTP-TEST] Background removal successful!");

    return Response.json({
      success: true,
      original_url: image_url.substring(0, 100) + "...",
      uploaded_url: httpUrl,
      processed_url: resultImageUrl,
      method: "http_url_via_supabase",
      model_used: model,
      alpha_matting_enabled: alpha_matting,
      processing_details: {
        format_detected: imageType,
        supabase_upload: true,
        buffer_size_kb: Math.round(buffer.length / 1024),
        processed_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("❌ [HTTP-TEST] Failed:", error);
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
