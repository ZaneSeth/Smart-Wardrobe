import sql from "@/app/api/utils/sql";
import { uploadImageFromUrl } from "@/app/api/utils/supabase-storage";

// 使用用户提供的 Supabase 配置
const SUPABASE_URL =
  process.env.SUPABASE_URL || "https://qfluqhwbxovaundytppi.supabase.co";
const SUPABASE_SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || "yrV22UWKxtw7c4T1";

/**
 * 虚拟试衣 API - 使用 Replicate IDM-VTON 模型
 * POST /api/try-on - 创建试衣任务
 * GET /api/try-on?task_id=123 - 查询任务状态
 */

export async function POST(request) {
  try {
    const { user_photo_url, clothing_item_id, outfit_id, garment_photo_url } =
      await request.json();

    if (!user_photo_url) {
      return Response.json(
        { error: "user_photo_url is required" },
        { status: 400 },
      );
    }

    if (!clothing_item_id && !outfit_id) {
      return Response.json(
        { error: "Either clothing_item_id or outfit_id is required" },
        { status: 400 },
      );
    }

    console.log("👕 Starting virtual try-on process...");
    console.log("🧑‍💼 User photo:", user_photo_url);
    console.log("👔 Clothing item ID:", clothing_item_id);
    console.log("👗 Outfit ID:", outfit_id);

    let finalGarmentUrl = garment_photo_url;

    // 如果没有提供服装图片URL，从数据库获取
    if (!finalGarmentUrl) {
      if (clothing_item_id) {
        const clothingItem = await sql`
          SELECT processed_image_url, image_url, name FROM clothing_items 
          WHERE id = ${clothing_item_id}
        `;

        if (clothingItem.length === 0) {
          return Response.json(
            { error: "Clothing item not found" },
            { status: 404 },
          );
        }

        // 优先使用抠图，如果没有则使用原图
        finalGarmentUrl =
          clothingItem[0].processed_image_url || clothingItem[0].image_url;
        console.log("✅ Found clothing item:", clothingItem[0].name);
        console.log("🎨 Using garment URL:", finalGarmentUrl);
      } else if (outfit_id) {
        // 如果是套装，需要特殊处理（暂时返回错误，需要后续实现）
        return Response.json(
          {
            error:
              "Outfit try-on not implemented yet. Please use individual clothing items.",
          },
          { status: 400 },
        );
      }
    }

    if (!finalGarmentUrl) {
      return Response.json(
        { error: "No garment image found" },
        { status: 400 },
      );
    }

    // 第一步：创建任务记录
    const taskResult = await sql`
      INSERT INTO try_on_tasks 
      (user_photo_url, clothing_item_id, outfit_id, garment_photo_url, status)
      VALUES (${user_photo_url}, ${clothing_item_id}, ${outfit_id}, ${finalGarmentUrl}, 'pending')
      RETURNING *
    `;

    const task = taskResult[0];
    console.log("📝 Created task:", task.id);

    // 第二步：启动 Replicate 预测（异步）
    startReplicatePrediction(task.id, user_photo_url, finalGarmentUrl).catch(
      (error) => {
        console.error(`❌ Async prediction failed for task ${task.id}:`, error);
        // 更新任务状态为失败
        sql`
          UPDATE try_on_tasks 
          SET status = 'failed', error_message = ${error.message}, completed_at = CURRENT_TIMESTAMP
          WHERE id = ${task.id}
        `.catch((dbError) => console.error("Database update failed:", dbError));
      },
    );

    return Response.json({
      success: true,
      task_id: task.id,
      status: task.status,
      message: "Try-on task created successfully. Please poll for results.",
      estimated_time_seconds: 60,
      polling_url: `/api/try-on?task_id=${task.id}`,
    });
  } catch (error) {
    console.error("❌ Try-on API error:", error);
    return Response.json(
      {
        error: "Try-on request failed",
        details: error.message,
      },
      { status: 500 },
    );
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const taskId = searchParams.get("task_id");
    const limit = parseInt(searchParams.get("limit")) || 10;
    const status = searchParams.get("status");

    if (taskId) {
      // 查询特定任务状态
      const task = await sql`
        SELECT t.*, c.name as clothing_name 
        FROM try_on_tasks t
        LEFT JOIN clothing_items c ON t.clothing_item_id = c.id
        WHERE t.id = ${taskId}
      `;

      if (task.length === 0) {
        return Response.json({ error: "Task not found" }, { status: 404 });
      }

      return Response.json({
        success: true,
        task: task[0],
      });
    } else {
      // 查询任务列表
      let query = `
        SELECT t.*, c.name as clothing_name 
        FROM try_on_tasks t
        LEFT JOIN clothing_items c ON t.clothing_item_id = c.id
      `;

      const params = [];

      if (status) {
        query += ` WHERE t.status = $${params.length + 1}`;
        params.push(status);
      }

      query += ` ORDER BY t.created_at DESC LIMIT $${params.length + 1}`;
      params.push(limit);

      const tasks = await sql(query, params);

      return Response.json({
        success: true,
        tasks: tasks,
        count: tasks.length,
      });
    }
  } catch (error) {
    console.error("❌ Try-on status query error:", error);
    return Response.json(
      {
        error: "Query failed",
        details: error.message,
      },
      { status: 500 },
    );
  }
}

/**
 * 启动 Replicate IDM-VTON 预测（异步函数）
 */
async function startReplicatePrediction(taskId, userPhotoUrl, garmentPhotoUrl) {
  const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN;

  if (!REPLICATE_API_TOKEN) {
    throw new Error("REPLICATE_API_TOKEN environment variable is required");
  }

  console.log(`🚀 Starting Replicate prediction for task ${taskId}...`);
  const startTime = Date.now();

  try {
    // 更新任务状态为处理中
    await sql`
      UPDATE try_on_tasks 
      SET status = 'processing'
      WHERE id = ${taskId}
    `;

    // 创建 Replicate 预测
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
            "906425dbca90663ff5427624839572cc56ea7d380343d13e2a4c4b09d3f0c30f", // cuuupid/idm-vton latest version
          input: {
            human_img: userPhotoUrl,
            garm_img: garmentPhotoUrl,
            garment_des: "A clothing item for virtual try-on",
            is_checked: true,
            is_checked_crop: false,
            denoise_steps: 30,
            seed: 42,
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
    console.log(`📄 Prediction created for task ${taskId}:`, prediction.id);

    // 保存预测ID
    await sql`
      UPDATE try_on_tasks 
      SET replicate_prediction_id = ${prediction.id}
      WHERE id = ${taskId}
    `;

    // 等待处理完成
    let completedPrediction = prediction;
    let attempts = 0;
    const maxAttempts = 120; // 最多等待10分钟 (120 * 5秒)

    while (
      completedPrediction.status !== "succeeded" &&
      completedPrediction.status !== "failed" &&
      attempts < maxAttempts
    ) {
      await new Promise((resolve) => setTimeout(resolve, 5000)); // 等待5秒
      attempts++;

      console.log(
        `⏳ Checking status for task ${taskId} (attempt ${attempts}/${maxAttempts})...`,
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
        throw new Error(
          `Replicate API status check failed: ${statusResponse.status}`,
        );
      }

      completedPrediction = await statusResponse.json();
      console.log(`📊 Task ${taskId} status: ${completedPrediction.status}`);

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

    console.log(`✅ Replicate processing completed for task ${taskId}`);
    console.log(`🖼️ Output URL:`, completedPrediction.output);

    // 上传结果到 Supabase Storage
    console.log(`📤 Uploading result to Supabase for task ${taskId}...`);
    const uploadResult = await uploadImageFromUrl(completedPrediction.output, {
      folder: "try-on-results",
      fileName: `tryon_${taskId}_${Date.now()}`,
      bucket: "clothing-images",
    });

    const processingTime = Math.round((Date.now() - startTime) / 1000);

    // 更新任务状态为完成
    await sql`
      UPDATE try_on_tasks 
      SET 
        status = 'completed',
        result_photo_url = ${uploadResult.url},
        processing_time_seconds = ${processingTime},
        completed_at = CURRENT_TIMESTAMP
      WHERE id = ${taskId}
    `;

    console.log(
      `🎉 Task ${taskId} completed successfully in ${processingTime}s`,
    );
    console.log(`📸 Result URL: ${uploadResult.url}`);
  } catch (error) {
    const processingTime = Math.round((Date.now() - startTime) / 1000);

    console.error(`❌ Task ${taskId} failed:`, error);

    // 更新任务状态为失败
    await sql`
      UPDATE try_on_tasks 
      SET 
        status = 'failed',
        error_message = ${error.message},
        processing_time_seconds = ${processingTime},
        completed_at = CURRENT_TIMESTAMP
      WHERE id = ${taskId}
    `;

    throw error;
  }
}

/**
 * 批量状态更新API（用于管理）
 * PUT /api/try-on - 批量更新任务状态
 */
export async function PUT(request) {
  try {
    const { action, task_ids } = await request.json();

    if (!action || !Array.isArray(task_ids) || task_ids.length === 0) {
      return Response.json(
        { error: "action and task_ids array are required" },
        { status: 400 },
      );
    }

    let result;

    switch (action) {
      case "cancel":
        result = await sql`
          UPDATE try_on_tasks 
          SET status = 'failed', error_message = 'Cancelled by user', completed_at = CURRENT_TIMESTAMP
          WHERE id = ANY(${task_ids}) AND status IN ('pending', 'processing')
          RETURNING id, status
        `;
        break;

      case "retry":
        // 重新启动失败的任务
        const failedTasks = await sql`
          UPDATE try_on_tasks 
          SET status = 'pending', error_message = NULL, completed_at = NULL
          WHERE id = ANY(${task_ids}) AND status = 'failed'
          RETURNING id, user_photo_url, garment_photo_url
        `;

        // 异步重新启动每个任务
        failedTasks.forEach((task) => {
          startReplicatePrediction(
            task.id,
            task.user_photo_url,
            task.garment_photo_url,
          ).catch((error) => {
            console.error(`❌ Retry failed for task ${task.id}:`, error);
          });
        });

        result = failedTasks;
        break;

      default:
        return Response.json(
          { error: "Invalid action. Use 'cancel' or 'retry'" },
          { status: 400 },
        );
    }

    return Response.json({
      success: true,
      action,
      affected_count: result.length,
      tasks: result,
    });
  } catch (error) {
    console.error("❌ Batch update error:", error);
    return Response.json(
      {
        error: "Batch update failed",
        details: error.message,
      },
      { status: 500 },
    );
  }
}
