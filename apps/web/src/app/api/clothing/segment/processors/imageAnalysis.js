/**
 * 图片尺寸分析工具
 */

/**
 * 🔍 分析图片尺寸信息
 * @param {string} imageUrl - 图片URL或base64数据
 * @returns {Object} 尺寸信息
 */
export async function analyzeImageDimensions(imageUrl) {
  console.log("🔍 分析图片尺寸信息...");

  try {
    // 提取base64数据
    let imageData = imageUrl;
    if (imageUrl.startsWith("data:image/")) {
      imageData = imageUrl.split(",")[1];
    }

    // 尝试获取真实尺寸
    try {
      const { createCanvas, loadImage } = await import("canvas");
      const imageBuffer = Buffer.from(imageData, "base64");
      const image = await loadImage(imageBuffer);

      const result = {
        width: image.width,
        height: image.height,
        method: "canvas_analysis",
        fileSize: `${(imageData.length / 1024).toFixed(1)}KB`,
      };

      console.log("✅ 成功分析图片尺寸:", result);
      return result;
    } catch (canvasError) {
      console.log("⚠️ Canvas分析失败，使用估算:", canvasError.message);

      // 降级到保守估算
      const estimated =
        estimateImageDimensionsFromBase64Conservative(imageData);
      return {
        ...estimated,
        method: "conservative_estimation",
        fileSize: `${(imageData.length / 1024).toFixed(1)}KB`,
      };
    }
  } catch (error) {
    console.error("❌ 图片尺寸分析失败:", error);
    return {
      width: 1200,
      height: 1200,
      method: "default_fallback",
      error: error.message,
    };
  }
}

/**
 * 📏 从base64估算图片尺寸 - 保守版本
 * @param {string} base64Data - Base64数据
 * @returns {Object} 估算的尺寸
 */
export function estimateImageDimensionsFromBase64Conservative(base64Data) {
  console.log("📏 开始保守尺寸估算（修复版本）...");

  const dataLength = base64Data.length;
  console.log("📊 Base64数据长度:", `${(dataLength / 1024).toFixed(1)}KB`);

  // Base64编码会让数据增大约1.33倍 (4/3)
  const actualBytes = (dataLength * 3) / 4;

  let width, height;

  if (actualBytes < 50000) {
    width = height = 800;
    console.log("📐 小文件(<50KB)，保守估算: 800x800");
  } else if (actualBytes < 200000) {
    width = height = 1200;
    console.log(`📐 中等文件(50-200KB)，保守估算: 1200x1200`);
  } else if (actualBytes < 500000) {
    width = height = 1500;
    console.log("📐 较大文件(200-500KB)，保守估算: 1500x1500");
  } else if (actualBytes < 1000000) {
    width = height = 1800;
    console.log("📐 大文件(500KB-1MB)，保守估算: 1800x1800");
  } else {
    width = height = 2000;
    console.log("📐 超大文件(>1MB)，保守估算: 2000x2000");
  }

  const minSize = 600;
  const maxSize = 2400;

  width = Math.max(minSize, Math.min(maxSize, width));
  height = Math.max(minSize, Math.min(maxSize, height));

  console.log("✅ 最终保守估算尺寸:", {
    width,
    height,
    fileSize: `${(actualBytes / 1024).toFixed(1)}KB`,
    strategy: "保守版尺寸估算（倾向更大尺寸）",
    improvement: "不再强制限制1200px，最大支持2400px",
  });

  return { width, height };
}

/**
 * 📏 从base64估算图片尺寸 - 标准版本
 * @param {string} base64Data - Base64数据
 * @returns {Object} 估算的尺寸
 */
export function estimateImageDimensionsFromBase64(base64Data) {
  console.log("📏 开始估算图片尺寸...");

  const dataLength = base64Data.length;
  console.log("📊 Base64数据长度:", `${(dataLength / 1024).toFixed(1)}KB`);

  const actualBytes = (dataLength * 3) / 4;

  let width, height;

  if (actualBytes < 50000) {
    width = height = 512;
    console.log("📐 小文件(<50KB)，使用默认尺寸: 512x512");
  } else if (actualBytes < 200000) {
    const estimatedPixels = actualBytes / 3;
    const estimatedSide = Math.sqrt(estimatedPixels);
    width = height = Math.max(600, Math.min(800, Math.round(estimatedSide)));
    console.log(`📐 中等文件(50-200KB)，估算尺寸: ${width}x${height}`);
  } else if (actualBytes < 500000) {
    width = height = 900;
    console.log("📐 较大文件(200-500KB)，使用尺寸: 900x900");
  } else {
    width = height = 1200;
    console.log("📐 大文件(>500KB)，使用尺寸: 1200x1200");
  }

  const minSize = 400;
  const maxSize = 1500;

  width = Math.max(minSize, Math.min(maxSize, width));
  height = Math.max(minSize, Math.min(maxSize, height));

  console.log("✅ 最终估算尺寸:", {
    width,
    height,
    fileSize: `${(actualBytes / 1024).toFixed(1)}KB`,
    strategy: "改进版尺寸估算",
  });

  return { width, height };
}

/**
 * 📊 分析base64图片信息
 * @param {string} base64Data - Base64数据
 * @returns {Object} 图片信息
 */
export function analyzeBase64Image(base64Data) {
  const dataLength = base64Data.length;

  let imageType = "unknown";
  if (base64Data.startsWith("/9j/") || base64Data.includes("data:image/jpeg")) {
    imageType = "JPEG";
  } else if (
    base64Data.startsWith("iVBORw0KGgo") ||
    base64Data.includes("data:image/png")
  ) {
    imageType = "PNG";
  } else if (base64Data.includes("data:image/webp")) {
    imageType = "WebP";
  }

  const estimatedSizeKB = Math.round((dataLength * 3) / 4 / 1024);

  return {
    type: imageType,
    dataLength: dataLength,
    estimatedSize: `${estimatedSizeKB}KB`,
    hasTransparency: imageType === "PNG",
  };
}
