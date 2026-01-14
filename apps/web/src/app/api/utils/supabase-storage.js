/**
 * Supabase Storage 上传工具
 * 替换 Uploadcare，提供云端文件存储
 * 使用 HTTP API 直接调用，无需 SDK
 */

// 环境变量 - 更严格的服务角色密钥配置
const SUPABASE_URL =
  process.env.SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL;

// 明确优先使用服务角色密钥，避免使用匿名密钥
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

// 仅在服务角色密钥不存在时才考虑匿名密钥（用于调试）
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

/**
 * 检查 Supabase 配置
 */
function checkSupabaseConfig() {
  if (!SUPABASE_URL) {
    throw new Error(
      "Supabase URL is missing. Please set SUPABASE_URL or EXPO_PUBLIC_SUPABASE_URL environment variable.",
    );
  }

  if (!SUPABASE_SERVICE_KEY) {
    const errorMessage = `Supabase service role key is missing. Please set SUPABASE_SERVICE_ROLE_KEY environment variable.
    
Available keys in environment:
- SUPABASE_SERVICE_ROLE_KEY: ${SUPABASE_SERVICE_KEY ? "✅ Set" : "❌ Missing"}
- EXPO_PUBLIC_SUPABASE_ANON_KEY: ${SUPABASE_ANON_KEY ? "⚠️ Available (but not suitable for uploads)" : "❌ Missing"}

For file uploads, you MUST use the service role key, not the anonymous key.
You can find the service role key in your Supabase project: Settings → API → service_role`;

    throw new Error(errorMessage);
  }

  // 验证服务角色密钥格式
  if (!SUPABASE_SERVICE_KEY.startsWith("eyJ")) {
    throw new Error(
      `Invalid service role key format. The key should be a JWT token starting with 'eyJ'. Current key starts with: '${SUPABASE_SERVICE_KEY.substring(0, 10)}...'`,
    );
  }

  console.log("✅ Supabase configuration validated:");
  console.log(`  URL: ${SUPABASE_URL}`);
  console.log(`  Service Key: ${SUPABASE_SERVICE_KEY.substring(0, 20)}...`);
}

/**
 * 上传 base64 图片到 Supabase Storage
 * @param {string} base64Data - Base64 图片数据（包含 data URI 前缀）
 * @param {Object} options - 上传选项
 * @returns {Promise<Object>} 返回上传结果
 */
export async function uploadBase64Image(base64Data, options = {}) {
  try {
    console.log("📤 Uploading image to Supabase Storage...");

    checkSupabaseConfig();

    // 解析 base64 数据
    const { buffer, mimeType, extension } = parseBase64Data(base64Data);

    // 生成文件名和路径
    const fileName = generateFileName(options.fileName, extension);
    const folder = options.folder || "images";
    const bucket = options.bucket || "clothing-images";
    const filePath = `${folder}/${fileName}`;

    console.log(`📁 Uploading to: ${bucket}/${filePath}`);
    console.log(`📏 File size: ${Math.round(buffer.length / 1024)}KB`);

    // 构建 Supabase Storage API URL
    const uploadUrl = `${SUPABASE_URL}/storage/v1/object/${bucket}/${filePath}`;

    // 上传文件 - 添加 apikey 头以绕过 RLS
    const uploadResponse = await fetch(uploadUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
        apikey: SUPABASE_SERVICE_KEY,
        "Content-Type": mimeType,
        "Cache-Control": "max-age=3600",
        "x-upsert": options.upsert ? "true" : "false",
      },
      body: buffer,
    });

    if (!uploadResponse.ok) {
      let errorText = "Unknown error";
      try {
        errorText = await uploadResponse.text();
      } catch (textError) {
        console.warn("Failed to read error response text:", textError);
        errorText = `HTTP ${uploadResponse.status} ${uploadResponse.statusText}`;
      }

      console.error("❌ Supabase upload error:", {
        status: uploadResponse.status,
        statusText: uploadResponse.statusText,
        error: errorText,
      });

      throw new Error(
        `Supabase upload failed: ${uploadResponse.status} - ${errorText}`,
      );
    }

    // 构建公开 URL
    const publicUrl = `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${filePath}`;

    console.log("✅ Supabase upload successful:", publicUrl);

    return {
      url: publicUrl,
      path: filePath,
      bucket: bucket,
      mimeType: mimeType,
      size: buffer.length,
      fileName: fileName,
    };
  } catch (error) {
    console.error("❌ Supabase upload utility error:", error);

    // 🔒 安全的错误消息提取
    const errorMessage =
      error?.message || error?.toString() || "Unknown upload error";

    // 提供友好的错误信息
    if (errorMessage.includes("missing") || errorMessage.includes("配置")) {
      throw error; // 配置错误，直接抛出
    }

    throw new Error(`Failed to upload to Supabase Storage: ${errorMessage}`);
  }
}

/**
 * 上传 URL 图片到 Supabase Storage
 * @param {string} imageUrl - 图片 URL
 * @param {Object} options - 上传选项
 * @returns {Promise<Object>} 返回上传结果
 */
export async function uploadImageFromUrl(imageUrl, options = {}) {
  try {
    console.log("📤 Downloading and uploading image from URL to Supabase...");

    // 下载图片
    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error(
        `Failed to fetch image: ${response.status} ${response.statusText}`,
      );
    }

    const buffer = await response.arrayBuffer();
    const mimeType = response.headers.get("content-type") || "image/jpeg";

    // 转换为 base64 并上传
    const base64 = `data:${mimeType};base64,${Buffer.from(buffer).toString("base64")}`;

    return await uploadBase64Image(base64, {
      ...options,
      fileName: options.fileName || extractFileNameFromUrl(imageUrl),
    });
  } catch (error) {
    console.error("❌ URL upload error:", error);

    // 🔒 安全的错误消息提取
    const errorMessage =
      error?.message || error?.toString() || "Unknown URL upload error";

    throw new Error(`Failed to upload from URL: ${errorMessage}`);
  }
}

/**
 * 上传 buffer 到 Supabase Storage
 * @param {Buffer|ArrayBuffer|Uint8Array} buffer - 图片数据
 * @param {Object} options - 上传选项
 * @returns {Promise<Object>} 返回上传结果
 */
export async function uploadBuffer(buffer, options = {}) {
  try {
    console.log("📤 Uploading buffer to Supabase Storage...");

    checkSupabaseConfig();

    // 确保 buffer 是正确的格式
    const imageBuffer =
      buffer instanceof ArrayBuffer
        ? Buffer.from(buffer)
        : buffer instanceof Buffer
          ? buffer
          : Buffer.from(buffer);

    // 生成文件名和路径
    const extension = options.extension || "jpg";
    const fileName = generateFileName(options.fileName, extension);
    const folder = options.folder || "images";
    const bucket = options.bucket || "clothing-images";
    const filePath = `${folder}/${fileName}`;
    const mimeType = options.mimeType || "image/jpeg";

    console.log(`📁 Uploading to: ${bucket}/${filePath}`);
    console.log(`📏 File size: ${Math.round(imageBuffer.length / 1024)}KB`);

    // 构建 Supabase Storage API URL
    const uploadUrl = `${SUPABASE_URL}/storage/v1/object/${bucket}/${filePath}`;

    // 上传文件 - 添加 apikey 头以绕过 RLS
    const uploadResponse = await fetch(uploadUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
        apikey: SUPABASE_SERVICE_KEY,
        "Content-Type": mimeType,
        "Cache-Control": "max-age=3600",
        "x-upsert": options.upsert ? "true" : "false",
      },
      body: imageBuffer,
    });

    if (!uploadResponse.ok) {
      let errorText = "Unknown error";
      try {
        errorText = await uploadResponse.text();
      } catch (textError) {
        console.warn("Failed to read error response text:", textError);
        errorText = `HTTP ${uploadResponse.status} ${uploadResponse.statusText}`;
      }

      console.error("❌ Supabase buffer upload error:", {
        status: uploadResponse.status,
        statusText: uploadResponse.statusText,
        error: errorText,
      });

      throw new Error(
        `Supabase buffer upload failed: ${uploadResponse.status} - ${errorText}`,
      );
    }

    // 构建公开 URL
    const publicUrl = `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${filePath}`;

    console.log("✅ Supabase buffer upload successful:", publicUrl);

    return {
      url: publicUrl,
      path: filePath,
      bucket: bucket,
      mimeType: mimeType,
      size: imageBuffer.length,
      fileName: fileName,
    };
  } catch (error) {
    console.error("❌ Supabase buffer upload error:", error);

    // 🔒 安全的错误消息提取
    const errorMessage =
      error?.message || error?.toString() || "Unknown buffer upload error";

    throw new Error(`Failed to upload buffer: ${errorMessage}`);
  }
}

/**
 * 删除 Supabase Storage 中的文件
 * @param {string} path - 文件路径
 * @param {string} bucket - 存储桶名称
 * @returns {Promise<boolean>} 删除成功返回 true
 */
export async function deleteImage(path, bucket = "clothing-images") {
  try {
    console.log(`🗑️ Deleting image from Supabase: ${path}`);

    checkSupabaseConfig();

    const deleteUrl = `${SUPABASE_URL}/storage/v1/object/${bucket}/${path}`;

    const deleteResponse = await fetch(deleteUrl, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
        apikey: SUPABASE_SERVICE_KEY,
      },
    });

    if (!deleteResponse.ok) {
      const errorText = await deleteResponse.text();
      console.error("❌ Supabase delete error:", {
        status: deleteResponse.status,
        error: errorText,
      });
      throw new Error(
        `Failed to delete image: ${deleteResponse.status} - ${errorText}`,
      );
    }

    console.log("✅ Image deleted successfully");
    return true;
  } catch (error) {
    console.error("❌ Delete image error:", error);
    return false;
  }
}

// 工具函数

/**
 * 解析 base64 数据
 * @param {string} base64Data - Base64 数据
 * @returns {Object} 解析结果
 */
function parseBase64Data(base64Data) {
  try {
    let actualBase64, mimeType;

    if (base64Data.startsWith("data:")) {
      // 解析 data URI
      const matches = base64Data.match(/^data:([^;]+);base64,(.+)$/);
      if (!matches) {
        throw new Error("Invalid data URI format");
      }
      mimeType = matches[1];
      actualBase64 = matches[2];
    } else {
      // 纯 base64 字符串
      actualBase64 = base64Data;
      mimeType = "image/jpeg"; // 默认类型
    }

    // 转换为 Buffer
    const buffer = Buffer.from(actualBase64, "base64");

    // 确定文件扩展名
    const extension = getExtensionFromMimeType(mimeType);

    return { buffer, mimeType, extension };
  } catch (error) {
    throw new Error(`Failed to parse base64 data: ${error.message}`);
  }
}

/**
 * 根据 MIME 类型获取文件扩展名
 * @param {string} mimeType - MIME 类型
 * @returns {string} 文件扩展名
 */
function getExtensionFromMimeType(mimeType) {
  const mimeToExt = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "image/gif": "gif",
    "image/webp": "webp",
    "image/bmp": "bmp",
    "image/tiff": "tiff",
  };
  return mimeToExt[mimeType.toLowerCase()] || "jpg";
}

/**
 * 生成唯一文件名
 * @param {string} customName - 自定义文件名
 * @param {string} extension - 文件扩展名
 * @returns {string} 生成的文件名
 */
function generateFileName(customName, extension) {
  if (customName) {
    // 确保自定义文件名有正确的扩展名
    const nameWithoutExt = customName.replace(/\.[^/.]+$/, "");
    return `${nameWithoutExt}.${extension}`;
  }

  // 生成基于时间戳和随机数的文件名
  const timestamp = Date.now();
  const randomSuffix = Math.random().toString(36).substring(2, 8);
  return `img_${timestamp}_${randomSuffix}.${extension}`;
}

/**
 * 从 URL 中提取文件名
 * @param {string} url - 图片 URL
 * @returns {string} 提取的文件名
 */
function extractFileNameFromUrl(url) {
  try {
    const urlPath = new URL(url).pathname;
    const fileName = urlPath.split("/").pop() || "image";
    return fileName.split(".")[0]; // 移除扩展名，后续会添加正确的扩展名
  } catch (error) {
    return "image";
  }
}

/**
 * 检查 Supabase 配置状态
 * @returns {Object} 配置状态
 */
export function getSupabaseConfigStatus() {
  return {
    configured: !!(SUPABASE_URL && SUPABASE_SERVICE_KEY),
    url: SUPABASE_URL ? "已配置" : "未配置",
    serviceKey: SUPABASE_SERVICE_KEY ? "已配置" : "未配置",
    missing: [
      !SUPABASE_URL && "SUPABASE_URL or EXPO_PUBLIC_SUPABASE_URL",
      !SUPABASE_SERVICE_KEY &&
        "SUPABASE_SERVICE_ROLE_KEY or EXPO_PUBLIC_SUPABASE_ANON_KEY",
    ].filter(Boolean),
  };
}
