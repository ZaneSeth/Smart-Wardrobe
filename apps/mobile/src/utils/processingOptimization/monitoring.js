/**
 * 📊 性能监控
 */

/**
 * 性能监控包装器
 * @param {string} operationName - 操作名称
 * @param {Function} operation - 要监控的操作
 * @returns {Promise} 操作结果
 */
export async function monitorPerformance(operationName, operation) {
  const startTime = Date.now();
  const startMemory = performance.memory?.usedJSHeapSize || 0;

  try {
    const result = await operation();
    const duration = Date.now() - startTime;
    const memoryUsed = (performance.memory?.usedJSHeapSize || 0) - startMemory;

    console.log(`⏱️ ${operationName} completed in ${duration}ms`);
    if (memoryUsed > 0) {
      console.log(
        `💾 ${operationName} used ${(memoryUsed / 1024 / 1024).toFixed(2)}MB memory`,
      );
    }

    return result;
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(
      `❌ ${operationName} failed after ${duration}ms:`,
      error.message,
    );
    throw error;
  }
}
