/**
 * 🚀 高性能批量处理优化配置
 */

export const OPTIMIZATION_CONFIG = {
  // 🚀 激进并发控制
  concurrency: {
    default: 1, // ✅ 改为串行处理（一张一张来）
    max: 15,
    min: 2,
    // 🎯 动态并发策略
    dynamic: {
      enabled: true,
      baseMultiplier: 1.5, // 基础倍数
      networkSpeedThreshold: 50, // Mbps阈值
      errorRateThreshold: 0.1, // 10%错误率阈值
      adaptiveScaling: true, // 自适应扩缩容
    },
    // 🔥 Replicate专用优化
    replicate: {
      warmupConcurrency: 12, // Replicate预热并发数
      maxConcurrency: 20, // Replicate最大并发
      adaptiveBatching: true, // 自适应批处理
      pooling: true, // 连接池优化
    },
  },

  // ⚡ 极致超时策略（更积极的超时设置）
  timeout: {
    // 基础超时（大幅缩短）
    base: {
      imageConversion: 3000, // 降低到3秒
      upload: 8000, // 降低到8秒
      aiAnalysis: 15000, // 降低到15秒
      backgroundRemoval: 90000, // ✅ 90秒（包含Replicate抠图处理）
      databaseSave: 180000, // 🎯 增加到180秒（3分钟）- 应对Replicate繁忙时段
      replicateAPI: 150000, // ✅ 增加到150秒（2.5分钟）
      skiaProcessing: 8000, // Skia处理专用
    },
    // 🎯 智能超时调整
    adaptive: {
      enabled: true,
      minTimeout: 2000, // 最小超时
      maxTimeout: 45000, // 最大超时
      networkSpeedMultiplier: 0.8, // 网络速度影响因子
      successRateMultiplier: 0.9, // 成功率影响因子
    },
    // 大文件优化
    largeFileExtra: 10000, // 减少额外时间
    largeFileThreshold: 8 * 1024 * 1024, // 提高到8MB
  },

  // 🔄 激进重试策略
  retry: {
    maxAttempts: 5, // ✅ 增加到5次重试（更容错）
    initialDelay: 1000, // ✅ 增加初始延迟到1秒
    maxDelay: 10000, // ✅ 增加最大延迟到10秒
    backoffMultiplier: 2.0, // ✅ 增加退避倍数
    // 可重试的错误类型
    retryableErrors: [
      "Network request failed",
      "Failed to fetch",
      "timeout",
      "ETIMEDOUT",
      "ECONNRESET",
      "ENOTFOUND",
      "503",
      "502",
      "504",
      "429", // 添加限流错误
      "rate limit", // 添加速率限制
      "queue full", // 添加队列满错误
    ],
    // 🎯 智能重试策略
    smartRetry: {
      enabled: true,
      errorTypeMultiplier: {
        network: 1.0, // 网络错误标准重试
        server: 0.7, // 服务器错误较少重试
        rateLimit: 2.0, // 限流错误更多重试
        timeout: 1.2, // 超时错误稍多重试
      },
    },
  },

  // ⚡ 激进批处理优化
  batch: {
    chunkDelay: 100, // 大幅减少批次延迟到100ms
    progressUpdateThrottle: 200, // 减少进度更新节流
    // 🚀 智能批处理
    smartBatching: {
      enabled: true,
      minBatchSize: 5, // 最小批次大小
      maxBatchSize: 25, // 最大批次大小
      adaptiveSize: true, // 自适应批次大小
      loadBalancing: true, // 负载均衡
    },
    // 🔥 预处理流水线
    pipeline: {
      enabled: true,
      stages: 4, // 4级流水线
      bufferSize: 10, // 缓冲区大小
      prefetchCount: 3, // 预取数量
    },
  },

  // 💾 智能缓存策略
  caching: {
    enabled: true,
    // 🎯 图片缓存
    imageCache: {
      maxSize: 50 * 1024 * 1024, // 50MB缓存
      ttl: 3600000, // 1小时TTL
      compression: true, // 启用压缩
    },
    // 🤖 AI结果缓存
    aiResultCache: {
      maxEntries: 1000, // 最大条目数
      ttl: 7200000, // 2小时TTL
      hashingAlgorithm: "sha256", // 哈希算法
    },
    // 🎨 背景移除缓存
    backgroundRemovalCache: {
      maxEntries: 500,
      ttl: 3600000, // 1小时TTL
      byColorAndCategory: true, // 按颜色和类别缓存
    },
  },

  // 📊 性能监控和调优
  performance: {
    monitoring: {
      enabled: true,
      sampleRate: 0.1, // 10%采样率
      metricsCollection: true,
      realTimeOptimization: true,
    },
    // 🎯 自动调优
    autoTuning: {
      enabled: true,
      concurrencyAdjustment: true,
      timeoutOptimization: true,
      batchSizeOptimization: true,
      adaptationInterval: 30000, // 30秒调整间隔
    },
  },

  // 🌐 网络优化
  network: {
    // 🔄 连接复用
    connectionPooling: {
      enabled: true,
      maxConnections: 50, // 最大连接数
      keepAliveTimeout: 30000, // 保持连接30秒
      reuseConnections: true,
    },
    // ⚡ 请求优化
    requestOptimization: {
      compression: true, // 启用压缩
      pipelining: true, // 启用管道化
      multiplexing: true, // 启用多路复用
    },
  },

  // 🚀 Replicate专用优化
  replicate: {
    // 预热策略
    warmup: {
      enabled: true,
      modelPreloading: true, // 模型预加载
      connectionPrewarm: 3, // 预热3个连接
      testRequests: 2, // 发送2个测试请求
    },
    // 批处理优化
    batchOptimization: {
      enableBatching: true, // 启用批处理
      batchWindow: 500, // 500ms批处理窗口
      maxBatchSize: 10, // 最大批处理大小
      intelligentGrouping: true, // 智能分组
    },
    // 模型选择策略
    modelStrategy: {
      adaptive: true, // 自适应选择
      fallbackChain: ["u2netcloth", "u2net", "silueta"], // 降级链
      qualityThreshold: 0.85, // 质量阈值
    },
  },

  // 🎨 Skia优化配置
  skia: {
    // 渲染优化
    rendering: {
      hardwareAcceleration: true, // 硬件加速
      gpuRendering: true, // GPU渲染
      multiThreading: true, // 多线程
      memoryOptimization: true, // 内存优化
    },
    // 缓冲区优化
    bufferOptimization: {
      doubleBuffering: true, // 双缓冲
      bufferPool: true, // 缓冲池
      memoryMapping: true, // 内存映射
    },
  },
};
