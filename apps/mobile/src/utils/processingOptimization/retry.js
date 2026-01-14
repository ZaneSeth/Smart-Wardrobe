/**
 * 🔄 智能重试逻辑
 */

import { OPTIMIZATION_CONFIG } from "./config";

/**
 * 检查错误是否可重试
 * @param {Error} error - 错误对象
 * @returns {boolean} 是否可重试
 */
export function isRetryableError(error) {
  const errorMessage = error.message.toLowerCase();
  return OPTIMIZATION_CONFIG.retry.retryableErrors.some((retryableError) =>
    errorMessage.includes(retryableError.toLowerCase()),
  );
}

/**
 * 计算重试延迟（指数退避）
 * @param {number} attemptNumber - 当前尝试次数（从1开始）
 * @returns {number} 延迟时间（毫秒）
 */
export function calculateRetryDelay(attemptNumber) {
  const { initialDelay, maxDelay, backoffMultiplier } =
    OPTIMIZATION_CONFIG.retry;

  // 指数退避 + 随机抖动
  const exponentialDelay =
    initialDelay * Math.pow(backoffMultiplier, attemptNumber - 1);
  const jitter = Math.random() * 1000; // 0-1秒随机抖动，避免雷鸣群效应

  return Math.min(exponentialDelay + jitter, maxDelay);
}

/**
 * 执行带智能重试的异步操作
 * @param {Function} operation - 要执行的异步操作
 * @param {Object} options - 选项
 * @param {string} options.operationName - 操作名称（用于日志）
 * @param {number} options.maxAttempts - 最大尝试次数
 * @param {Function} options.onRetry - 重试回调 (attemptNumber, error) => void
 * @returns {Promise} 操作结果
 */
export async function retryWithBackoff(operation, options = {}) {
  const {
    operationName = "Operation",
    maxAttempts = OPTIMIZATION_CONFIG.retry.maxAttempts,
    onRetry = null,
  } = options;

  let lastError = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      console.log(`🔄 ${operationName} - Attempt ${attempt}/${maxAttempts}`);
      const result = await operation();

      if (attempt > 1) {
        console.log(`✅ ${operationName} succeeded after ${attempt} attempts`);
      }

      return result;
    } catch (error) {
      lastError = error;
      console.error(
        `❌ ${operationName} - Attempt ${attempt} failed:`,
        error.message,
      );

      // 检查是否应该重试
      if (attempt >= maxAttempts) {
        console.error(`🛑 ${operationName} - Max attempts reached`);
        break;
      }

      if (!isRetryableError(error)) {
        console.log(
          `🚫 ${operationName} - Error not retryable: ${error.message}`,
        );
        throw error; // 不可重试的错误直接抛出
      }

      // 计算延迟并等待
      const delay = calculateRetryDelay(attempt);
      console.log(
        `⏳ ${operationName} - Retrying in ${Math.round(delay)}ms...`,
      );

      if (onRetry) {
        onRetry(attempt, error, delay);
      }

      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  // 所有重试都失败了
  throw new Error(
    `${operationName} 失败（尝试了${maxAttempts}次）: ${lastError.message}`,
  );
}
