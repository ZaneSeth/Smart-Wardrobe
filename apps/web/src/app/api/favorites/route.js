import sql from "@/app/api/utils/sql";
import queryCache from "@/app/api/utils/queryCache";

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const categoryType = url.searchParams.get("category_type");
    const season = url.searchParams.get("season");

    console.log("GET /api/favorites - Fetching favorites with filters:", {
      categoryType,
      season,
    });

    // 🚀 检查缓存
    const cacheKey = `favorites_${JSON.stringify({ categoryType, season })}`;
    const cached = queryCache.get(cacheKey, []);
    if (cached) {
      console.log("✅ Returning cached favorites data");
      return Response.json(cached);
    }

    let query = sql`
      SELECT f.*, 
             ci.id as clothing_item_id,
             ci.name,
             ci.image_url,
             ci.color,
             ci.brand,
             ci.season as item_season,
             ci.tags,
             ci.size_info,
             ci.storage_location,
             ci.created_at as item_created_at,
             ci.item_number,
             c.name as category_name,
             c.icon as category_icon
      FROM favorites f
      JOIN clothing_items ci ON f.clothing_item_id = ci.id
      JOIN categories c ON ci.category_id = c.id
    `;

    // 添加筛选条件
    const conditions = [];
    const values = [];

    if (categoryType) {
      conditions.push(`f.category_type = $${conditions.length + 1}`);
      values.push(categoryType);
    }

    if (season) {
      conditions.push(`f.season = $${conditions.length + 1}`);
      values.push(season);
    }

    if (conditions.length > 0) {
      query = sql(
        `
        SELECT f.*, 
               ci.id as clothing_item_id,
               ci.name,
               ci.image_url,
               ci.color,
               ci.brand,
               ci.season as item_season,
               ci.tags,
               ci.size_info,
               ci.storage_location,
               ci.created_at as item_created_at,
               ci.item_number,
               c.name as category_name,
               c.icon as category_icon
        FROM favorites f
        JOIN clothing_items ci ON f.clothing_item_id = ci.id
        JOIN categories c ON ci.category_id = c.id
        WHERE ${conditions.join(" AND ")}
        ORDER BY 
          CASE 
            WHEN f.group_name IS NOT NULL 
            THEN CAST(REGEXP_REPLACE(f.group_name, '[A-Z]', '', 'g') AS INTEGER)
            ELSE 999999 
          END ASC,
          f.group_name ASC,
          f.is_group_cover DESC, 
          f.created_at ASC
      `,
        values,
      );
    } else {
      query = sql`
        SELECT f.*, 
               ci.id as clothing_item_id,
               ci.name,
               ci.image_url,
               ci.color,
               ci.brand,
               ci.season as item_season,
               ci.tags,
               ci.size_info,
               ci.storage_location,
               ci.created_at as item_created_at,
               ci.item_number,
               c.name as category_name,
               c.icon as category_icon
        FROM favorites f
        JOIN clothing_items ci ON f.clothing_item_id = ci.id
        JOIN categories c ON ci.category_id = c.id
        ORDER BY 
          CASE 
            WHEN f.group_name IS NOT NULL 
            THEN CAST(REGEXP_REPLACE(f.group_name, '[A-Z]', '', 'g') AS INTEGER)
            ELSE 999999 
          END ASC,
          f.group_name ASC,
          f.is_group_cover DESC, 
          f.created_at ASC
      `;
    }

    const favorites = await query;

    console.log(`Successfully fetched ${favorites.length} favorites`);

    const response = { favorites };

    // 🚀 缓存响应
    queryCache.set(cacheKey, [], response);

    return Response.json(response);
  } catch (error) {
    console.error("Error fetching favorites:", error);
    console.error("Error details:", {
      name: error.name,
      message: error.message,
      stack: error.stack,
    });
    return Response.json(
      { error: "Failed to fetch favorites" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      clothing_item_id,
      category_type = "daily",
      season = "spring_summer",
      clothing_items,
      is_group = false,
    } = body;

    console.log("POST /api/favorites - Request body:", body);

    // 处理组合收藏
    if (is_group && clothing_items && clothing_items.length >= 2) {
      try {
        const response = await createFavoriteGroup(
          clothing_items,
          category_type,
          season,
        );

        // 🚀 清除相关缓存
        queryCache.invalidate("favorites");
        queryCache.invalidate("clothing_items");
        queryCache.invalidate("stats"); // 🆕 清除统计缓存
        console.log(
          "🗑️ Invalidated favorites and clothing caches after group POST",
        );

        return response;
      } catch (groupError) {
        console.error("Error in createFavoriteGroup:", groupError);
        return Response.json(
          { error: `创建收藏组合失败: ${groupError.message}` },
          { status: 500 },
        );
      }
    }

    // 处理单件收藏 - 🔥 新增编号生成逻辑
    if (!clothing_item_id) {
      return Response.json(
        { error: "Clothing item ID is required" },
        { status: 400 },
      );
    }

    console.log("POST /api/favorites - Adding individual favorite:", {
      clothing_item_id,
      category_type,
      season,
    });

    // ✅ 验证衣物是否存在
    const [clothingItem] = await sql`
      SELECT id FROM clothing_items WHERE id = ${clothing_item_id}
    `;

    if (!clothingItem) {
      console.error(`Clothing item ${clothing_item_id} not found in database`);
      return Response.json(
        { error: "该衣物不存在或已被删除" },
        { status: 404 },
      );
    }

    // 🔥 生成单品收藏编号（使用与组合相同的编号系统）
    const categoryMap = {
      work: { name: "工作", prefix: "W" },
      daily: { name: "日常", prefix: "D" },
      party: { name: "聚会", prefix: "P" },
      formal: { name: "正式", prefix: "F" },
      outdoor: { name: "户外", prefix: "O" },
      outfit: { name: "套装", prefix: "S" },
    };

    const category = categoryMap[category_type];
    if (!category) {
      return Response.json(
        { error: `无效的类别类型: ${category_type}` },
        { status: 400 },
      );
    }

    // 查询现有编号
    const existingGroupNames = await sql`
      SELECT DISTINCT group_name, created_at FROM favorites 
      WHERE category_type = ${category_type} 
        AND season = ${season} 
        AND group_name IS NOT NULL
        AND group_name LIKE ${category.prefix + "%"}
      ORDER BY created_at ASC
    `;

    // 提取所有现有编号并排序
    const existingNumbers = [];
    existingGroupNames.forEach((row) => {
      const match = row.group_name?.match(
        new RegExp(`^${category.prefix}(\\d+)$`),
      );
      if (match) {
        const number = parseInt(match[1]);
        existingNumbers.push(number);
      }
    });

    existingNumbers.sort((a, b) => a - b);

    // 寻找最小的可用编号
    let nextNumber = 1;
    for (const num of existingNumbers) {
      if (num === nextNumber) {
        nextNumber++;
      } else if (num > nextNumber) {
        break;
      }
    }

    const formattedNumber = String(nextNumber).padStart(2, "0");
    const groupName = `${category.prefix}${formattedNumber}`;

    console.log("Generated individual favorite number:", {
      groupName,
      category_type,
      season,
    });

    // 检查是否已经收藏（使用编号避免重复）
    const [existing] = await sql`
      SELECT id FROM favorites 
      WHERE clothing_item_id = ${clothing_item_id} 
        AND category_type = ${category_type} 
        AND season = ${season}
    `;

    if (existing) {
      return Response.json(
        { error: "该衣物已在此分类和季节下收藏" },
        { status: 409 },
      );
    }

    // 创建单品收藏（带编号）
    const [favorite] = await sql`
      INSERT INTO favorites (
        clothing_item_id, 
        category_type, 
        season,
        group_name,
        is_group_cover
      )
      VALUES (
        ${clothing_item_id}, 
        ${category_type}, 
        ${season},
        ${groupName},
        false
      )
      RETURNING *
    `;

    console.log(
      "Successfully added individual favorite with number:",
      favorite,
    );

    // 🚀 清除相关缓存
    queryCache.invalidate("favorites");
    queryCache.invalidate("clothing_items");
    queryCache.invalidate("stats");
    console.log("🗑️ Invalidated favorites and clothing caches after POST");

    return Response.json({ favorite });
  } catch (error) {
    console.error("Error adding favorite:", error);

    // ✅ 处理外键约束错误
    if (error.message && error.message.includes("foreign key constraint")) {
      return Response.json(
        { error: "该衣物不存在或已被删除，无法添加收藏" },
        { status: 404 },
      );
    }

    return Response.json({ error: "Failed to add favorite" }, { status: 500 });
  }
}

// 创建收藏组合的辅助函数
async function createFavoriteGroup(clothingItems, categoryType, season) {
  try {
    console.log("Creating favorite group:", {
      clothingItems,
      categoryType,
      season,
    });

    // 验证输入数据
    if (
      !clothingItems ||
      !Array.isArray(clothingItems) ||
      clothingItems.length < 2
    ) {
      throw new Error("至少需要2件衣物来创建收藏组合");
    }

    // 验证每个衣物项是否有有效的ID
    for (let i = 0; i < clothingItems.length; i++) {
      const item = clothingItems[i];
      if (!item || !item.id) {
        throw new Error(`第${i + 1}件衣物缺少有效的ID`);
      }
    }

    // 获取下一个组合编号
    const categoryMap = {
      work: { name: "工作", prefix: "W" },
      daily: { name: "日常", prefix: "D" },
      party: { name: "聚会", prefix: "P" },
      formal: { name: "正式", prefix: "F" },
      outdoor: { name: "户外", prefix: "O" },
      outfit: { name: "套装", prefix: "S" }, // 新增套装分类
    };

    const category = categoryMap[categoryType];
    if (!category) {
      throw new Error(`无效的类别类型: ${categoryType}`);
    }

    // 验证衣物是否存在于数据库中
    const clothingIds = clothingItems.map((item) => item.id);
    const existingClothingItems = await sql`
      SELECT id FROM clothing_items WHERE id = ANY(${clothingIds})
    `;

    if (existingClothingItems.length !== clothingItems.length) {
      throw new Error("部分衣物在数据库中不存在");
    }

    console.log("All clothing items validated, proceeding with operations...");

    // 查询现有组合名称
    const existingGroupNames = await sql`
      SELECT DISTINCT group_name, created_at FROM favorites 
      WHERE category_type = ${categoryType} 
        AND season = ${season} 
        AND group_name IS NOT NULL
        AND group_name LIKE ${category.prefix + "%"}
      ORDER BY created_at ASC
    `;

    console.log(
      "Existing groups for",
      categoryType,
      season,
      ":",
      existingGroupNames,
    );

    // 提取所有现有编号并排序
    const existingNumbers = [];
    existingGroupNames.forEach((row) => {
      const match = row.group_name?.match(
        new RegExp(`^${category.prefix}(\\d+)$`),
      );
      if (match) {
        const number = parseInt(match[1]);
        existingNumbers.push(number);
      }
    });

    // 排序现有编号
    existingNumbers.sort((a, b) => a - b);

    console.log("Existing numbers:", existingNumbers);

    // 寻找最小的可用编号（填补空隙）
    let nextNumber = 1;
    for (const num of existingNumbers) {
      if (num === nextNumber) {
        nextNumber++;
      } else if (num > nextNumber) {
        // 找到空隙，使用当前的nextNumber
        break;
      }
    }

    // 格式化编号（两位数，前导零）
    const formattedNumber = String(nextNumber).padStart(2, "0");
    const groupId = `${category.prefix}${formattedNumber}_${season}_${Date.now()}`;
    const groupName = `${category.prefix}${formattedNumber}`;

    console.log("Generated group info:", {
      groupId,
      groupName,
      nextNumber,
      existingNumbers,
      categoryType,
      season,
    });

    // 允许同一件衣物存在于多个收藏组合中，不删除现有收藏
    console.log(
      "Creating new favorite group without removing existing ones...",
    );

    // 创建新的组合收藏记录
    const insertResults = [];
    for (let index = 0; index < clothingItems.length; index++) {
      const item = clothingItems[index];
      const isGroupCover = index === 0; // 第一件衣物作为封面

      console.log(`Creating favorite entry ${index + 1}:`, {
        clothing_item_id: item.id,
        categoryType,
        season,
        groupId,
        groupName,
        isGroupCover,
      });

      const [insertResult] = await sql`
        INSERT INTO favorites (
          clothing_item_id, 
          category_type, 
          season, 
          group_id, 
          group_name, 
          is_group_cover
        )
        VALUES (
          ${item.id}, 
          ${categoryType}, 
          ${season}, 
          ${groupId}, 
          ${groupName}, 
          ${isGroupCover}
        )
        RETURNING *
      `;

      insertResults.push(insertResult);
    }

    const responseData = {
      groupId,
      groupName,
      categoryType,
      season,
      favorites: insertResults,
    };

    console.log("Transaction completed successfully. Results:", responseData);

    console.log("Successfully created favorite group:", {
      groupId: responseData.groupId,
      groupName: responseData.groupName,
      itemCount: responseData.favorites.length,
      categoryType: responseData.categoryType,
      season: responseData.season,
    });

    return Response.json({
      success: true,
      group: {
        group_id: responseData.groupId,
        group_name: responseData.groupName,
        category_type: responseData.categoryType,
        season: responseData.season,
        item_count: responseData.favorites.length,
        favorites: responseData.favorites,
      },
    });
  } catch (error) {
    console.error("Error creating favorite group:", error);
    console.error("Error stack:", error.stack);
    throw new Error(`创建收藏组合失败: ${error.message}`);
  }
}
