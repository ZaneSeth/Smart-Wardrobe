import sql from "@/app/api/utils/sql";
import { uploadImageFromUrl } from "@/app/api/utils/supabase-storage";

/**
 * 低成本抠图 API - 使用 Replicate rembg 模型
 * POST /api/clothing/remove-bg
 */
export async function POST(request) {
  try {
    const { clothing_item_id, image_url } = await request.json();

    if (!clothing_item_id || !image_url) {
      return Response.json(
        { error: "clothing_item_id and image_url are required" },
        { status: 400 },
      );
    }

    console.log("🎨 Starting background removal process...");
    console.log("📷 Item ID:", clothing_item_id);
    console.log("🖼️ Image URL:", image_url);

    // 验证衣物项目是否存在
    const existingItem = await sql`
      SELECT id, name, image_url FROM clothing_items 
      WHERE id = ${clothing_item_id}
    `;

    if (existingItem.length === 0) {
      return Response.json(
        { error: "Clothing item not found" },
        { status: 404 },
      );
    }

    const item = existingItem[0];
    console.log("✅ Found clothing item:", item.name);

    // 第一步：调用 Replicate API 进行抠图
    console.log("🤖 Calling Replicate API for background removal...");
    const processedImageUrl = await removeBackgroundWithReplicate(image_url);

    if (!processedImageUrl) {
      throw new Error("Background removal failed");
    }

    console.log("✅ Background removed successfully:", processedImageUrl);

    // 第二步：上传抠图结果到 Supabase Storage
    console.log("📤 Uploading processed image to Supabase...");
    const uploadResult = await uploadImageFromUrl(processedImageUrl, {
      folder: "processed-images",
      fileName: `processed_${clothing_item_id}_${Date.now()}`,
      bucket: "clothing-images",
    });

    console.log("✅ Upload successful:", uploadResult.url);

    // 第三步：更新数据库记录
    console.log("💾 Updating database with processed image URL...");
    await sql`
      UPDATE clothing_items 
      SET 
        processed_image_url = ${uploadResult.url},
        background_removal_applied = true,
        processing_metadata = ${JSON.stringify({
          method: "replicate_rembg",
          processed_at: new Date().toISOString(),
          original_url: image_url,
          supabase_path: uploadResult.path,
          file_size: uploadResult.size,
        })},
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${clothing_item_id}
    `;

    console.log("✅ Database updated successfully");

    return Response.json({
      success: true,
      clothing_item_id: clothing_item_id,
      original_url: image_url,
      processed_url: uploadResult.url,
      message: "Background removed successfully",
      processing_details: {
        method: "replicate_rembg",
        upload_path: uploadResult.path,
        file_size: uploadResult.size,
        processed_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("❌ Background removal failed:", error);
    return Response.json(
      {
        error: "Background removal failed",
        details: error.message,
      },
      { status: 500 },
    );
  }
}

/**
 * 使用 Replicate rembg 模型移除背景
 * @param {string} imageUrl - 原始图片URL
 * @returns {Promise<string>} 处理后的图片URL
 */
async function removeBackgroundWithReplicate(imageUrl) {
  const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN;

  if (!REPLICATE_API_TOKEN) {
    throw new Error("REPLICATE_API_TOKEN environment variable is required");
  }

  try {
    console.log("🚀 Creating Replicate prediction...");

    // 创建预测请求
    const createResponse = await fetch(
      "https://api.replicate.com/v1/predictions",
      {
        method: "POST",
        headers: {
          Authorization: `Token ${REPLICATE_API_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          version:
            "fb8af171cfa1616ddcf1242c093f9c46bcada5ad4cf6f2fbe8b81b330ec5c003", // cjwbw/rembg latest version
          input: {
            image: imageUrl,
          },
        }),
      },
    );

    if (!createResponse.ok) {
      const errorData = await createResponse.text();
      throw new Error(
        `Replicate API create failed: ${createResponse.status} - ${errorData}`,
      );
    }

    const prediction = await createResponse.json();
    console.log("📄 Prediction created:", prediction.id);
    console.log("⏳ Status:", prediction.status);

    // 等待处理完成
    let completedPrediction = prediction;
    let attempts = 0;
    const maxAttempts = 60; // 最多等待5分钟 (60 * 5秒)

    while (
      completedPrediction.status !== "succeeded" &&
      completedPrediction.status !== "failed" &&
      attempts < maxAttempts
    ) {
      await new Promise((resolve) => setTimeout(resolve, 5000)); // 等待5秒
      attempts++;

      console.log(`⏳ Checking status (attempt ${attempts}/${maxAttempts})...`);

      const statusResponse = await fetch(
        `https://api.replicate.com/v1/predictions/${prediction.id}`,
        {
          headers: {
            Authorization: `Token ${REPLICATE_API_TOKEN}`,
          },
        },
      );

      if (!statusResponse.ok) {
        throw new Error(
          `Replicate API status check failed: ${statusResponse.status}`,
        );
      }

      completedPrediction = await statusResponse.json();
      console.log(`📊 Current status: ${completedPrediction.status}`);

      if (completedPrediction.status === "failed") {
        throw new Error(
          `Replicate processing failed: ${completedPrediction.error || "Unknown error"}`,
        );
      }
    }

    if (completedPrediction.status !== "succeeded") {
      throw new Error("Replicate processing timed out");
    }

    if (!completedPrediction.output) {
      throw new Error("No output from Replicate processing");
    }

    console.log("✅ Replicate processing completed successfully");
    console.log("🖼️ Output URL:", completedPrediction.output);

    return completedPrediction.output;
  } catch (error) {
    console.error("❌ Replicate API error:", error);
    throw new Error(`Replicate background removal failed: ${error.message}`);
  }
}

/**
 * 批量抠图 API - 处理多个衣物项目
 * 可以通过 ?batch=true 查询参数访问
 */
export async function POST_BATCH(request) {
  try {
    const { clothing_item_ids } = await request.json();

    if (!Array.isArray(clothing_item_ids) || clothing_item_ids.length === 0) {
      return Response.json(
        { error: "clothing_item_ids array is required" },
        { status: 400 },
      );
    }

    console.log("🎨 Starting batch background removal...");
    console.log("📋 Processing", clothing_item_ids.length, "items");

    const results = [];
    const errors = [];

    for (const itemId of clothing_item_ids) {
      try {
        console.log(`🔄 Processing item ${itemId}...`);

        // 获取衣物项目信息
        const item = await sql`
          SELECT id, name, image_url FROM clothing_items 
          WHERE id = ${itemId} AND processed_image_url IS NULL
        `;

        if (item.length === 0) {
          errors.push({
            clothing_item_id: itemId,
            error: "Item not found or already processed",
          });
          continue;
        }

        // 调用单个抠图处理
        const processedUrl = await removeBackgroundWithReplicate(
          item[0].image_url,
        );

        // 上传到 Supabase
        const uploadResult = await uploadImageFromUrl(processedUrl, {
          folder: "processed-images",
          fileName: `batch_processed_${itemId}_${Date.now()}`,
          bucket: "clothing-images",
        });

        // 更新数据库
        await sql`
          UPDATE clothing_items 
          SET 
            processed_image_url = ${uploadResult.url},
            background_removal_applied = true,
            processing_metadata = ${JSON.stringify({
              method: "replicate_rembg_batch",
              processed_at: new Date().toISOString(),
              batch_processing: true,
              supabase_path: uploadResult.path,
            })},
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ${itemId}
        `;

        results.push({
          clothing_item_id: itemId,
          name: item[0].name,
          original_url: item[0].image_url,
          processed_url: uploadResult.url,
          status: "success",
        });

        console.log(`✅ Completed item ${itemId}`);

        // 批量处理间隔，避免API限制
        await new Promise((resolve) => setTimeout(resolve, 2000));
      } catch (error) {
        console.error(`❌ Failed to process item ${itemId}:`, error);
        errors.push({
          clothing_item_id: itemId,
          error: error.message,
        });
      }
    }

    return Response.json({
      success: true,
      processed_count: results.length,
      error_count: errors.length,
      results,
      errors,
      summary: {
        total_requested: clothing_item_ids.length,
        successful: results.length,
        failed: errors.length,
        processed_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("❌ Batch background removal failed:", error);
    return Response.json(
      {
        error: "Batch background removal failed",
        details: error.message,
      },
      { status: 500 },
    );
  }
}
