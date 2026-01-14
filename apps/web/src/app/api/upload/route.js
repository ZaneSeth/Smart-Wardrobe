import {
  uploadBase64Image,
  uploadBuffer,
} from "@/app/api/utils/supabase-storage";

/**
 * 统一文件上传 API - 使用 Supabase Storage
 * 支持多种上传方式：base64、FormData、Buffer
 */
export async function POST(request) {
  try {
    console.log("📤 File upload request received via Supabase Storage...");

    const contentType = request.headers.get("content-type") || "";
    console.log("📋 Content-Type:", contentType);

    let uploadResult;

    if (contentType.includes("application/json")) {
      // 🎯 JSON 上传（base64 或 URL）
      console.log("📄 Processing JSON upload...");
      uploadResult = await handleJsonUpload(request);
    } else if (contentType.includes("multipart/form-data")) {
      // 📱 FormData 上传（移动端主要方式）
      console.log("📱 Processing FormData upload...");
      uploadResult = await handleFormDataUpload(request);
    } else if (contentType.includes("application/octet-stream")) {
      // 🔧 原始 Buffer 上传
      console.log("🔧 Processing raw buffer upload...");
      uploadResult = await handleBufferUpload(request);
    } else {
      throw new Error(`Unsupported content type: ${contentType}`);
    }

    console.log("✅ Supabase upload completed:", uploadResult.url);

    return Response.json({
      success: true,
      url: uploadResult.url,
      path: uploadResult.path,
      bucket: uploadResult.bucket,
      size: uploadResult.size,
      fileName: uploadResult.fileName,
      mimeType: uploadResult.mimeType,
      storage: "supabase",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ Supabase upload failed:", error);

    return Response.json(
      {
        success: false,
        error: "Supabase upload failed",
        details: error.message,
        storage: "supabase",
      },
      { status: 500 },
    );
  }
}

/**
 * 处理 JSON 上传（base64 或 URL）
 */
async function handleJsonUpload(request) {
  try {
    const body = await request.json();
    console.log("📊 JSON upload keys:", Object.keys(body));

    if (body.base64) {
      // Base64 上传
      let base64Data = body.base64;
      if (!base64Data.startsWith("data:")) {
        const mimeType = body.type || "image/jpeg";
        base64Data = `data:${mimeType};base64,${base64Data}`;
      }

      console.log("📄 Base64 upload, length:", base64Data.length);

      return await uploadBase64Image(base64Data, {
        fileName: body.fileName,
        folder: body.folder || "images",
        bucket: body.bucket || "clothing-images",
      });
    } else if (body.url) {
      // URL 上传 - 下载然后上传到 Supabase
      console.log("🔗 URL upload:", body.url);

      const response = await fetch(body.url);
      if (!response.ok) {
        throw new Error(`Failed to fetch image: ${response.statusText}`);
      }

      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const mimeType = response.headers.get("content-type") || "image/jpeg";

      return await uploadBuffer(buffer, {
        fileName: body.fileName || extractFileNameFromUrl(body.url),
        mimeType: mimeType,
        folder: body.folder || "images",
        bucket: body.bucket || "clothing-images",
      });
    } else {
      throw new Error("Must provide either 'base64' or 'url' field");
    }
  } catch (error) {
    console.error("❌ JSON upload error:", error);
    throw error;
  }
}

/**
 * 处理 FormData 上传（移动端）
 */
async function handleFormDataUpload(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const optionsStr = formData.get("options");

    if (!file) {
      throw new Error("No file provided in FormData");
    }

    console.log("📱 FormData file info:");
    console.log("  Name:", file.name);
    console.log("  Type:", file.type);
    console.log("  Size:", file.size);

    // 解析选项
    let options = {
      folder: "images",
      bucket: "clothing-images",
    };

    if (optionsStr) {
      try {
        options = { ...options, ...JSON.parse(optionsStr) };
        console.log("  Options:", options);
      } catch (e) {
        console.warn("  Failed to parse options, using defaults");
      }
    }

    // 获取文件数据
    let buffer;

    if (typeof file.arrayBuffer === "function") {
      console.log("📤 Using arrayBuffer() method...");
      const arrayBuffer = await file.arrayBuffer();
      buffer = Buffer.from(arrayBuffer);
    } else if (typeof file.bytes === "function") {
      console.log("📤 Using bytes() method...");
      const bytes = await file.bytes();
      buffer = Buffer.from(bytes);
    } else {
      throw new Error("File object has no supported data access methods");
    }

    console.log("📊 Buffer processed, size:", buffer.length);

    // 上传到 Supabase
    return await uploadBuffer(buffer, {
      fileName: file.name,
      mimeType: file.type,
      folder: options.folder,
      bucket: options.bucket,
      extension:
        getExtensionFromFileName(file.name) ||
        getExtensionFromMimeType(file.type),
    });
  } catch (error) {
    console.error("❌ FormData upload error:", error);
    throw error;
  }
}

/**
 * 处理原始 Buffer 上传
 */
async function handleBufferUpload(request) {
  try {
    const arrayBuffer = await request.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    console.log("🔧 Raw buffer size:", buffer.length);

    return await uploadBuffer(buffer, {
      fileName: `upload_${Date.now()}`,
      mimeType: "image/jpeg",
      folder: "images",
      bucket: "clothing-images",
      extension: "jpg",
    });
  } catch (error) {
    console.error("❌ Buffer upload error:", error);
    throw error;
  }
}

// 工具函数

/**
 * 从文件名提取扩展名
 */
function getExtensionFromFileName(fileName) {
  if (!fileName) return null;
  const lastDot = fileName.lastIndexOf(".");
  if (lastDot === -1) return null;
  return fileName.substring(lastDot + 1).toLowerCase();
}

/**
 * 从 MIME 类型提取扩展名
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
  return mimeToExt[mimeType?.toLowerCase()] || "jpg";
}

/**
 * 从 URL 提取文件名
 */
function extractFileNameFromUrl(url) {
  try {
    const urlPath = new URL(url).pathname;
    const fileName = urlPath.split("/").pop() || "image";
    return fileName.split(".")[0]; // 移除扩展名
  } catch (error) {
    return "image";
  }
}

/**
 * GET 方法 - 返回配置信息
 */
export async function GET() {
  try {
    // 尝试检查配置
    const { getSupabaseConfigStatus } = await import(
      "@/app/api/utils/supabase-storage"
    );
    const configStatus = getSupabaseConfigStatus();

    return Response.json({
      storage: "supabase",
      version: "2.0.0",
      methods: ["POST"],
      supported_formats: {
        json: {
          base64: "data:image/jpeg;base64,/9j/4AAQ...",
          url: "https://example.com/image.jpg",
          fileName: "optional custom name",
          folder: "optional folder (default: images)",
          bucket: "optional bucket (default: clothing-images)",
        },
        formData: {
          file: "File object",
          options: "JSON string with upload options",
        },
        buffer: "Raw binary data (application/octet-stream)",
      },
      features: [
        "Multiple upload methods",
        "Automatic compression",
        "Custom folder organization",
        "Metadata preservation",
        "PNG transparency support",
        "Large file support (up to 50MB)",
      ],
      configuration_status: {
        supabase_url:
          process.env.SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL
            ? "configured"
            : "missing",
        supabase_key: process.env.SUPABASE_SERVICE_ROLE_KEY
          ? "configured"
          : "missing",
        configured: configStatus.configured,
        details: configStatus,
      },
      environment_check: {
        SUPABASE_URL: process.env.SUPABASE_URL ? "✅ Set" : "❌ Missing",
        EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL
          ? "✅ Set"
          : "❌ Missing",
        SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY
          ? "✅ Set"
          : "❌ Missing",
        EXPO_PUBLIC_SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
          ? "⚠️ Set (but not used for uploads)"
          : "❌ Missing",
      },
    });
  } catch (error) {
    return Response.json({
      storage: "supabase",
      version: "2.0.0",
      configuration_status: {
        supabase_url: "unknown",
        supabase_key: "unknown",
        configured: false,
        error: error.message,
      },
    });
  }
}
