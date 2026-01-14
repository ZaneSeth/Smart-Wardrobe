export const testCacheStrategy = async () => {
  const tests = [];
  const cacheTests = [
    { name: "重复请求缓存", endpoint: "/api/categories" },
    { name: "数据一致性", endpoint: "/api/clothing?limit=5" },
  ];

  for (const test of cacheTests) {
    try {
      // 第一次请求
      const start1 = Date.now();
      const response1 = await fetch(test.endpoint);
      const time1 = Date.now() - start1;

      // 第二次请求（测试缓存）
      const start2 = Date.now();
      const response2 = await fetch(test.endpoint);
      const time2 = Date.now() - start2;

      const improvement = time1 > 0 ? ((time1 - time2) / time1) * 100 : 0;

      tests.push({
        name: test.name,
        firstRequestTime: time1,
        secondRequestTime: time2,
        improvement: improvement.toFixed(1),
        cacheEffective: time2 < time1,
        rating:
          improvement > 20 ? "excellent" : improvement > 10 ? "good" : "poor",
      });
    } catch (error) {
      tests.push({
        name: test.name,
        error: error.message,
        rating: "poor",
      });
    }
  }

  return {
    tests,
    recommendations: generateCacheRecommendations(tests),
  };
};

const generateCacheRecommendations = (tests) => {
  const recommendations = [];

  const poorCache = tests.filter((t) => t.rating === "poor");
  if (poorCache.length > 0) {
    recommendations.push({
      priority: "medium",
      title: "改善缓存策略",
      description: "缓存效果不明显，建议实施更智能的缓存策略",
    });
  }

  return recommendations;
};
