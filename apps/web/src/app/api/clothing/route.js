import { supabaseAdmin } from "@/utils/supabase";
import queryCache from "@/app/api/utils/queryCache";

// 🧹 Helper function: 清理文本字段的首尾空格
function trimTextFields(data) {
  const trimmed = {};
  for (const [key, value] of Object.entries(data)) {
    // 如果是字符串，trim；否则保持原值
    trimmed[key] = typeof value === "string" ? value.trim() : value;
  }
  return trimmed;
}

export async function GET(request) {
  try {
    console.log("🔍 Clothing API GET request received");

    const { searchParams } = new URL(request.url);

    // 🔥 修复1：搜索模式下返回更多结果
    const search = searchParams.get("search");
    const isSearchMode = search && search.trim();

    // 🔥 搜索模式：返回最多100件匹配结果
    // 🔥 普通模式：默认8件分页
    const defaultLimit = isSearchMode ? 100 : 8;
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || defaultLimit;
    const offset = (page - 1) * limit;

    // 🔥 轻量级查询选项 - 默认强制启用
    const lightweight = searchParams.get("lightweight") !== "false";

    // 现有过滤参数
    const category = searchParams.get("category");
    const season = searchParams.get("season");
    const color = searchParams.get("color");

    console.log("🔍 Query parameters:", {
      category,
      season,
      color,
      search,
      page,
      limit,
      lightweight,
      isSearchMode,
    });

    // 🚀 优化缓存键生成 - 避免JSON.stringify性能问题
    const cacheKey = `clothing_${page}_${limit}_${lightweight}_${category || "all"}_${season || "all"}_${color || "all"}_${search || "none"}`;

    // 🚀 尝试从缓存获取
    const cached = queryCache.get(cacheKey, []);
    if (cached) {
      console.log("✅ Returning cached data");
      return Response.json(cached);
    }

    // 🔧 使用 Supabase client 构建查询
    console.log("🔍 Building Supabase queries...");
    const queryStartTime = Date.now();

    // 构建基础查询
    let itemsQuery = supabaseAdmin
      .from("clothing_items")
      .select(
        lightweight
          ? "id, name, category_id, image_url, color, brand, season, created_at, item_number, categories(name, icon)"
          : "*, categories(name, icon), favorites(category_type, group_name, rating)"
      );

    // 应用过滤条件
    if (category) {
      itemsQuery = itemsQuery.eq("category_id", category);
    }

    if (season) {
      itemsQuery = itemsQuery.eq("season", season);
    }

    if (color) {
      itemsQuery = itemsQuery.ilike("color", `%${color}%`);
    }

    // 处理搜索条件
    if (search && search.trim()) {
      const searchTerms = search.trim().split(/\s+/);
      // Supabase 的 or() 方法格式：column1.ilike.value1,column2.ilike.value2
      // 对于多个搜索词，每个词需要匹配 name, brand, color 中的任意一个
      const orConditions = [];
      searchTerms.forEach((term) => {
        orConditions.push(`name.ilike.%${term}%`);
        orConditions.push(`brand.ilike.%${term}%`);
        orConditions.push(`color.ilike.%${term}%`);
      });
      // 使用 or() 方法，多个条件用逗号分隔
      itemsQuery = itemsQuery.or(orConditions.join(","));
    }

    // 应用分页
    itemsQuery = itemsQuery.order("created_at", { ascending: false }).range(offset, offset + limit - 1);

    // COUNT 查询（使用相同的过滤条件）
    let countQuery = supabaseAdmin
      .from("clothing_items")
      .select("*", { count: "exact", head: true });

    if (category) {
      countQuery = countQuery.eq("category_id", category);
    }

    if (season) {
      countQuery = countQuery.eq("season", season);
    }

    if (color) {
      countQuery = countQuery.ilike("color", `%${color}%`);
    }

    if (search && search.trim()) {
      const searchTerms = search.trim().split(/\s+/);
      const orConditions = [];
      searchTerms.forEach((term) => {
        orConditions.push(`name.ilike.%${term}%`);
        orConditions.push(`brand.ilike.%${term}%`);
        orConditions.push(`color.ilike.%${term}%`);
      });
      countQuery = countQuery.or(orConditions.join(","));
    }

    // 🚀 并行执行count和items查询
    let countResult, itemsResult;

    try {
      const queryPromise = Promise.all([countQuery, itemsQuery]);

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(
          () => reject(new Error("Query timeout after 10 seconds")),
          10000,
        ),
      );

      [countResult, itemsResult] = await Promise.race([queryPromise, timeoutPromise]);

      const queryTime = Date.now() - queryStartTime;
      console.log(`✅ Queries completed in ${queryTime}ms`);

      if (countResult.error) {
        throw countResult.error;
      }
      if (itemsResult.error) {
        throw itemsResult.error;
      }
    } catch (error) {
      const queryTime = Date.now() - queryStartTime;
      console.error(`❌ Query failed after ${queryTime}ms:`, error);
      throw error;
    }

    const totalCount = countResult.count || 0;
    const items = itemsResult.data || [];

    console.log("✅ Query successful, found", items.length, "items");

    // 格式化返回数据
    const formattedItems = items.map((item) => {
      // 处理 Supabase 返回的嵌套结构
      const category = Array.isArray(item.categories) ? item.categories[0] : item.categories;
      const favorite = Array.isArray(item.favorites) ? item.favorites[0] : item.favorites;

      const baseItem = {
        ...item,
        tags: item.tags || [],
        category_name: category?.name || null,
        category_icon: category?.icon || null,
      };

      // 清理嵌套对象（Supabase 返回的格式）
      delete baseItem.categories;
      if (baseItem.favorites) {
        delete baseItem.favorites;
      }

      if (!lightweight) {
        baseItem.favorite_info = {
          type: favorite?.category_type || null,
          group_name: favorite?.group_name || null,
          rating: favorite?.rating || 0,
        };

        // 🔧 优化：只返回必要的背景移除信息，排除大型元数据
        let processedMetadata = null;
        if (item.processing_metadata) {
          try {
            const fullMetadata =
              typeof item.processing_metadata === "string"
                ? JSON.parse(item.processing_metadata)
                : item.processing_metadata;

            // 只保留关键信息，排除大型分析数据
            processedMetadata = {
              method: fullMetadata.method,
              confidence: fullMetadata.confidence,
              processing_time: fullMetadata.processing_time,
            };
          } catch (e) {
            console.warn("Failed to parse processing metadata:", e);
          }
        }

        baseItem.background_removal = {
          applied: !!item.background_removal_applied,
          processed_image_url: item.processed_image_url,
          mask_image_url: item.mask_image_url,
          processing_metadata: processedMetadata,
          has_processed_version: !!item.processed_image_url,
        };
      }

      // 🔧 在轻量级模式下，完全移除处理元数据
      if (lightweight) {
        delete baseItem.processed_image_url;
        delete baseItem.mask_image_url;
        delete baseItem.background_removal_applied;
        delete baseItem.processing_metadata;
      }

      return baseItem;
    });

    const response = {
      items: formattedItems,
      total: parseInt(totalCount),
      pagination: {
        current_page: page,
        per_page: limit,
        total_pages: Math.ceil(totalCount / limit),
        has_next_page: page < Math.ceil(totalCount / limit),
        has_prev_page: page > 1,
      },
      search_query: search,
      filters: { category, season, color },
      lightweight: lightweight,
      timestamp: new Date().toISOString(),
    };

    // 🚀 缓存响应（仅缓存成功的查询）
    queryCache.set(cacheKey, [], response);

    return Response.json(response);
  } catch (error) {
    console.error("❌ Error fetching clothing items:", error);
    console.error("❌ Error details:", {
      message: error.message,
      stack: error.stack,
      name: error.name,
    });

    // 🔧 增强错误处理，包括超时错误
    if (error.message.includes("timeout")) {
      return Response.json(
        {
          error: "Query timeout - database query took too long",
          suggestion:
            "Try using more specific filters or reduce the limit parameter",
          timestamp: new Date().toISOString(),
        },
        { status: 504 },
      );
    }

    if (
      error.message.includes("too large") ||
      error.message.includes("memory")
    ) {
      return Response.json(
        {
          error: "Response too large - please use pagination",
          suggestion: "Add ?limit=20&lightweight=true to your request",
        },
        { status: 507 },
      );
    }

    return Response.json(
      {
        error: "Failed to fetch clothing items",
        details: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    console.log("👕 Clothing POST API called");

    const requestData = await request.json();
    console.log("📨 Received data:", JSON.stringify(requestData, null, 2));

    const cleanedData = trimTextFields(requestData);

    const {
      name,
      category_id,
      image_url,
      color,
      brand,
      season,
      size_info,
      storage_location,
      tags,
      // 🚀 更新：Replicate背景移除选项
      auto_remove_background = false,
      processing_type = "replicate", // 默认使用Replicate
      keep_original = true, // 是否保留原图
      // 🚀 新增：Replicate特定选项
      replicate_model = "u2netcloth", // 针对衣物优化的模型
      alpha_matting = false,
      alpha_matting_foreground_threshold = 240,
      alpha_matting_background_threshold = 10,
      alpha_matting_erode_size = 10,
      add_smart_background = false, // 是否添加智能背景
      item_number: providedItemNumber, // 🔢 新增：接收预分配的编号
    } = cleanedData;

    console.log("🔍 Extracted fields:");
    console.log("  name:", name);
    console.log(
      "  category_id:",
      category_id,
      "(type:",
      typeof category_id,
      ")",
    );
    console.log("  image_url:", image_url ? "PROVIDED" : "MISSING");
    console.log("  color:", color);
    console.log("  brand:", brand);
    console.log("  season:", season);
    console.log("  size_info:", size_info);
    console.log("  storage_location:", storage_location);
    console.log("  tags:", tags);
    console.log("  🚀 auto_remove_background:", auto_remove_background);
    console.log("  🚀 processing_type:", processing_type);
    console.log("  🚀 replicate_model:", replicate_model);
    console.log("  🚀 keep_original:", keep_original);
    console.log("  🚀 add_smart_background:", add_smart_background);

    if (!image_url || !category_id) {
      console.log("❌ Validation failed: missing required fields");
      return Response.json(
        { error: "Image URL and category are required" },
        { status: 400 },
      );
    }

    // 🔢 生成衣物编号 - 修复：移除错误的事务语法，使用简单查询
    console.log("🔢 Generating item number...");

    let itemNumber;
    if (providedItemNumber) {
      // 如果前端已经预分配了编号，直接使用
      itemNumber = providedItemNumber;
      console.log(`✅ Using pre-assigned item number: ${itemNumber}`);
    } else {
      // 否则在数据库中生成（简化版：直接查询最大编号并递增）
      console.log("🔍 Querying max item number for category...");

      const [categoryInfo] = await sql`
        SELECT c.name, 
               COALESCE(MAX(CAST(SUBSTRING(ci.item_number FROM '\\d+$') AS INTEGER)), 0) as max_number
        FROM categories c
        LEFT JOIN clothing_items ci ON ci.category_id = c.id
        WHERE c.id = ${category_id}
        GROUP BY c.name
      `;

      if (!categoryInfo) {
        console.error("❌ Category not found:", category_id);
        return Response.json({ error: "Category not found" }, { status: 400 });
      }

      const categoryPrefix =
        {
          上装: "T",
          下装: "B",
          连衣裙: "D",
          外套: "C",
          鞋子: "S",
          配饰: "A",
        }[categoryInfo.name] || "O";

      const nextNumber = categoryInfo.max_number + 1;
      itemNumber = `${categoryPrefix}${String(nextNumber).padStart(3, "0")}`;

      console.log(
        `✅ Generated item number: ${itemNumber} (category: ${categoryInfo.name}, next: ${nextNumber})`,
      );
    }

    // 🚀 如果启用自动背景移除，先处理图像
    let finalImageUrl = image_url;
    let processedImageUrl = null;
    let backgroundRemovalResult = null;
    let backgroundRemovalError = null; // 🎯 新增：记录背景移除错误

    if (auto_remove_background) {
      console.log(
        "🚀 Auto background removal enabled with Replicate, processing image...",
      );

      try {
        // 🚀 使用新的Replicate背景移除处理器
        const { removeBackgroundWithAI, removeBackgroundCoreML } = await import(
          "./segment/processors/backgroundRemoval.js"
        );

        const { convertImageToBase64, validateImageSize } = await import(
          "./segment/utils/imageValidation.js"
        );

        console.log("🔍 Converting image to base64 and validating...");

        // Convert image to base64 and validate
        const { base64Image, imageSize } =
          await convertImageToBase64(image_url);

        // Validate image size
        const sizeValidation = validateImageSize(imageSize);
        if (!sizeValidation.valid) {
          console.warn("⚠️ Image validation failed:", sizeValidation.error);
          // 🎯 降级：继续使用原图，不抛出错误
          backgroundRemovalError = {
            stage: "validation",
            error: sizeValidation.error,
            suggestion: sizeValidation.suggestion,
          };
          console.log("✅ 降级：使用原图继续保存");
        } else {
          console.log(
            "✅ Image validation passed, processing with",
            processing_type,
          );

          let segmentationResult;

          // 🚀 更新处理逻辑以支持Replicate选项
          const processingOptions = {
            // Replicate特定选项
            model: replicate_model,
            alpha_matting: alpha_matting,
            alpha_matting_foreground_threshold:
              alpha_matting_foreground_threshold,
            alpha_matting_background_threshold:
              alpha_matting_background_threshold,
            alpha_matting_erode_size: alpha_matting_erode_size,
            add_smart_background: add_smart_background,
            // 衣物信息用于智能背景
            clothing_info: {
              name: name,
              category: category_id,
              color: color,
              brand: brand,
              season: season,
            },
          };

          // Route to appropriate processor based on processing_type
          switch (processing_type) {
            case "coreml":
              console.log("📱 Processing with Core ML background removal...");
              segmentationResult = await removeBackgroundCoreML(
                base64Image,
                imageSize,
                processingOptions,
              );
              break;

            case "replicate":
            default:
              console.log("🚀 Processing with Replicate background removal...");
              segmentationResult = await removeBackgroundWithAI(
                base64Image,
                imageSize,
                processingOptions,
              );
              break;
          }

          if (segmentationResult && segmentationResult.segmented_image) {
            processedImageUrl = segmentationResult.segmented_image;
            backgroundRemovalResult = {
              method: segmentationResult.method,
              confidence: segmentationResult.confidence,
              processing_time:
                segmentationResult.analysis?.total_processing_time,
              mask_image_url: segmentationResult.mask_image,
              // 🚀 新增：Replicate特定信息
              replicate_info: segmentationResult.analysis?.background_removal,
              smart_background_info:
                segmentationResult.analysis?.smart_background,
              original_replicate_url: segmentationResult.original_url,
              analysis: segmentationResult.analysis,
            };

            // 根据用户选择决定使用哪个图片作为主图
            if (!keep_original) {
              finalImageUrl = processedImageUrl;
            }

            console.log("✅ Replicate background removal successful", {
              original: image_url,
              processed: processedImageUrl,
              using_as_main: finalImageUrl,
              method: segmentationResult.method,
              model: replicate_model,
            });
          } else {
            console.warn("⚠️ Background removal failed - no result returned");
            // 🎯 降级：记录错误但继续
            backgroundRemovalError = {
              stage: "processing",
              error: "No result returned from background removal",
              fallback: "Using original image",
            };
          }
        }
      } catch (backgroundError) {
        console.error("❌ Background removal error:", backgroundError);

        // 🎯 增强：详细错误分类和降级策略
        let errorStage = "unknown";
        let errorMessage = backgroundError.message;
        let userFriendlyMessage = "背景移除失败，已使用原图保存";
        let shouldRetry = false;

        // 分类错误类型
        if (
          errorMessage.includes("timeout") ||
          errorMessage.includes("timed out")
        ) {
          errorStage = "timeout";
          userFriendlyMessage =
            "背景移除超时（可能是服务器繁忙），已使用原图保存";
          shouldRetry = true;
        } else if (
          errorMessage.includes("402") ||
          errorMessage.includes("insufficient credits")
        ) {
          errorStage = "credits";
          userFriendlyMessage = "Replicate积分不足，已使用原图保存";
          shouldRetry = false;
        } else if (
          errorMessage.includes("fetch") ||
          errorMessage.includes("network")
        ) {
          errorStage = "network";
          userFriendlyMessage = "网络连接失败，已使用原图保存";
          shouldRetry = true;
        } else if (
          errorMessage.includes("too large") ||
          errorMessage.includes("size")
        ) {
          errorStage = "size";
          userFriendlyMessage = "图片太大，建议压缩后重试";
          shouldRetry = false;
        } else if (errorMessage.includes("validation")) {
          errorStage = "validation";
          userFriendlyMessage = "图片格式验证失败，已使用原图保存";
          shouldRetry = false;
        }

        // 记录详细错误信息
        backgroundRemovalError = {
          stage: errorStage,
          error: errorMessage,
          user_message: userFriendlyMessage,
          should_retry: shouldRetry,
          timestamp: new Date().toISOString(),
          processing_type: processing_type,
          model: replicate_model,
        };

        console.log("🔄 降级策略：继续使用原图保存", {
          error_stage: errorStage,
          user_message: userFriendlyMessage,
          should_retry: shouldRetry,
        });

        // 🎯 关键：不抛出错误，继续执行
      }
    }

    console.log("✅ Validation passed, inserting into database...");

    const [item] = await sql`
      INSERT INTO clothing_items (
        name, 
        category_id, 
        image_url, 
        color, 
        brand, 
        season, 
        size_info,
        storage_location,
        tags, 
        processed_image_url,
        mask_image_url,
        background_removal_applied,
        processing_metadata,
        added_date,
        item_number
      )
      VALUES (
        ${name}, 
        ${category_id}, 
        ${finalImageUrl}, 
        ${color}, 
        ${brand}, 
        ${season}, 
        ${size_info},
        ${storage_location},
        ${tags}, 
        ${processedImageUrl},
        ${backgroundRemovalResult?.mask_image_url || null},
        ${auto_remove_background && !!processedImageUrl},
        ${backgroundRemovalResult ? JSON.stringify(backgroundRemovalResult) : null},
        NOW(),
        ${itemNumber}
      )
      RETURNING *
    `;

    console.log("💾 Item saved to database:", JSON.stringify(item, null, 2));

    // 🚀 清除相关缓存
    queryCache.invalidate("clothing_items");
    queryCache.invalidate("stats"); // 🆕 也清除统计缓存
    console.log("🗑️ Invalidated clothing items cache after POST");

    // 🚀 构造增强的响应，包含Replicate背景移除信息和错误详情
    const response = {
      item: {
        ...item,
        // 🚀 添加Replicate背景移除相关信息
        background_removal_applied:
          auto_remove_background && !!processedImageUrl,
        original_image_url:
          keep_original && processedImageUrl ? image_url : null,
        processed_image_url: processedImageUrl,
        processing_metadata: backgroundRemovalResult,
      },
      background_removal: auto_remove_background
        ? {
            enabled: true,
            success: !!processedImageUrl,
            processing_type: processing_type,
            replicate_model: replicate_model,
            options: {
              alpha_matting: alpha_matting,
              add_smart_background: add_smart_background,
              keep_original: keep_original,
            },
            result: backgroundRemovalResult,
            // 🎯 新增：错误信息（如果有）
            error: backgroundRemovalError,
            // 🎯 新增：降级信息
            fallback_used: !!backgroundRemovalError,
            fallback_reason: backgroundRemovalError?.user_message,
          }
        : null,
    };

    return Response.json(response);
  } catch (error) {
    console.error("❌ Error creating clothing item:", error);
    console.error("❌ Error details:", {
      message: error.message,
      stack: error.stack,
      name: error.name,
    });
    return Response.json(
      { error: "Failed to create clothing item" },
      { status: 500 },
    );
  }
}
