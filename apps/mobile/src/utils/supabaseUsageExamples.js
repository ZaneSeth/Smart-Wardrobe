/**
 * Supabase 使用示例和最佳实践
 * 这个文件包含了各种 Supabase 操作的示例代码
 */

import supabase from "./supabase";
import { useSupabaseAuth } from "./auth/useSupabaseAuth";

// ====================================
// 🔐 认证示例
// ====================================

/**
 * 认证 Hook 使用示例
 */
export function AuthExample() {
  const { user, isAuthenticated, isLoading, signIn, signUp, signOut } =
    useSupabaseAuth();

  const handleLogin = async () => {
    const { error } = await signIn("user@example.com", "password123");
    if (error) {
      console.error("Login failed:", error.message);
      return;
    }
    console.log("Login successful!");
  };

  const handleSignup = async () => {
    const { error } = await signUp("newuser@example.com", "password123");
    if (error) {
      console.error("Signup failed:", error.message);
      return;
    }
    console.log("Signup successful!");
  };

  const handleLogout = async () => {
    const { error } = await signOut();
    if (error) {
      console.error("Logout failed:", error.message);
    }
  };

  // 在实际组件中使用这些方法
  // if (isLoading) return 加载组件;
  // if (isAuthenticated) return 已登录界面;
  // else return 登录界面;

  return {
    user,
    isAuthenticated,
    isLoading,
    handleLogin,
    handleSignup,
    handleLogout,
  };
}

// ====================================
// 💾 数据库操作示例
// ====================================

/**
 * 查询服装项目
 */
export async function fetchClothingItems() {
  try {
    const { data, error } = await supabase
      .from("clothing_items")
      .select("id, name, color, brand, category_id")
      .order("created_at", { ascending: false })
      .limit(20)
      .execute();

    if (error) {
      throw error;
    }

    console.log("Fetched items:", data);
    return data;
  } catch (error) {
    console.error("Error fetching items:", error);
    throw error;
  }
}

/**
 * 根据条件查询服装项目
 */
export async function searchClothingItems(searchOptions = {}) {
  try {
    let query = supabase.from("clothing_items").select("*");

    // 按类别筛选
    if (searchOptions.categoryId) {
      query = query.eq("category_id", searchOptions.categoryId);
    }

    // 按颜色筛选
    if (searchOptions.color) {
      query = query.eq("color", searchOptions.color);
    }

    // 按名称搜索（模糊匹配）
    if (searchOptions.searchText) {
      query = query.ilike("name", `%${searchOptions.searchText}%`);
    }

    // 按季节筛选
    if (searchOptions.season) {
      query = query.eq("season", searchOptions.season);
    }

    // 排序和分页
    query = query
      .order("created_at", { ascending: false })
      .limit(searchOptions.limit || 20);

    if (searchOptions.offset) {
      query = query.offset(searchOptions.offset);
    }

    const { data, error } = await query.execute();

    if (error) {
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error searching items:", error);
    throw error;
  }
}

/**
 * 创建新的服装项目
 */
export async function createClothingItem(itemData) {
  try {
    const { data, error } = await supabase.from("clothing_items").insert({
      name: itemData.name,
      category_id: itemData.categoryId,
      image_url: itemData.imageUrl,
      color: itemData.color,
      brand: itemData.brand,
      season: itemData.season || "spring_summer",
      size_info: itemData.sizeInfo,
      storage_location: itemData.storageLocation,
      tags: itemData.tags || [],
    });

    if (error) {
      throw error;
    }

    console.log("Created item:", data);
    return data;
  } catch (error) {
    console.error("Error creating item:", error);
    throw error;
  }
}

/**
 * 更新服装项目
 */
export async function updateClothingItem(itemId, updates) {
  try {
    const { data, error } = await supabase
      .from("clothing_items")
      .eq("id", itemId)
      .update(updates);

    if (error) {
      throw error;
    }

    console.log("Updated item:", data);
    return data;
  } catch (error) {
    console.error("Error updating item:", error);
    throw error;
  }
}

/**
 * 删除服装项目
 */
export async function deleteClothingItem(itemId) {
  try {
    const { data, error } = await supabase
      .from("clothing_items")
      .eq("id", itemId)
      .delete();

    if (error) {
      throw error;
    }

    console.log("Deleted item:", data);
    return data;
  } catch (error) {
    console.error("Error deleting item:", error);
    throw error;
  }
}

// ====================================
// 📁 文件存储示例
// ====================================

/**
 * 上传图片到 Supabase Storage
 */
export async function uploadImage(file, fileName, folder = "clothing-items") {
  try {
    const filePath = `${folder}/${fileName}`;

    const { data, error } = await supabase.storage
      .from("clothing-images")
      .upload(filePath, file);

    if (error) {
      throw error;
    }

    // 获取公开 URL
    const { data: urlData } = supabase.storage
      .from("clothing-images")
      .getPublicUrl(filePath);

    return {
      path: data.path,
      publicUrl: urlData.publicUrl,
    };
  } catch (error) {
    console.error("Error uploading image:", error);
    throw error;
  }
}

/**
 * 上传 Base64 图片
 */
export async function uploadBase64Image(
  base64Data,
  fileName,
  folder = "clothing-items",
) {
  try {
    const filePath = `${folder}/${fileName}`;

    const { data, error } = await supabase.storage
      .from("clothing-images")
      .upload(filePath, base64Data, {
        contentType: "image/jpeg", // 根据实际图片类型调整
        upsert: false, // 如果文件已存在是否覆盖
      });

    if (error) {
      throw error;
    }

    // 获取公开 URL
    const { data: urlData } = supabase.storage
      .from("clothing-images")
      .getPublicUrl(filePath);

    return {
      path: data.path,
      publicUrl: urlData.publicUrl,
    };
  } catch (error) {
    console.error("Error uploading base64 image:", error);
    throw error;
  }
}

/**
 * 删除存储的文件
 */
export async function deleteStorageFile(filePath) {
  try {
    const { data, error } = await supabase.storage
      .from("clothing-images")
      .remove([filePath]);

    if (error) {
      throw error;
    }

    console.log("File deleted:", data);
    return data;
  } catch (error) {
    console.error("Error deleting file:", error);
    throw error;
  }
}

// ====================================
// 🔄 高级用法示例
// ====================================

/**
 * 批量操作示例：创建服装项目和添加到收藏
 */
export async function createItemAndAddToFavorites(itemData, favoriteData) {
  try {
    // 1. 创建服装项目
    const { data: item, error: itemError } = await supabase
      .from("clothing_items")
      .insert(itemData);

    if (itemError) {
      throw itemError;
    }

    // 2. 添加到收藏
    const { data: favorite, error: favoriteError } = await supabase
      .from("favorites")
      .insert({
        clothing_item_id: item[0].id,
        category_type: favoriteData.categoryType || "daily",
        season: favoriteData.season || "spring_summer",
        rating: favoriteData.rating || 0,
      });

    if (favoriteError) {
      // 如果收藏失败，可以选择删除已创建的项目
      await supabase.from("clothing_items").eq("id", item[0].id).delete();

      throw favoriteError;
    }

    return {
      item: item[0],
      favorite: favorite[0],
    };
  } catch (error) {
    console.error("Error in batch operation:", error);
    throw error;
  }
}

/**
 * 分页查询示例
 */
export async function fetchItemsWithPagination(
  page = 0,
  pageSize = 20,
  filters = {},
) {
  try {
    let query = supabase
      .from("clothing_items")
      .select("*, categories(name)")
      .order("created_at", { ascending: false })
      .limit(pageSize)
      .offset(page * pageSize);

    // 应用筛选器
    if (filters.categoryId) {
      query = query.eq("category_id", filters.categoryId);
    }

    if (filters.color) {
      query = query.eq("color", filters.color);
    }

    if (filters.season) {
      query = query.eq("season", filters.season);
    }

    const { data, error } = await query.execute();

    if (error) {
      throw error;
    }

    return {
      items: data,
      pagination: {
        page,
        pageSize,
        hasMore: data.length === pageSize,
      },
    };
  } catch (error) {
    console.error("Error fetching paginated items:", error);
    throw error;
  }
}

/**
 * 实时订阅示例（如果需要的话）
 */
export function setupRealtimeSubscription() {
  // 注意：当前实现不包含实时功能
  // 但可以通过定期轮询来模拟

  let pollInterval;

  const startPolling = (callback, interval = 5000) => {
    pollInterval = setInterval(async () => {
      try {
        const data = await fetchClothingItems();
        callback(data);
      } catch (error) {
        console.error("Polling error:", error);
      }
    }, interval);
  };

  const stopPolling = () => {
    if (pollInterval) {
      clearInterval(pollInterval);
      pollInterval = null;
    }
  };

  return { startPolling, stopPolling };
}

// ====================================
// 🛠 工具函数
// ====================================

/**
 * 错误处理工具
 */
export function handleSupabaseError(error) {
  if (error.message.includes("401")) {
    return {
      type: "AUTH_ERROR",
      message: "认证失败，请重新登录",
      shouldRedirect: true,
    };
  }

  if (error.message.includes("403")) {
    return {
      type: "PERMISSION_ERROR",
      message: "权限不足",
      shouldRedirect: false,
    };
  }

  if (error.message.includes("500")) {
    return {
      type: "SERVER_ERROR",
      message: "服务器错误，请稍后重试",
      shouldRedirect: false,
    };
  }

  return {
    type: "UNKNOWN_ERROR",
    message: error.message || "未知错误",
    shouldRedirect: false,
  };
}

/**
 * 验证环境配置
 */
export function validateSupabaseConfig() {
  const config = {
    url: process.env.EXPO_PUBLIC_SUPABASE_URL,
    anonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  };

  if (!config.url || !config.anonKey) {
    throw new Error(
      "Supabase configuration is missing. Please check your environment variables.",
    );
  }

  return config;
}

/**
 * 生成唯一文件名
 */
export function generateUniqueFileName(originalName, prefix = "") {
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 8);
  const extension = originalName.split(".").pop();

  return `${prefix}${timestamp}_${randomString}.${extension}`;
}

// ====================================
// 📊 使用建议
// ====================================

/**
 * 最佳实践提示：
 *
 * 1. 错误处理
 *    - 总是检查 error 对象
 *    - 为用户提供友好的错误信息
 *    - 记录详细错误用于调试
 *
 * 2. 性能优化
 *    - 使用 select() 指定需要的字段
 *    - 实现分页加载大量数据
 *    - 缓存不常变化的数据
 *
 * 3. 安全性
 *    - 验证用户输入
 *    - 使用 RLS (Row Level Security)
 *    - 不要在客户端暴露敏感数据
 *
 * 4. 用户体验
 *    - 显示加载状态
 *    - 实现乐观更新
 *    - 提供离线支持（如果需要）
 */

export default {
  // 认证相关
  AuthExample,

  // 数据库操作
  fetchClothingItems,
  searchClothingItems,
  createClothingItem,
  updateClothingItem,
  deleteClothingItem,

  // 文件存储
  uploadImage,
  uploadBase64Image,
  deleteStorageFile,

  // 高级功能
  createItemAndAddToFavorites,
  fetchItemsWithPagination,
  setupRealtimeSubscription,

  // 工具函数
  handleSupabaseError,
  validateSupabaseConfig,
  generateUniqueFileName,
};
