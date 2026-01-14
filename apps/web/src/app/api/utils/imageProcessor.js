/**
 * 🚫 Image Processing Utils - Misleading Features Removed
 *
 * IMPORTANT: This file previously contained functions that generated
 * fake "background removal" and "segmentation" results by simply adding
 * borders and filters to images. These have been removed to avoid
 * misleading users.
 */

/**
 * 🚫 This function has been removed to avoid misleading users
 */
export function generateProcessedImageUri(originalImageUri, task) {
  throw new Error(
    "虚假的背景移除功能已被禁用。如需真实的背景移除，请配置Remove.bg、PhotoRoom等真实服务。",
  );
}

/**
 * 🚫 This function has been removed to avoid misleading users
 */
export function generateMaskImageUri(originalImageUri, task) {
  throw new Error(
    "虚假的蒙版生成功能已被禁用。如需真实的图像分割，请配置真实的AI服务。",
  );
}

/**
 * 🚫 This function has been removed to avoid misleading users
 */
export function createProcessedPreview(originalImageUri, task) {
  throw new Error("虚假的图像预处理功能已被禁用。");
}

/**
 * 🚫 This function has been removed to avoid misleading users
 */
export function generateProcessingMetadata(task, analysis) {
  throw new Error("虚假的处理元数据生成功能已被禁用。");
}

/**
 * Simple image format validation (this is legitimate)
 */
export function validateImageFormat(imageUri) {
  const supportedFormats = [".jpg", ".jpeg", ".png", ".webp"];

  if (imageUri.startsWith("data:")) {
    // 检查base64格式
    return (
      imageUri.includes("image/") &&
      (imageUri.includes("jpeg") ||
        imageUri.includes("png") ||
        imageUri.includes("webp"))
    );
  }

  // 检查URL格式
  const lowercaseUri = imageUri.toLowerCase();
  return supportedFormats.some((format) => lowercaseUri.includes(format));
}

/**
 * Simple time estimation (this is legitimate)
 */
export function estimateProcessingTime(task, imageSize = 1000) {
  // 诚实的估算，用于UI显示
  const baseTime = {
    image_analysis: 2000, // AI分析需要时间
    upload: 1000, // 上传时间
    resize: 500, // 图片大小调整
  };

  const base = baseTime[task] || 1000;
  const sizeMultiplier = Math.max(0.5, Math.min(2.0, imageSize / 1000));

  return Math.round(base * sizeMultiplier + Math.random() * 300);
}

/**
 * 🚫 Removed misleading test function
 */
export function generateTestProcessedUri(imageUri) {
  throw new Error("虚假的测试处理功能已被禁用。");
}
