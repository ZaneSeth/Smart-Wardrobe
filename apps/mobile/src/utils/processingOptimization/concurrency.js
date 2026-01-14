/**
 * 🎯 并发控制和动态调优
 */

import { OPTIMIZATION_CONFIG } from "./config";

/**
 * 🎯 动态并发数调整
 * @param {Object} metrics - 性能指标
 * @returns {number} 调整后的并发数
 */
export function calculateOptimalConcurrency(metrics = {}) {
  const {
    successRate = 0.95,
    avgResponseTime = 3000,
    networkSpeed = 100, // Mbps
    errorRate = 0.05,
    queueLength = 0,
  } = metrics;

  let optimalConcurrency = OPTIMIZATION_CONFIG.concurrency.default;

  // 基于成功率调整
  if (successRate > 0.98) {
    optimalConcurrency *= 1.3; // 成功率很高，增加并发
  } else if (successRate < 0.9) {
    optimalConcurrency *= 0.7; // 成功率低，减少并发
  }

  // 基于响应时间调整
  if (avgResponseTime < 2000) {
    optimalConcurrency *= 1.2; // 响应快，增加并发
  } else if (avgResponseTime > 5000) {
    optimalConcurrency *= 0.8; // 响应慢，减少并发
  }

  // 基于网络速度调整
  if (networkSpeed > 100) {
    optimalConcurrency *= 1.1; // 网络快，稍微增加并发
  } else if (networkSpeed < 50) {
    optimalConcurrency *= 0.9; // 网络慢，减少并发
  }

  // 限制在合理范围内
  return Math.max(
    Math.min(
      Math.round(optimalConcurrency),
      OPTIMIZATION_CONFIG.concurrency.max,
    ),
    OPTIMIZATION_CONFIG.concurrency.min,
  );
}

/**
 * 将数组分割成批次
 * @param {Array} array - 要分割的数组
 * @param {number} size - 每批大小
 * @returns {Array} 分割后的二维数组
 */
export function chunkArray(array, size) {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

/**
 * 并发处理数组项
 * @param {Array} items - 要处理的项目数组
 * @param {Function} processor - 处理函数 (item, index) => Promise
 * @param {Object} options - 选项
 * @param {number} options.concurrency - 并发数
 * @param {Function} options.onProgress - 进度回调 ({ completed, total, current, result }) => void
 * @param {Function} options.onError - 错误回调 ({ index, item, error }) => void
 * @param {number} options.delayBetweenBatches - 批次间延迟（毫秒）
 * @returns {Promise<Array>} 处理结果数组
 */
export async function processConcurrently(items, processor, options = {}) {
  const {
    concurrency = OPTIMIZATION_CONFIG.concurrency.default,
    onProgress = null,
    onError = null,
    delayBetweenBatches = OPTIMIZATION_CONFIG.batch.chunkDelay,
  } = options;

  console.log(
    `📦 Starting concurrent processing: ${items.length} items with concurrency ${concurrency}`,
  );

  const results = new Array(items.length);
  const chunks = chunkArray(items, concurrency);
  let completedCount = 0;

  for (let chunkIndex = 0; chunkIndex < chunks.length; chunkIndex++) {
    const chunk = chunks[chunkIndex];
    const chunkStartIndex = chunkIndex * concurrency;

    console.log(
      `🔄 Processing batch ${chunkIndex + 1}/${chunks.length} (${chunk.length} items)`,
    );

    // 并发处理当前批次
    const batchPromises = chunk.map(async (item, batchItemIndex) => {
      const globalIndex = chunkStartIndex + batchItemIndex;

      try {
        const result = await processor(item, globalIndex);
        results[globalIndex] = {
          success: true,
          index: globalIndex,
          data: result,
        };

        completedCount++;

        // 调用进度回调
        if (onProgress) {
          onProgress({
            completed: completedCount,
            total: items.length,
            current: item,
            result,
          });
        }

        return results[globalIndex];
      } catch (error) {
        console.error(
          `❌ Error processing item ${globalIndex + 1}/${items.length}:`,
          error.message,
        );

        results[globalIndex] = {
          success: false,
          index: globalIndex,
          error: error.message,
        };

        completedCount++;

        // 调用错误回调
        if (onError) {
          onError({
            index: globalIndex,
            item,
            error,
          });
        }

        return results[globalIndex];
      }
    });

    await Promise.all(batchPromises);

    // 批次间延迟（避免服务器过载）
    if (chunkIndex < chunks.length - 1 && delayBetweenBatches > 0) {
      console.log(`⏳ Waiting ${delayBetweenBatches}ms before next batch...`);
      await new Promise((resolve) => setTimeout(resolve, delayBetweenBatches));
    }
  }

  console.log(
    `✅ Concurrent processing completed: ${completedCount}/${items.length} items`,
  );

  return results;
}
