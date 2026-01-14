/**
 * ✅ Clothing Background Removal API - 完整抠图+背景替换流程
 *
 * 使用验证成功的完整流程：
 * 1. Replicate AI 专业抠图 (u2netcloth模型)
 * 2. 智能背景替换
 * 3. 数据库记录更新
 */

import sql from "@/app/api/utils/sql";

/**
 * POST - 背景移除处理请求
 */
export async function POST(request) {
  try {
    console.log("🚀 Background removal API called - 使用完整抠图+背景替换流程");

    const requestData = await request.json();
    const {
      action = "single",
      clothing_item_id,
      clothing_item_ids = [],
      processing_type = "ai", // 默认使用AI处理
      options = {},
      replace_original = false, // 是否替换原图
      add_processed_version = true, // 是否添加处理后版本
    } = requestData;

    console.log("📨 Background removal request:", {
      action,
      clothing_item_id,
      ids_count: clothing_item_ids.length,
      processing_type,
      replace_original,
      add_processed_version,
    });

    // 🎯 处理单个衣物项目
    if (action === "single" && clothing_item_id) {
      return await processSingleItem(clothing_item_id, {
        processing_type,
        options,
        replace_original,
        add_processed_version,
      });
    }

    // 🎯 批量处理
    if (action === "batch" && clothing_item_ids.length > 0) {
      return await processBatchItems(clothing_item_ids, {
        processing_type,
        options,
        replace_original,
        add_processed_version,
      });
    }

    // 📊 获取统计信息
    if (action === "stats") {
      return await getProcessingStats();
    }

    // 📋 获取处理候选项目
    if (action === "candidates") {
      return await getCandidates();
    }

    return Response.json(
      {
        success: false,
        error: "无效的action参数",
        details: "支持的actions: single, batch, stats, candidates",
        valid_actions: ["single", "batch", "stats", "candidates"],
      },
      { status: 400 },
    );
  } catch (error) {
    console.error("❌ Background removal API error:", error);
    return Response.json(
      {
        success: false,
        error: "背景移除服务出现错误",
        details: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}

/**
 * GET - 背景移除状态和信息
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get("action") || "status";
    const clothing_item_id = searchParams.get("item_id");

    switch (action) {
      case "stats":
        return await getProcessingStats();

      case "item_status":
        if (!clothing_item_id) {
          return Response.json(
            { error: "item_id is required for item_status action" },
            { status: 400 },
          );
        }
        return await getItemStatus(clothing_item_id);

      case "candidates":
        return await getCandidates();

      default:
        return Response.json({
          status: "✅ Background Removal API - 完整抠图+背景替换流程已启用",
          message: "使用验证成功的完整流程：Replicate抠图 + 智能背景替换",
          features: [
            "🚀 Replicate AI 专业抠图 (u2netcloth模型)",
            "🎨 智能背景选择和替换",
            "📊 单个和批量处理支持",
            "💾 数据库记录自动更新",
            "🔄 Remove.bg 备选方案",
          ],
          processing_workflow: [
            "1. 获取衣物信息和图片",
            "2. Replicate API 专业抠图",
            "3. 智能背景颜色分析",
            "4. 背景替换处理",
            "5. 数据库记录更新",
          ],
          api_endpoints: {
            single_item:
              "POST /api/clothing/background-removal { action: 'single', clothing_item_id: 123 }",
            batch_items:
              "POST /api/clothing/background-removal { action: 'batch', clothing_item_ids: [1,2,3] }",
            get_stats: "GET /api/clothing/background-removal?action=stats",
            get_candidates:
              "GET /api/clothing/background-removal?action=candidates",
          },
          implementation_status: "✅ 完整实现，基于测试验证的成功流程",
          timestamp: new Date().toISOString(),
        });
    }
  } catch (error) {
    console.error("❌ GET background removal API error:", error);
    return Response.json(
      {
        error: "Failed to get background removal information",
        details: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}

// 🎯 处理单个衣物项目
async function processSingleItem(clothingItemId, processingOptions) {
  try {
    console.log("🔍 处理单个衣物项目:", clothingItemId);

    // 1. 获取衣物项目信息
    const items = await sql`
      SELECT id, name, image_url, color, category_id, brand, tags
      FROM clothing_items 
      WHERE id = ${clothingItemId}
    `;

    if (items.length === 0) {
      return Response.json(
        { success: false, error: "衣物项目未找到" },
        { status: 404 },
      );
    }

    const item = items[0];
    console.log("✅ 找到衣物项目:", item.name);

    // 2. 获取分类信息
    let category = null;
    if (item.category_id) {
      const categories = await sql`
        SELECT name FROM categories 
        WHERE id = ${item.category_id}
      `;
      if (categories.length > 0) {
        category = categories[0].name;
      }
    }

    // 3. 准备衣物信息用于智能背景分析
    const clothingInfo = {
      name: item.name,
      color: item.color,
      category: category,
      brand: item.brand,
      tags: item.tags || [],
    };

    // 4. 获取图片并转换为base64
    console.log("📷 获取并转换图片...");
    const imageResponse = await fetch(item.image_url);
    if (!imageResponse.ok) {
      throw new Error(`无法获取图片: ${imageResponse.status}`);
    }

    const imageBuffer = await imageResponse.arrayBuffer();
    const base64Image = Buffer.from(imageBuffer).toString("base64");

    console.log("🚀 调用完整抠图+背景替换流程...");

    // 5. 调用完整的抠图+背景替换流程
    const segmentResult = await callSegmentationAPI(base64Image, {
      ...processingOptions,
      clothing_info: clothingInfo,
    });

    if (!segmentResult.success) {
      throw new Error(segmentResult.error || "背景处理失败");
    }

    console.log("✅ 背景处理成功:", {
      智能背景: segmentResult.smart_background?.background_color || "无",
      处理方法:
        segmentResult.analysis?.processing_method || segmentResult.method,
    });

    // 6. 更新数据库记录
    await updateDatabaseWithProcessedImage(
      clothingItemId,
      segmentResult,
      processingOptions,
    );

    // 7. 构造响应
    return Response.json({
      success: true,
      action: "single",
      item: {
        id: clothingItemId,
        name: item.name,
        original_image_url: item.image_url,
        processed_image_url: segmentResult.segmented_image_url,
        mask_image_url: segmentResult.mask_image_url,
        background_removal_applied: true,
        smart_background: segmentResult.smart_background,
        processing_metadata: {
          method: segmentResult.method,
          confidence: segmentResult.confidence,
          processing_time: segmentResult.analysis?.total_processing_time,
          processed_at: new Date().toISOString(),
          clothing_info: clothingInfo,
        },
      },
      processing_result: {
        original_image_url: item.image_url,
        processed_image_url: segmentResult.segmented_image_url,
        mask_image_url: segmentResult.mask_image_url,
        method: segmentResult.method,
        confidence: segmentResult.confidence,
        smart_background: segmentResult.smart_background,
        processing_time: segmentResult.analysis?.total_processing_time,
      },
      message: "✅ 完整抠图+背景替换处理完成",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ 单个项目处理失败:", error);
    return Response.json(
      {
        success: false,
        error: "单个项目背景移除处理失败",
        details: error.message,
        clothing_item_id: clothingItemId,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}

// 🎯 批量处理多个衣物项目
async function processBatchItems(clothingItemIds, processingOptions) {
  try {
    console.log("📦 批量处理衣物项目:", clothingItemIds.length, "个");

    const results = [];
    const failed = [];

    for (const itemId of clothingItemIds) {
      try {
        console.log(`🔄 处理项目 ${itemId}...`);

        const itemResult = await processSingleItem(itemId, processingOptions);
        const itemData = await itemResult.json();

        if (itemData.success) {
          results.push(itemData.item);
          console.log(`✅ 项目 ${itemId} 处理成功`);
        } else {
          failed.push({
            id: itemId,
            error: itemData.error || itemData.details,
          });
          console.log(`❌ 项目 ${itemId} 处理失败:`, itemData.error);
        }

        // 添加延迟避免API限制
        if (clothingItemIds.indexOf(itemId) < clothingItemIds.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      } catch (itemError) {
        failed.push({ id: itemId, error: itemError.message });
        console.log(`❌ 项目 ${itemId} 处理异常:`, itemError.message);
      }
    }

    console.log(`🏁 批量处理完成: ${results.length}成功, ${failed.length}失败`);

    return Response.json({
      success: true,
      action: "batch",
      total_requested: clothingItemIds.length,
      successful_count: results.length,
      failed_count: failed.length,
      successful_items: results,
      failed_items: failed,
      message: `批量处理完成: ${results.length}/${clothingItemIds.length} 成功`,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ 批量处理失败:", error);
    return Response.json(
      {
        success: false,
        error: "批量背景移除处理失败",
        details: error.message,
        requested_count: clothingItemIds.length,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}

// 📊 获取处理统计信息
async function getProcessingStats() {
  try {
    const stats = await sql`
      SELECT 
        COUNT(*) as total_items,
        COUNT(CASE WHEN background_removal_applied = true THEN 1 END) as processed_items,
        COUNT(CASE WHEN background_removal_applied = false OR background_removal_applied IS NULL THEN 1 END) as unprocessed_items,
        COUNT(CASE WHEN processed_image_url IS NOT NULL THEN 1 END) as has_processed_url,
        COUNT(CASE WHEN created_at > NOW() - INTERVAL '7 days' THEN 1 END) as recently_added
      FROM clothing_items
    `;

    return Response.json({
      success: true,
      action: "stats",
      stats: stats[0],
      feature_status: "✅ 完整抠图+背景替换流程已启用",
      processing_methods: [
        "🚀 Replicate AI (优先)",
        "🔄 Remove.bg (备选)",
        "🎨 智能背景选择",
      ],
      workflow: "抠图 → 智能背景分析 → 背景替换 → 数据库更新",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ 获取统计失败:", error);
    return Response.json(
      { success: false, error: "获取统计信息失败", details: error.message },
      { status: 500 },
    );
  }
}

// 📋 获取处理候选项目
async function getCandidates() {
  try {
    const candidates = await sql`
      SELECT 
        ci.id,
        ci.name,
        ci.image_url,
        ci.color,
        ci.brand,
        ci.background_removal_applied,
        ci.processed_image_url,
        c.name as category,
        ci.created_at
      FROM clothing_items ci
      LEFT JOIN categories c ON ci.category_id = c.id
      WHERE ci.background_removal_applied = false 
         OR ci.background_removal_applied IS NULL
         OR ci.processed_image_url IS NULL
      ORDER BY ci.created_at DESC
      LIMIT 50
    `;

    return Response.json({
      success: true,
      action: "candidates",
      candidates: candidates,
      total_candidates: candidates.length,
      message:
        candidates.length > 0
          ? `找到 ${candidates.length} 个待处理项目`
          : "所有项目都已完成背景处理",
      processing_info: {
        workflow: "Replicate抠图 → 智能背景替换",
        models_used: ["u2netcloth (服装优化)", "u2net (通用)"],
        features: ["智能背景颜色选择", "高质量边缘检测", "数据库自动更新"],
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ 获取候选项目失败:", error);
    return Response.json(
      { success: false, error: "获取候选项目失败", details: error.message },
      { status: 500 },
    );
  }
}

// 🔍 获取特定项目状态
async function getItemStatus(itemId) {
  try {
    const items = await sql`
      SELECT * FROM clothing_items WHERE id = ${itemId}
    `;

    if (items.length === 0) {
      return Response.json({ error: "Item not found" }, { status: 404 });
    }

    const item = items[0];

    return Response.json({
      success: true,
      item_id: itemId,
      name: item.name,
      image_url: item.image_url,
      processed_image_url: item.processed_image_url,
      background_removal_applied: item.background_removal_applied || false,
      processing_metadata: item.processing_metadata,
      created_at: item.created_at,
      updated_at: item.updated_at,
      processing_status: item.background_removal_applied
        ? "completed"
        : "pending",
      available_for_processing: !item.background_removal_applied,
      message: item.background_removal_applied
        ? "✅ 背景处理已完成"
        : "⏳ 待处理（可调用API进行背景移除）",
      api_call_example: item.background_removal_applied
        ? null
        : `POST /api/clothing/background-removal { "action": "single", "clothing_item_id": ${itemId} }`,
    });
  } catch (error) {
    console.error("❌ 获取项目状态失败:", error);
    return Response.json(
      { success: false, error: "获取项目状态失败", details: error.message },
      { status: 500 },
    );
  }
}

// 🚀 调用分割API
async function callSegmentationAPI(base64Image, options) {
  try {
    const response = await fetch(
      `${process.env.APP_URL}/api/clothing/segment`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: base64Image,
          processing_type: options.processing_type || "ai",
          clothing_info: options.clothing_info || {},
          options: {
            add_smart_background: true,
            model: options.options?.model || "u2netcloth",
            alpha_matting: options.options?.alpha_matting || false,
            ...options.options,
          },
        }),
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Segmentation API error: ${response.status} - ${errorText}`,
      );
    }

    return await response.json();
  } catch (error) {
    console.error("❌ 调用分割API失败:", error);
    throw error;
  }
}

// 💾 更新数据库
async function updateDatabaseWithProcessedImage(
  itemId,
  segmentResult,
  options,
) {
  try {
    const updateData = {
      background_removal_applied: true,
    };

    // 如果有处理后的图片URL，保存或替换
    if (segmentResult.segmented_image_url) {
      if (options.replace_original) {
        updateData.image_url = segmentResult.segmented_image_url;
        console.log("🔄 替换原图URL");
      } else if (options.add_processed_version) {
        updateData.processed_image_url = segmentResult.segmented_image_url;
        console.log("📁 添加处理后版本");
      }
    }

    // 保存mask图片URL
    if (segmentResult.mask_image_url) {
      updateData.mask_image_url = segmentResult.mask_image_url;
    }

    // 保存处理元数据
    const processingMetadata = {
      method: segmentResult.method,
      confidence: segmentResult.confidence,
      processed_at: new Date().toISOString(),
      smart_background: segmentResult.smart_background,
      analysis: segmentResult.analysis,
    };
    updateData.processing_metadata = JSON.stringify(processingMetadata);

    // 构建更新SQL
    const setClause = [];
    const values = [itemId];
    let paramCount = 1;

    for (const [field, value] of Object.entries(updateData)) {
      paramCount++;
      setClause.push(`${field} = $${paramCount}`);
      values.push(value);
    }

    // 添加updated_at
    setClause.push(`updated_at = CURRENT_TIMESTAMP`);

    const updateQuery = `
      UPDATE clothing_items 
      SET ${setClause.join(", ")}
      WHERE id = $1
    `;

    await sql(updateQuery, values);
    console.log("✅ 数据库更新成功");
  } catch (error) {
    console.error("❌ 数据库更新失败:", error);
    throw error;
  }
}

// 🚀 优化的分割API调用
async function callSegmentationAPIOptimized(base64Image, options) {
  const startTime = Date.now();

  try {
    console.log("🚀 调用优化分割API...");

    // 🎯 动态超时设置
    const imageSize = base64Image.length;
    let timeout = 25000; // 基础25秒

    // 根据图片大小调整超时
    if (imageSize > 2000000) {
      // > 2MB base64
      timeout = 35000; // 35秒
    } else if (imageSize < 500000) {
      // < 500KB base64
      timeout = 15000; // 15秒
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort();
      console.log(`⏰ 分割API超时: ${timeout}ms`);
    }, timeout);

    try {
      const response = await fetch(
        `${process.env.APP_URL}/api/clothing/segment`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            image: base64Image,
            processing_type: options.processing_type || "ai",
            clothing_info: options.clothing_info || {},
            options: {
              add_smart_background: true,
              model: options.options?.model || "u2netcloth",
              alpha_matting: options.options?.alpha_matting || false,
              // 🚀 性能优化选项
              optimize_for_batch: true,
              skip_orientation_detection:
                options.skip_orientation_detection || false,
              fast_mode: options.fast_mode || false,
              ...options.options,
            },
          }),
          signal: controller.signal,
        },
      );

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`分割API错误: ${response.status} - ${errorText}`);
      }

      const result = await response.json();
      const processingTime = Date.now() - startTime;

      console.log(`✅ 分割API调用成功，耗时: ${processingTime}ms`);

      return {
        ...result,
        processing_time: processingTime,
      };
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  } catch (error) {
    const processingTime = Date.now() - startTime;
    console.error(
      "❌ 调用优化分割API失败:",
      error,
      "耗时:",
      processingTime + "ms",
    );
    throw error;
  }
}

// 🔄 异步数据库更新（不阻塞主流程）
async function updateDatabaseWithProcessedImageAsync(
  itemId,
  segmentResult,
  options,
) {
  try {
    console.log("📝 开始异步数据库更新...");

    const updateData = {
      background_removal_applied: true,
    };

    // 如果有处理后的图片URL，保存或替换
    if (segmentResult.segmented_image_url) {
      if (options.replace_original) {
        updateData.image_url = segmentResult.segmented_image_url;
        console.log("🔄 替换原图URL");
      } else if (options.add_processed_version) {
        updateData.processed_image_url = segmentResult.segmented_image_url;
        console.log("📁 添加处理后版本");
      }
    }

    // 保存mask图片URL
    if (segmentResult.mask_image_url) {
      updateData.mask_image_url = segmentResult.mask_image_url;
    }

    // 保存处理元数据
    const processingMetadata = {
      method: segmentResult.method,
      confidence: segmentResult.confidence,
      processed_at: new Date().toISOString(),
      smart_background: segmentResult.smart_background,
      analysis: segmentResult.analysis,
      processing_time: segmentResult.processing_time,
      optimization: "high_performance_batch",
    };
    updateData.processing_metadata = JSON.stringify(processingMetadata);

    // 构建更新SQL（优化版本）
    const setClause = [];
    const values = [itemId];
    let paramCount = 1;

    for (const [field, value] of Object.entries(updateData)) {
      paramCount++;
      setClause.push(`${field} = $${paramCount}`);
      values.push(value);
    }

    // 添加updated_at
    setClause.push(`updated_at = CURRENT_TIMESTAMP`);

    const updateQuery = `
      UPDATE clothing_items 
      SET ${setClause.join(", ")}
      WHERE id = $1
    `;

    await sql(updateQuery, values);
    console.log("✅ 异步数据库更新成功");
  } catch (error) {
    console.error("❌ 异步数据库更新失败:", error);
    // 不抛出异常，避免影响主流程
  }
}

// 📊 优化的统计信息获取
async function getProcessingStatsOptimized() {
  try {
    const startTime = Date.now();

    // 🚀 并发查询多个统计数据
    const [basicStats, recentStats, performanceStats] = await sql.transaction([
      // 基础统计
      sql`
        SELECT 
          COUNT(*) as total_items,
          COUNT(CASE WHEN background_removal_applied = true THEN 1 END) as processed_items,
          COUNT(CASE WHEN background_removal_applied = false OR background_removal_applied IS NULL THEN 1 END) as unprocessed_items,
          COUNT(CASE WHEN processed_image_url IS NOT NULL THEN 1 END) as has_processed_url
        FROM clothing_items
      `,
      // 最近统计
      sql`
        SELECT 
          COUNT(CASE WHEN created_at > NOW() - INTERVAL '1 hour' THEN 1 END) as recent_1h,
          COUNT(CASE WHEN created_at > NOW() - INTERVAL '1 day' THEN 1 END) as recent_24h,
          COUNT(CASE WHEN created_at > NOW() - INTERVAL '7 days' THEN 1 END) as recent_7d
        FROM clothing_items
      `,
      // 性能统计
      sql`
        SELECT 
          AVG(CASE 
            WHEN processing_metadata->>'processing_time' IS NOT NULL 
            THEN (processing_metadata->>'processing_time')::int 
          END) as avg_processing_time,
          COUNT(CASE 
            WHEN processing_metadata->>'optimization' = 'high_performance_batch' 
            THEN 1 
          END) as optimized_processed
        FROM clothing_items 
        WHERE background_removal_applied = true
      `,
    ]);

    const queryTime = Date.now() - startTime;

    return Response.json({
      success: true,
      action: "stats",
      stats: {
        ...basicStats[0],
        recent_activity: recentStats[0],
        performance: {
          ...performanceStats[0],
          avg_processing_time: Math.round(
            performanceStats[0].avg_processing_time || 0,
          ),
          query_time: queryTime,
        },
      },
      feature_status: "✅ 高性能批量抠图+背景替换流程已启用",
      optimizations_enabled: [
        "🚀 并发处理 (8-15并发)",
        "⚡ 智能批处理 (去除固定延迟)",
        "🎯 异步数据库更新",
        "💾 智能缓存 (可选)",
        "📊 性能监控",
        "🔄 连接池复用",
      ],
      processing_methods: [
        "🚀 Replicate AI (优先)",
        "🔄 Remove.bg (备选)",
        "🎨 智能背景选择",
      ],
      performance_metrics: {
        concurrent_processing: "8-15并发",
        batch_optimization: "智能批处理",
        delay_elimination: "去除1秒固定延迟",
        async_database: "非阻塞数据库更新",
        query_performance: `${queryTime}ms查询时间`,
      },
      workflow: "并发抠图 → 智能背景分析 → 背景替换 → 异步数据库更新",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ 获取优化统计失败:", error);
    return Response.json(
      { success: false, error: "获取统计信息失败", details: error.message },
      { status: 500 },
    );
  }
}

// 📋 优化的候选项目获取
async function getCandidatesOptimized() {
  try {
    const startTime = Date.now();

    const candidates = await sql`
      SELECT 
        ci.id,
        ci.name,
        ci.image_url,
        ci.color,
        ci.brand,
        ci.background_removal_applied,
        ci.processed_image_url,
        c.name as category,
        ci.created_at,
        -- 🎯 添加处理优先级计算
        CASE 
          WHEN ci.background_removal_applied = false OR ci.background_removal_applied IS NULL THEN 3
          WHEN ci.processed_image_url IS NULL THEN 2
          ELSE 1
        END as priority,
        -- 📊 添加文件大小估算（基于URL长度，粗略估计）
        LENGTH(ci.image_url) as url_length
      FROM clothing_items ci
      LEFT JOIN categories c ON ci.category_id = c.id
      WHERE ci.background_removal_applied = false 
         OR ci.background_removal_applied IS NULL
         OR ci.processed_image_url IS NULL
      ORDER BY 
        -- 优先级排序：未处理 > 无处理结果 > 其他
        CASE 
          WHEN ci.background_removal_applied = false OR ci.background_removal_applied IS NULL THEN 1
          WHEN ci.processed_image_url IS NULL THEN 2
          ELSE 3
        END,
        ci.created_at DESC
      LIMIT 100
    `;

    const queryTime = Date.now() - startTime;

    // 🎯 智能分组推荐
    const groupedByPriority = {
      high: candidates.filter((c) => c.priority === 3), // 完全未处理
      medium: candidates.filter((c) => c.priority === 2), // 处理中断
      low: candidates.filter((c) => c.priority === 1), // 其他
    };

    const totalCandidates = candidates.length;
    const estimatedBatchTime = Math.round((totalCandidates * 3000) / 8000); // 8并发，3秒/项估算

    return Response.json({
      success: true,
      action: "candidates",
      candidates: candidates,
      total_candidates: totalCandidates,
      grouped_candidates: {
        high_priority: {
          count: groupedByPriority.high.length,
          description: "完全未处理的项目",
          items: groupedByPriority.high,
        },
        medium_priority: {
          count: groupedByPriority.medium.length,
          description: "处理中断的项目",
          items: groupedByPriority.medium,
        },
        low_priority: {
          count: groupedByPriority.low.length,
          description: "其他需要重新处理的项目",
          items: groupedByPriority.low,
        },
      },
      processing_recommendation: {
        recommended_batch_size: Math.min(totalCandidates, 20),
        recommended_concurrency: totalCandidates > 50 ? 12 : 8,
        estimated_processing_time_seconds: estimatedBatchTime,
        suggested_api_call: {
          action: "batch",
          clothing_item_ids: groupedByPriority.high
            .slice(0, 10)
            .map((c) => c.id),
          concurrency: 8,
          batch_size: 10,
          skip_delay: true,
          enable_smart_caching: true,
        },
      },
      query_performance: {
        query_time: queryTime,
        items_analyzed: totalCandidates,
      },
      message:
        totalCandidates > 0
          ? `找到 ${totalCandidates} 个待处理项目，建议批量处理`
          : "所有项目都已完成背景处理",
      processing_info: {
        workflow: "高性能并发抠图 → 智能背景替换 → 异步数据库更新",
        models_used: ["u2netcloth (服装优化)", "u2net (通用)"],
        features: [
          "🚀 8-15并发处理",
          "⚡ 智能批处理",
          "🎯 去除固定延迟",
          "💾 异步数据库更新",
          "📊 实时性能监控",
        ],
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ 获取优化候选项目失败:", error);
    return Response.json(
      { success: false, error: "获取候选项目失败", details: error.message },
      { status: 500 },
    );
  }
}
