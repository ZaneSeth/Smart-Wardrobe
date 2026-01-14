/**
 * 🚀 Replicate API优化器
 */

import { OPTIMIZATION_CONFIG } from "./config";

export class ReplicateOptimizer {
  constructor() {
    this.isWarmedUp = false;
    this.connectionPool = [];
    this.queue = [];
    this.processing = false;
    this.stats = {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      avgResponseTime: 0,
      warmupTime: 0,
    };
  }

  // 🚀 Replicate API预热
  async warmupAPI() {
    if (this.isWarmedUp) return;

    console.log("🚀 开始Replicate API预热...");
    const warmupStart = Date.now();

    try {
      // 并发预热多个连接
      const warmupPromises = Array.from(
        { length: OPTIMIZATION_CONFIG.replicate.warmup.connectionPrewarm },
        async (_, index) => {
          try {
            console.log(`🔥 预热连接 ${index + 1}...`);

            // 发送轻量级测试请求
            const testResponse = await fetch(
              "/api/clothing/background-removal",
              {
                method: "GET",
                timeout: 5000,
              },
            );

            console.log(`✅ 连接 ${index + 1} 预热成功`);
            return true;
          } catch (error) {
            console.warn(`⚠️ 连接 ${index + 1} 预热失败:`, error.message);
            return false;
          }
        },
      );

      const results = await Promise.allSettled(warmupPromises);
      const successfulConnections = results.filter(
        (result) => result.status === "fulfilled" && result.value === true,
      ).length;

      this.stats.warmupTime = Date.now() - warmupStart;
      this.isWarmedUp = true;

      console.log(
        `✅ Replicate API预热完成: ${successfulConnections}/${OPTIMIZATION_CONFIG.replicate.warmup.connectionPrewarm} 连接成功`,
      );
      console.log(`⏱️ 预热耗时: ${this.stats.warmupTime}ms`);
    } catch (error) {
      console.error("❌ Replicate API预热失败:", error);
    }
  }

  // 🎯 智能批处理队列
  async addToQueue(request) {
    return new Promise((resolve, reject) => {
      const queueItem = {
        request,
        resolve,
        reject,
        addedAt: Date.now(),
        priority: this._calculatePriority(request),
      };

      this.queue.push(queueItem);
      this.queue.sort((a, b) => b.priority - a.priority); // 高优先级优先

      if (!this.processing) {
        this._processQueue();
      }
    });
  }

  // 🧮 计算请求优先级
  _calculatePriority(request) {
    let priority = 5; // 基础优先级

    // 小文件优先级更高
    if (request.fileSize && request.fileSize < 1024 * 1024) {
      // < 1MB
      priority += 2;
    }

    // 简单操作优先级更高
    if (request.operationType === "upload") {
      priority += 1;
    }

    // 缓存命中优先级更高
    if (request.cacheHit) {
      priority += 3;
    }

    return priority;
  }

  // ⚡ 处理队列
  async _processQueue() {
    if (this.processing || this.queue.length === 0) return;

    this.processing = true;
    console.log(`📦 开始处理队列: ${this.queue.length} 个待处理项目`);

    try {
      while (this.queue.length > 0) {
        // 获取批次大小
        const batchSize = Math.min(
          this.queue.length,
          OPTIMIZATION_CONFIG.replicate.batchOptimization.maxBatchSize,
        );

        const batch = this.queue.splice(0, batchSize);
        console.log(`🔄 处理批次: ${batchSize} 项目`);

        // 并发处理批次
        const batchPromises = batch.map(async (queueItem) => {
          try {
            const startTime = Date.now();
            // 这里应该调用实际的处理函数
            // const result = await this._processRequest(queueItem.request);
            const result = { success: true }; // 模拟结果

            const responseTime = Date.now() - startTime;
            this._updateStats(true, responseTime);

            queueItem.resolve(result);
          } catch (error) {
            this._updateStats(false, 0);
            queueItem.reject(error);
          }
        });

        await Promise.all(batchPromises);

        // 批次间延迟
        if (this.queue.length > 0) {
          await new Promise((resolve) =>
            setTimeout(
              resolve,
              OPTIMIZATION_CONFIG.replicate.batchOptimization.batchWindow,
            ),
          );
        }
      }
    } finally {
      this.processing = false;
      console.log("✅ 队列处理完成");
    }
  }

  // 📊 更新统计信息
  _updateStats(success, responseTime) {
    this.stats.totalRequests++;
    if (success) {
      this.stats.successfulRequests++;
      // 更新平均响应时间
      this.stats.avgResponseTime =
        (this.stats.avgResponseTime * (this.stats.successfulRequests - 1) +
          responseTime) /
        this.stats.successfulRequests;
    } else {
      this.stats.failedRequests++;
    }
  }

  // 📈 获取统计信息
  getStats() {
    return {
      ...this.stats,
      successRate:
        this.stats.totalRequests > 0
          ? (
              (this.stats.successfulRequests / this.stats.totalRequests) *
              100
            ).toFixed(2) + "%"
          : "0%",
      isWarmedUp: this.isWarmedUp,
      queueLength: this.queue.length,
      isProcessing: this.processing,
    };
  }
}

export const replicateOptimizerInstance = new ReplicateOptimizer();
