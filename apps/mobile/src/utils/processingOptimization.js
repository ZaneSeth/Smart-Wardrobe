/**
 * 🚀 高性能批量处理优化工具 - Replicate & Skia专版
 * 目标：最大化Replicate和Skia的批量处理性能
 */

// 导出配置
export { OPTIMIZATION_CONFIG } from "./processingOptimization/config";

// 导出并发控制
export {
  calculateOptimalConcurrency,
  chunkArray,
  processConcurrently,
} from "./processingOptimization/concurrency";

// 导出超时管理
export {
  calculateDynamicTimeout,
  fetchWithTimeout,
} from "./processingOptimization/timeout";

// 导出重试逻辑
export {
  isRetryableError,
  calculateRetryDelay,
  retryWithBackoff,
} from "./processingOptimization/retry";

// 导出性能监控
export { monitorPerformance } from "./processingOptimization/monitoring";

// 导出缓存系统
export {
  IntelligentCache,
  cacheInstances as intelligentCache,
} from "./processingOptimization/cache";

// 导出Replicate优化器
export {
  ReplicateOptimizer,
  replicateOptimizerInstance as replicateOptimizer,
} from "./processingOptimization/replicateOptimizer";

// 导出性能分析器
export {
  PerformanceAnalyzer,
  performanceAnalyzerInstance as performanceAnalyzer,
} from "./processingOptimization/performanceAnalyzer";

// 导出批量处理器
export { superBatchProcessor } from "./processingOptimization/batchProcessor";
