import {
  uploadBase64Image,
  uploadImageFromUrl,
  uploadBuffer,
  getSupabaseConfigStatus,
} from "./supabase-storage.js";

async function upload({ url, buffer, base64 }) {
  try {
    console.log("🚀 Starting upload to Supabase Storage...");

    // 检查 Supabase 配置
    const configStatus = getSupabaseConfigStatus();
    if (!configStatus.configured) {
      console.error(
        "❌ Supabase not configured. Missing:",
        configStatus.missing,
      );
      throw new Error(
        `Supabase Storage not configured. Please set: ${configStatus.missing.join(", ")}`,
      );
    }

    // Log the data size for debugging
    if (base64) {
      const sizeKB = Math.round((base64.length * 3) / 4 / 1024);
      console.log(`📏 Base64 data size: ${sizeKB}KB`);

      // Check if image is too large (>10MB)
      if (sizeKB > 10 * 1024) {
        throw new Error(`Image too large: ${sizeKB}KB. Maximum allowed: 10MB`);
      }
    }

    if (buffer) {
      const sizeKB = Math.round(buffer.length / 1024);
      console.log(`📏 Buffer size: ${sizeKB}KB`);

      if (sizeKB > 10 * 1024) {
        throw new Error(`Image too large: ${sizeKB}KB. Maximum allowed: 10MB`);
      }
    }

    let result;

    // 根据输入类型选择上传方法
    if (base64) {
      console.log("📤 Uploading base64 to Supabase...");
      result = await uploadBase64Image(base64, {
        folder: "clothing",
        bucket: "clothing-images",
      });
    } else if (url) {
      console.log("📤 Uploading from URL to Supabase...");
      result = await uploadImageFromUrl(url, {
        folder: "clothing",
        bucket: "clothing-images",
      });
    } else if (buffer) {
      console.log("📤 Uploading buffer to Supabase...");
      result = await uploadBuffer(buffer, {
        folder: "clothing",
        bucket: "clothing-images",
      });
    } else {
      throw new Error(
        "No valid input provided (base64, url, or buffer required)",
      );
    }

    console.log("✅ Supabase upload successful:", result.url);

    return {
      url: result.url,
      mimeType: result.mimeType || "image/jpeg",
    };
  } catch (error) {
    console.error("❌ Supabase upload utility error:", error);

    // Re-throw with more context
    if (error.message.includes("Failed to fetch")) {
      throw new Error(
        "Network connection failed. Please check your internet connection.",
      );
    } else if (error.message.includes("too large")) {
      throw new Error(error.message);
    } else if (
      error.message.includes("configuration") ||
      error.message.includes("missing")
    ) {
      throw new Error(
        `Storage service not configured: ${error.message}. Please contact administrator.`,
      );
    } else {
      throw new Error(`Upload failed: ${error.message}`);
    }
  }
}

export { upload };
export default upload;
