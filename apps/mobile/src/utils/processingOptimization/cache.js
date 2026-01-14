/**
 * 💾 高级缓存系统
 */

import { OPTIMIZATION_CONFIG } from "./config";

export class IntelligentCache {
  constructor(config = {}) {
    this.config = {
      maxSize: config.maxSize || 50 * 1024 * 1024, // 50MB
      ttl: config.ttl || 3600000, // 1小时
      maxEntries: config.maxEntries || 1000,
      compression: config.compression || false,
      ...config,
    };
    this.cache = new Map();
    this.accessTimes = new Map();
    this.hitCounts = new Map();
    this.stats = {
      hits: 0,
      misses: 0,
      evictions: 0,
      totalRequests: 0,
    };
  }

  // 🎯 智能缓存键生成
  generateKey(data) {
    if (typeof data === "string") return data;
    return JSON.stringify(data, Object.keys(data).sort());
  }

  // 📥 设置缓存
  set(key, value, customTTL = null) {
    const cacheKey = this.generateKey(key);
    const ttl = customTTL || this.config.ttl;
    const expiry = Date.now() + ttl;

    this.cache.set(cacheKey, {
      value,
      expiry,
      size: JSON.stringify(value).length,
      created: Date.now(),
    });

    this.accessTimes.set(cacheKey, Date.now());
    this.hitCounts.set(cacheKey, 0);

    this._evictIfNeeded();
  }

  // 📤 获取缓存
  get(key) {
    const cacheKey = this.generateKey(key);
    const entry = this.cache.get(cacheKey);

    this.stats.totalRequests++;

    if (!entry || Date.now() > entry.expiry) {
      this.cache.delete(cacheKey);
      this.accessTimes.delete(cacheKey);
      this.hitCounts.delete(cacheKey);
      this.stats.misses++;
      return null;
    }

    // 更新访问时间和命中次数
    this.accessTimes.set(cacheKey, Date.now());
    this.hitCounts.set(cacheKey, (this.hitCounts.get(cacheKey) || 0) + 1);
    this.stats.hits++;

    return entry.value;
  }

  // 🗑️ 智能淘汰策略（LRU + 访问频率）
  _evictIfNeeded() {
    if (this.cache.size <= this.config.maxEntries) return;

    // 计算每个条目的分数（越低越容易被淘汰）
    const scores = new Map();
    for (const [key] of this.cache) {
      const accessTime = this.accessTimes.get(key) || 0;
      const hitCount = this.hitCounts.get(key) || 0;
      const timeSinceAccess = Date.now() - accessTime;

      // 分数：访问频率权重70%，时间权重30%
      const score = hitCount * 0.7 - (timeSinceAccess * 0.3) / 1000;
      scores.set(key, score);
    }

    // 按分数排序，删除分数最低的条目
    const sortedEntries = Array.from(scores.entries()).sort(
      (a, b) => a[1] - b[1],
    );

    const toEvict = Math.ceil(this.config.maxEntries * 0.1); // 淘汰10%
    for (let i = 0; i < toEvict; i++) {
      if (sortedEntries[i]) {
        const [key] = sortedEntries[i];
        this.cache.delete(key);
        this.accessTimes.delete(key);
        this.hitCounts.delete(key);
        this.stats.evictions++;
      }
    }
  }

  // 📊 获取缓存统计
  getStats() {
    const hitRate =
      this.stats.totalRequests > 0
        ? ((this.stats.hits / this.stats.totalRequests) * 100).toFixed(2)
        : 0;

    return {
      ...this.stats,
      hitRate: `${hitRate}%`,
      cacheSize: this.cache.size,
      memoryUsage: Array.from(this.cache.values()).reduce(
        (total, entry) => total + entry.size,
        0,
      ),
    };
  }

  // 🔄 清除过期缓存
  cleanup() {
    const now = Date.now();
    for (const [key, entry] of this.cache) {
      if (now > entry.expiry) {
        this.cache.delete(key);
        this.accessTimes.delete(key);
        this.hitCounts.delete(key);
      }
    }
  }
}

// 创建全局缓存实例
export const cacheInstances = {
  images: new IntelligentCache(OPTIMIZATION_CONFIG.caching.imageCache),
  aiResults: new IntelligentCache(OPTIMIZATION_CONFIG.caching.aiResultCache),
  backgroundRemoval: new IntelligentCache(
    OPTIMIZATION_CONFIG.caching.backgroundRemovalCache,
  ),
};
