/**
 * 📈 性能分析器
 */

export class PerformanceAnalyzer {
  constructor() {
    this.metrics = {
      operationTimes: new Map(),
      errorRates: new Map(),
      concurrencyLevels: new Map(),
      networkSpeeds: [],
      memoryUsage: [],
    };
    this.recommendations = [];
  }

  // 📊 记录操作性能
  recordOperation(operationType, duration, success, metadata = {}) {
    if (!this.metrics.operationTimes.has(operationType)) {
      this.metrics.operationTimes.set(operationType, []);
    }

    this.metrics.operationTimes.get(operationType).push({
      duration,
      success,
      timestamp: Date.now(),
      metadata,
    });

    // 保持最近1000条记录
    const operations = this.metrics.operationTimes.get(operationType);
    if (operations.length > 1000) {
      operations.splice(0, operations.length - 1000);
    }

    this._analyzePerformance();
  }

  // 🔍 分析性能并生成建议
  _analyzePerformance() {
    this.recommendations = [];

    for (const [operationType, operations] of this.metrics.operationTimes) {
      if (operations.length < 10) continue; // 至少需要10个样本

      const recentOperations = operations.slice(-50); // 最近50次操作
      const avgDuration =
        recentOperations.reduce((sum, op) => sum + op.duration, 0) /
        recentOperations.length;
      const successRate =
        recentOperations.filter((op) => op.success).length /
        recentOperations.length;

      // 生成建议
      if (avgDuration > 10000) {
        // 平均超过10秒
        this.recommendations.push({
          type: "timeout",
          priority: "high",
          message: `${operationType} 平均耗时过长 (${Math.round(avgDuration)}ms)`,
          suggestion: "考虑增加并发数或优化网络连接",
        });
      }

      if (successRate < 0.9) {
        // 成功率低于90%
        this.recommendations.push({
          type: "reliability",
          priority: "high",
          message: `${operationType} 成功率过低 (${(successRate * 100).toFixed(1)}%)`,
          suggestion: "检查网络状况或降低并发数",
        });
      }

      if (avgDuration < 2000 && successRate > 0.95) {
        // 快速且可靠
        this.recommendations.push({
          type: "optimization",
          priority: "medium",
          message: `${operationType} 表现良好`,
          suggestion: "可以考虑适度提升并发数",
        });
      }
    }
  }

  // 📈 获取性能报告
  getPerformanceReport() {
    const report = {
      summary: {
        totalOperations: Array.from(
          this.metrics.operationTimes.values(),
        ).reduce((sum, ops) => sum + ops.length, 0),
        averagePerformance: this._calculateAveragePerformance(),
        overallSuccessRate: this._calculateOverallSuccessRate(),
        recommendations: this.recommendations,
      },
      operationBreakdown: {},
    };

    for (const [operationType, operations] of this.metrics.operationTimes) {
      if (operations.length === 0) continue;

      const successfulOps = operations.filter((op) => op.success);
      const avgDuration =
        successfulOps.reduce((sum, op) => sum + op.duration, 0) /
          successfulOps.length || 0;
      const successRate = successfulOps.length / operations.length;

      report.operationBreakdown[operationType] = {
        totalOperations: operations.length,
        successfulOperations: successfulOps.length,
        averageDuration: Math.round(avgDuration),
        successRate: (successRate * 100).toFixed(1) + "%",
        recentTrend: this._calculateTrend(operations.slice(-20)),
      };
    }

    return report;
  }

  // 📊 计算平均性能
  _calculateAveragePerformance() {
    let totalDuration = 0;
    let totalCount = 0;

    for (const operations of this.metrics.operationTimes.values()) {
      const successfulOps = operations.filter((op) => op.success);
      totalDuration += successfulOps.reduce((sum, op) => sum + op.duration, 0);
      totalCount += successfulOps.length;
    }

    return totalCount > 0 ? Math.round(totalDuration / totalCount) : 0;
  }

  // 🎯 计算总体成功率
  _calculateOverallSuccessRate() {
    let totalSuccess = 0;
    let totalCount = 0;

    for (const operations of this.metrics.operationTimes.values()) {
      totalSuccess += operations.filter((op) => op.success).length;
      totalCount += operations.length;
    }

    return totalCount > 0
      ? ((totalSuccess / totalCount) * 100).toFixed(1) + "%"
      : "0%";
  }

  // 📈 计算趋势
  _calculateTrend(operations) {
    if (operations.length < 5) return "insufficient_data";

    const firstHalf = operations.slice(0, Math.floor(operations.length / 2));
    const secondHalf = operations.slice(Math.floor(operations.length / 2));

    const firstAvg =
      firstHalf
        .filter((op) => op.success)
        .reduce((sum, op) => sum + op.duration, 0) /
        firstHalf.filter((op) => op.success).length || 0;
    const secondAvg =
      secondHalf
        .filter((op) => op.success)
        .reduce((sum, op) => sum + op.duration, 0) /
        secondHalf.filter((op) => op.success).length || 0;

    const improvement = ((firstAvg - secondAvg) / firstAvg) * 100;

    if (improvement > 10) return "improving";
    if (improvement < -10) return "degrading";
    return "stable";
  }
}

export const performanceAnalyzerInstance = new PerformanceAnalyzer();
