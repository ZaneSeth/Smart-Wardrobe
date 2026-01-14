/**
 * Convert image URL to base64 format with size optimization
 */
export async function convertImageToBase64(image_url) {
  console.log(
    "🔍 Converting image to base64:",
    typeof image_url,
    image_url?.substring(0, 100),
  );

  // 🔧 增强输入验证
  if (!image_url) {
    throw new Error("Image URL or data is required");
  }

  if (typeof image_url !== "string") {
    throw new Error(
      `Invalid image data type: expected string, got ${typeof image_url}`,
    );
  }

  // 🎯 处理base64数据
  if (image_url.startsWith("data:")) {
    try {
      const imageSize = Math.round((image_url.length * 3) / 4 / 1024);
      console.log("📷 Using provided base64 image, size:", imageSize, "KB");

      // 验证base64格式
      if (!image_url.includes(",")) {
        throw new Error("Invalid base64 format: missing comma separator");
      }

      const base64Part = image_url.split(",")[1];
      if (!base64Part || base64Part.length === 0) {
        throw new Error("Invalid base64 format: empty data part");
      }

      // 🚀 新增：如果图片太大，返回错误并建议压缩
      if (imageSize > 1536) {
        // 1.5MB 限制
        throw new Error(
          `Image too large for processing: ${imageSize}KB. Please use an image smaller than 1.5MB. Consider resizing or compressing the image before upload.`,
        );
      }

      return { base64Image: image_url, imageSize };
    } catch (error) {
      console.error("❌ Error processing base64 image:", error);
      throw error; // Re-throw to preserve the specific error message
    }
  }

  // 🌐 处理URL图片
  try {
    console.log("🌐 Fetching image from URL:", image_url);

    const imageResponse = await fetch(image_url, {
      // 添加请求头以获得更好的兼容性
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; Image-Processor/1.0)",
        Accept: "image/*",
      },
    });

    if (!imageResponse.ok) {
      throw new Error(
        `Failed to fetch image: ${imageResponse.status} ${imageResponse.statusText}`,
      );
    }

    const contentType = imageResponse.headers.get("content-type");
    console.log("📄 Image content type:", contentType);

    // 验证内容类型
    if (!contentType || !contentType.startsWith("image/")) {
      throw new Error(`Invalid content type: ${contentType}. Expected image/*`);
    }

    // 🚀 检查内容长度
    const contentLength = imageResponse.headers.get("content-length");
    if (contentLength) {
      const sizeKB = Math.round(parseInt(contentLength) / 1024);
      console.log("📏 Image content-length:", sizeKB, "KB");

      if (sizeKB > 1536) {
        // 1.5MB 限制
        throw new Error(
          `Image too large for processing: ${sizeKB}KB. Please use an image smaller than 1.5MB.`,
        );
      }
    }

    const imageBuffer = await imageResponse.arrayBuffer();
    if (!imageBuffer || imageBuffer.byteLength === 0) {
      throw new Error("Empty image buffer received");
    }

    const imageSize = Math.round(imageBuffer.byteLength / 1024);
    console.log("📏 Actual image size:", imageSize, "KB");

    // 🚀 再次检查实际大小
    if (imageSize > 1536) {
      // 1.5MB 限制
      throw new Error(
        `Image too large for processing: ${imageSize}KB. Please use an image smaller than 1.5MB.`,
      );
    }

    const base64Data = Buffer.from(imageBuffer).toString("base64");
    const base64Image = `data:${contentType};base64,${base64Data}`;

    console.log("✅ Successfully converted URL to base64:", {
      contentType,
      sizeKB: imageSize,
      base64Length: base64Data.length,
    });

    return { base64Image, imageSize };
  } catch (error) {
    console.error("❌ Error converting image URL to base64:", error);

    // 提供更具体的错误信息
    if (error.message.includes("fetch")) {
      throw new Error(`Failed to fetch image from URL: ${error.message}`);
    } else if (error.message.includes("content-type")) {
      throw new Error(`Invalid image format: ${error.message}`);
    } else if (error.message.includes("buffer")) {
      throw new Error(`Image data processing failed: ${error.message}`);
    } else if (error.message.includes("too large")) {
      throw error; // Re-throw size errors as-is
    } else {
      throw new Error(`Image processing failed: ${error.message}`);
    }
  }
}

/**
 * Validate image size with clear error messages
 */
export function validateImageSize(imageSize) {
  console.log(`📏 Image size: ${imageSize}KB`);

  // 🚀 更新：更严格的大小限制以避免API限制
  if (imageSize > 1536) {
    // 1.5MB 限制
    console.log("🚫 Image too large for processing");
    return {
      valid: false,
      error: `Image too large: ${imageSize}KB. Maximum allowed: 1.5MB (1536KB)`,
      suggestion:
        "Please resize or compress your image before uploading. You can use online tools like TinyPNG or resize it to 1024x1024 pixels.",
      details: `Current size: ${imageSize}KB, Max allowed: 1536KB`,
    };
  }

  if (imageSize > 1024) {
    // 1MB 警告
    console.log("⚠️ Large image detected - processing may be slower");
    return {
      valid: true,
      warning: `Large image detected: ${imageSize}KB. Consider compressing for faster processing.`,
    };
  }

  return { valid: true };
}

/**
 * 🚀 获取图片建议的优化尺寸
 * @param {number} originalSize - 原始大小(KB)
 * @returns {Object} 优化建议
 */
export function getImageOptimizationSuggestion(originalSize) {
  if (originalSize <= 512) {
    return {
      status: "optimal",
      message: "Image size is optimal for processing",
    };
  }

  if (originalSize <= 1024) {
    return {
      status: "good",
      message: "Image size is good, processing will be fast",
    };
  }

  if (originalSize <= 1536) {
    return {
      status: "large",
      message: "Image is large, consider compressing for faster processing",
      suggestion: "Recommend resizing to 1024x1024 or smaller",
    };
  }

  return {
    status: "too_large",
    message: "Image is too large for processing",
    suggestion: "Please compress to under 1.5MB or resize to 1024x1024 pixels",
    recommendedTools: [
      "TinyPNG.com - Online compression",
      "Squoosh.app - Google's image optimizer",
      "ImageOptim - Desktop app for Mac",
      "GIMP - Free image editor",
    ],
  };
}
