/**
 * ⚡ 超时管理和智能计算
 */

import { OPTIMIZATION_CONFIG } from "./config";

/**
 * 💡 智能超时计算（考虑更多因素）
 */
export function calculateDynamicTimeout(operationType, options = {}) {
  const {
    fileSize = 0,
    imageWidth = 0,
    imageHeight = 0,
    backgroundRemoval = false,
    networkSpeed = 100, // Mbps
    serverLoad = 0.5, // 0-1
    concurrentRequests = 1,
    historicalAvgTime = null,
  } = options;

  // 获取基础超时
  const baseTimeout = OPTIMIZATION_CONFIG.timeout.base[operationType] || 10000;

  // 🚀 智能调整因子
  let adjustmentFactor = 1.0;

  // 文件大小影响（优化计算）
  if (fileSize > OPTIMIZATION_CONFIG.timeout.largeFileThreshold) {
    adjustmentFactor *= 1.2; // 大文件适度增加
  }

  // 网络速度影响
  if (networkSpeed < 50) {
    adjustmentFactor *= 1.3; // 慢网络增加超时
  } else if (networkSpeed > 200) {
    adjustmentFactor *= 0.8; // 快网络减少超时
  }

  // 服务器负载影响
  adjustmentFactor *= 1 + serverLoad * 0.3;

  // 并发请求影响
  adjustmentFactor *= 1 + concurrentRequests * 0.02;

  // 历史数据优化
  if (historicalAvgTime && historicalAvgTime > 0) {
    const historicalFactor = Math.min(historicalAvgTime / baseTimeout, 2.0);
    adjustmentFactor = (adjustmentFactor + historicalFactor) / 2;
  }

  const finalTimeout = Math.round(baseTimeout * adjustmentFactor);

  // 智能边界控制
  const minTimeout = OPTIMIZATION_CONFIG.timeout.adaptive.minTimeout;
  const maxTimeout = OPTIMIZATION_CONFIG.timeout.adaptive.maxTimeout;

  return Math.max(Math.min(finalTimeout, maxTimeout), minTimeout);
}

/**
 * 创建带超时的fetch请求
 * @param {string} url - 请求URL
 * @param {Object} options - fetch选项
 * @param {number} timeout - 超时时间（毫秒）
 * @returns {Promise} fetch Promise
 */
export async function fetchWithTimeout(url, options = {}, timeout) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
    console.log(`⏰ Request timeout after ${timeout}ms: ${url}`);
  }, timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === "AbortError") {
      throw new Error(`请求超时 (${Math.round(timeout / 1000)}秒)`);
    }
    throw error;
  }
}
