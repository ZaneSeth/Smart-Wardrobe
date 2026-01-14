/**
 * 🚀 高级批量处理器
 */

import { OPTIMIZATION_CONFIG } from "./config";
import {
  calculateOptimalConcurrency,
  processConcurrently,
} from "./concurrency";
import { cacheInstances } from "./cache";
import { replicateOptimizerInstance } from "./replicateOptimizer";
import { performanceAnalyzerInstance } from "./performanceAnalyzer";

/**
 * 🚀 超级批量处理器 - 具备所有优化功能
 */
export async function superBatchProcessor(items, processor, options = {}) {
  const startTime = Date.now();

  // 🎯 动态并发数计算
  const metrics = performanceAnalyzerInstance.getPerformanceReport();
  const optimalConcurrency = calculateOptimalConcurrency({
    successRate: parseFloat(metrics.summary.overallSuccessRate) / 100,
    avgResponseTime: metrics.summary.averagePerformance,
    ...options.performanceHints,
  });

  console.log(`🚀 超级批量处理启动:`, {
    items: items.length,
    optimalConcurrency,
    cacheEnabled: options.enableCache !== false,
    replicateOptimization: options.enableReplicateOptimization !== false,
  });

  // 🔥 Replicate API预热
  if (options.enableReplicateOptimization !== false) {
    await replicateOptimizerInstance.warmupAPI();
  }

  const results = [];
  const failed = [];
  let completed = 0;

  // 🎯 智能预处理 - 缓存检查和优先级排序
  const preprocessedItems = await Promise.all(
    items.map(async (item, index) => {
      let cacheKey = null;
      let cachedResult = null;

      // 缓存检查
      if (options.enableCache !== false) {
        cacheKey = cacheInstances.images.generateKey(item);
        cachedResult = cacheInstances.images.get(cacheKey);
      }

      return {
        ...item,
        originalIndex: index,
        cacheKey,
        cachedResult,
        priority: cachedResult ? 10 : 5, // 缓存命中优先级更高
      };
    }),
  );

  // 按优先级排序
  preprocessedItems.sort((a, b) => b.priority - a.priority);

  // 🔄 使用优化后的并发处理
  const processingResults = await processConcurrently(
    preprocessedItems,
    async (item, index) => {
      // 缓存命中直接返回
      if (item.cachedResult) {
        console.log(`💾 缓存命中: ${item.originalIndex}`);
        return item.cachedResult;
      }

      // 性能监控开始
      const operationStart = Date.now();
      let success = false;
      let result = null;

      try {
        // Replicate优化处理
        if (options.enableReplicateOptimization !== false) {
          result = await replicateOptimizerInstance.addToQueue({
            operationType: "process",
            item,
            ...options,
          });
        } else {
          result = await processor(item, item.originalIndex);
        }

        success = true;

        // 缓存结果
        if (options.enableCache !== false && item.cacheKey) {
          cacheInstances.images.set(item.cacheKey, result);
        }

        return result;
      } catch (error) {
        console.error(`❌ 处理失败 ${item.originalIndex}:`, error.message);
        throw error;
      } finally {
        // 记录性能
        const duration = Date.now() - operationStart;
        performanceAnalyzerInstance.recordOperation(
          "batch_process",
          duration,
          success,
          {
            itemIndex: item.originalIndex,
            cacheHit: !!item.cachedResult,
            fileSize: item.fileSize,
          },
        );
      }
    },
    {
      concurrency: optimalConcurrency,
      delayBetweenBatches: OPTIMIZATION_CONFIG.batch.chunkDelay,
      onProgress: (progress) => {
        completed = progress.completed;
        if (options.onProgress) {
          options.onProgress({
            ...progress,
            cacheHits: preprocessedItems.filter((item) => item.cachedResult)
              .length,
            optimization: "super_batch_processor",
          });
        }
      },
      onError: (errorInfo) => {
        failed.push(errorInfo);
        if (options.onError) {
          options.onError(errorInfo);
        }
      },
    },
  );

  // 整理结果（按原始顺序）
  const sortedResults = new Array(items.length);
  processingResults.forEach((result) => {
    if (result.success) {
      sortedResults[result.index] = result.data;
    }
  });

  const totalTime = Date.now() - startTime;
  const successCount = processingResults.filter((r) => r.success).length;
  const cacheHitCount = preprocessedItems.filter(
    (item) => item.cachedResult,
  ).length;

  console.log(`✅ 超级批量处理完成:`, {
    总计: items.length,
    成功: successCount,
    失败: failed.length,
    缓存命中: cacheHitCount,
    总耗时: `${totalTime}ms`,
    平均耗时: `${Math.round(totalTime / items.length)}ms/项`,
    缓存命中率: `${((cacheHitCount / items.length) * 100).toFixed(1)}%`,
  });

  return {
    results: sortedResults,
    failed,
    stats: {
      total: items.length,
      successful: successCount,
      failed: failed.length,
      cacheHits: cacheHitCount,
      totalTime,
      averageTimePerItem: Math.round(totalTime / items.length),
      cacheHitRate: (cacheHitCount / items.length) * 100,
      concurrencyUsed: optimalConcurrency,
    },
  };
}
