import { BATCH_PROCESSING_CONFIG } from "./config";

/**
 * 批量处理模块
 */

/**
 * 批量处理 - 处理多张图片
 * @param {Array} imageUris - 图片URI数组
 * @param {Object} options - 处理选项
 * @param {Function} processFunction - 单张图片处理函数
 * @returns {Promise<Array>} 批量处理结果
 */
export async function batchProcess(imageUris, options, processFunction) {
  console.log(`📦 Starting batch processing for ${imageUris.length} images...`);

  const results = [];
  const {
    concurrency = BATCH_PROCESSING_CONFIG.defaultConcurrency,
    progressCallback,
    ...processingOptions
  } = options;

  // 分批处理以控制内存使用
  for (let i = 0; i < imageUris.length; i += concurrency) {
    const batch = imageUris.slice(i, i + concurrency);

    const batchPromises = batch.map(async (imageUri, index) => {
      try {
        console.log(
          `🔄 Processing image ${i + index + 1}/${imageUris.length}...`,
        );

        const result = await processFunction(imageUri, processingOptions);

        // 调用进度回调
        if (progressCallback) {
          progressCallback({
            completed: i + index + 1,
            total: imageUris.length,
            current: imageUri,
            result,
          });
        }

        return {
          index: i + index,
          imageUri,
          ...result,
        };
      } catch (error) {
        console.error(
          `❌ Batch processing failed for image ${i + index + 1}:`,
          error,
        );
        return {
          index: i + index,
          imageUri,
          success: false,
          error: error.message,
        };
      }
    });

    const batchResults = await Promise.all(batchPromises);
    results.push(...batchResults);

    // 短暂延迟以防止过载
    if (i + concurrency < imageUris.length) {
      await new Promise((resolve) =>
        setTimeout(resolve, BATCH_PROCESSING_CONFIG.delayBetweenBatches),
      );
    }
  }

  console.log("✅ Batch processing completed");
  return results;
}
