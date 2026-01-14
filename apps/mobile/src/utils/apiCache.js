/**
 * Simple API cache utility to prevent duplicate requests
 * and improve app performance
 */

class ApiCache {
  constructor() {
    this.cache = new Map();
    this.pendingRequests = new Map();
  }

  // 生成缓存键
  generateKey(url, options = {}) {
    const method = options.method || "GET";
    const body = options.body ? JSON.stringify(options.body) : "";
    return `${method}:${url}:${body}`;
  }

  // 获取缓存数据
  get(key) {
    const cached = this.cache.get(key);
    if (!cached) return null;

    // 检查是否过期 (5分钟缓存)
    const CACHE_DURATION = 5 * 60 * 1000; // 5分钟
    if (Date.now() - cached.timestamp > CACHE_DURATION) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  }

  // 设置缓存数据
  set(key, data) {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  // 获取正在进行的请求
  getPendingRequest(key) {
    return this.pendingRequests.get(key);
  }

  // 设置正在进行的请求
  setPendingRequest(key, promise) {
    this.pendingRequests.set(key, promise);

    // 请求完成后清理
    promise.finally(() => {
      this.pendingRequests.delete(key);
    });

    return promise;
  }

  // 清除特定缓存
  clear(pattern) {
    if (pattern) {
      // 清除匹配模式的缓存
      for (const key of this.cache.keys()) {
        if (key.includes(pattern)) {
          this.cache.delete(key);
        }
      }
    } else {
      // 清除所有缓存
      this.cache.clear();
    }
  }

  // 智能 fetch 函数
  async fetch(url, options = {}) {
    const key = this.generateKey(url, options);

    // 如果是 GET 请求，先检查缓存
    if (!options.method || options.method === "GET") {
      const cached = this.get(key);
      if (cached) {
        console.log(`📋 Using cached data for ${url}`);
        return Promise.resolve(cached);
      }
    }

    // 检查是否有正在进行的相同请求
    const pendingRequest = this.getPendingRequest(key);
    if (pendingRequest) {
      console.log(`⏳ Waiting for pending request: ${url}`);
      return pendingRequest;
    }

    // 创建新请求，支持 AbortController
    console.log(`🌐 Making new request to ${url}`);
    const requestPromise = fetch(url, {
      ...options,
      signal: options.signal, // 传递 AbortController signal
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        return response.json();
      })
      .then((data) => {
        // 只缓存 GET 请求的结果
        if (!options.method || options.method === "GET") {
          this.set(key, data);
        }
        return data;
      })
      .catch((error) => {
        // 如果是 AbortError，重新抛出以便组件处理
        if (error.name === "AbortError") {
          throw error;
        }
        // 其他错误的处理
        throw new Error(`Request failed: ${error.message}`);
      });

    // 存储正在进行的请求
    this.setPendingRequest(key, requestPromise);

    return requestPromise;
  }

  // 预加载数据
  async prefetch(url, options = {}) {
    try {
      await this.fetch(url, options);
      console.log(`✅ Prefetched data for ${url}`);
    } catch (error) {
      console.log(`❌ Failed to prefetch ${url}:`, error.message);
    }
  }

  // 使缓存失效
  invalidate(pattern) {
    console.log(`🗑️ Invalidating cache for pattern: ${pattern}`);
    this.clear(pattern);
  }

  // 获取缓存统计
  getStats() {
    return {
      cacheSize: this.cache.size,
      pendingRequests: this.pendingRequests.size,
      keys: Array.from(this.cache.keys()),
    };
  }
}

// 创建全局实例
export const apiCache = new ApiCache();

// 便捷的 fetch 函数
export const cachedFetch = (url, options) => apiCache.fetch(url, options);

// 清除特定类型的缓存
export const clearClothingCache = () => apiCache.invalidate("/api/clothing");
export const clearCategoriesCache = () =>
  apiCache.invalidate("/api/categories");
export const clearOutfitsCache = () => apiCache.invalidate("/api/outfits");

// 预加载常用数据
export const preloadAppData = async () => {
  console.log("🚀 Preloading app data...");
  await Promise.all([
    apiCache.prefetch("/api/clothing"),
    apiCache.prefetch("/api/categories"),
    apiCache.prefetch("/api/outfits"),
  ]);
  console.log("✅ App data preloaded");
};

export default apiCache;
