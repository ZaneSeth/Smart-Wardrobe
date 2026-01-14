/**
 * 🚀 数据库查询缓存系统
 *
 * 用于缓存频繁的数据库查询结果，减少数据库负载
 */

class QueryCache {
  constructor() {
    this.cache = new Map();
    this.CACHE_EXPIRY = 2 * 60 * 1000; // 2分钟缓存
    this.MAX_CACHE_SIZE = 100; // 最多缓存100个查询
  }

  /**
   * 生成缓存键
   */
  generateKey(query, params = []) {
    const paramStr = JSON.stringify(params);
    return `${query}::${paramStr}`;
  }

  /**
   * 获取缓存数据
   */
  get(query, params = []) {
    const key = this.generateKey(query, params);
    const cached = this.cache.get(key);

    if (!cached) {
      return null;
    }

    // 检查是否过期
    const age = Date.now() - cached.timestamp;
    if (age > this.CACHE_EXPIRY) {
      this.cache.delete(key);
      return null;
    }

    console.log(
      `✅ Cache hit: ${key.substring(0, 50)}... (age: ${Math.round(age / 1000)}s)`,
    );
    return cached.data;
  }

  /**
   * 设置缓存数据
   */
  set(query, params = [], data) {
    // 如果缓存已满，删除最旧的
    if (this.cache.size >= this.MAX_CACHE_SIZE) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }

    const key = this.generateKey(query, params);
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });

    console.log(
      `💾 Cache set: ${key.substring(0, 50)}... (size: ${this.cache.size})`,
    );
  }

  /**
   * 清除特定查询的缓存
   */
  invalidate(pattern) {
    let deletedCount = 0;
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        this.cache.delete(key);
        deletedCount++;
      }
    }
    if (deletedCount > 0) {
      console.log(
        `🗑️ Invalidated ${deletedCount} cache entries matching: ${pattern}`,
      );
    }
  }

  /**
   * 清除所有缓存
   */
  clear() {
    const size = this.cache.size;
    this.cache.clear();
    console.log(`🗑️ Cleared all cache (${size} entries)`);
  }

  /**
   * 获取缓存统计
   */
  getStats() {
    return {
      size: this.cache.size,
      maxSize: this.MAX_CACHE_SIZE,
      expiry: this.CACHE_EXPIRY,
      entries: Array.from(this.cache.entries()).map(([key, value]) => ({
        key: key.substring(0, 50) + "...",
        age: Math.round((Date.now() - value.timestamp) / 1000) + "s",
      })),
    };
  }
}

// 全局单例
const queryCache = new QueryCache();

export default queryCache;
