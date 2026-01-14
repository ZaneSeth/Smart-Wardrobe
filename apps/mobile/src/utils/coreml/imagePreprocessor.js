import { manipulateAsync, SaveFormat } from "expo-image-manipulator";
import { calculateOptimalSize } from "./geometryUtils";

/**
 * 图片预处理模块
 */

/**
 * 获取图片信息
 * @param {string} imageUri - 图片URI
 * @returns {Promise<Object>} 图片信息
 */
export async function getImageInfo(imageUri) {
  // 简化的图片信息获取
  return {
    width: 1024,
    height: 1024,
    format: "jpeg",
  };
}

/**
 * 图片预处理 - 尺寸调整、质量优化
 * @param {string} imageUri - 图片URI
 * @returns {Promise<Object>} 预处理结果
 */
export async function preprocessImage(imageUri) {
  console.log("📐 Preprocessing image for Core ML...");

  try {
    const imageInfo = await getImageInfo(imageUri);
    const targetSize = calculateOptimalSize(imageInfo.width, imageInfo.height);

    const result = await manipulateAsync(imageUri, [{ resize: targetSize }], {
      compress: 0.9,
      format: SaveFormat.JPEG,
      base64: false,
    });

    return {
      uri: result.uri,
      width: result.width,
      height: result.height,
      originalSize: imageInfo,
      optimized: true,
    };
  } catch (error) {
    console.warn("⚠️ Preprocessing failed, using original:", error);
    return { uri: imageUri, optimized: false };
  }
}
