/**
 * 结果处理工具函数
 */

/**
 * 计算总体置信度
 * @param {Object} results - 处理结果对象
 * @returns {number} 总体置信度
 */
export function calculateOverallConfidence(results) {
  let totalConfidence = 0;
  let count = 0;

  if (results.segmentationMask && results.segmentationMask.confidence) {
    totalConfidence += results.segmentationMask.confidence;
    count++;
  }

  if (results.classification && results.classification.confidence) {
    totalConfidence += results.classification.confidence;
    count++;
  }

  if (results.adjustments && results.adjustments.confidence) {
    totalConfidence += results.adjustments.confidence;
    count++;
  }

  return count > 0 ? totalConfidence / count : 0;
}

/**
 * 生成后备结果
 * @param {string} imageUri - 图片URI
 * @returns {Promise<Object>} 后备结果
 */
export async function generateFallbackResults(imageUri) {
  return {
    originalImage: imageUri,
    processedImage: imageUri,
    classification: {
      category: "未分类",
      confidence: 0,
    },
    colors: {
      dominant_color: "未知",
      color_palette: [],
    },
    error: "Processing failed, using fallback results",
  };
}
