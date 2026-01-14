export const testNetworkEfficiency = async () => {
  const tests = [];

  try {
    // 测试并发请求效率
    const concurrentStart = Date.now();
    const concurrentPromises = [
      fetch("/api/categories"),
      fetch("/api/clothing?limit=5&lightweight=true"),
    ];

    await Promise.all(concurrentPromises);
    const concurrentTime = Date.now() - concurrentStart;

    // 测试串行请求对比
    const serialStart = Date.now();
    await fetch("/api/categories");
    await fetch("/api/clothing?limit=5&lightweight=true");
    const serialTime = Date.now() - serialStart;

    const efficiency =
      serialTime > 0 ? ((serialTime - concurrentTime) / serialTime) * 100 : 0;

    tests.push({
      name: "并发请求效率",
      concurrentTime,
      serialTime,
      improvement: efficiency.toFixed(1),
      rating: efficiency > 30 ? "excellent" : efficiency > 15 ? "good" : "poor",
    });
  } catch (error) {
    tests.push({
      name: "网络效率测试",
      error: error.message,
      rating: "poor",
    });
  }

  return {
    tests,
    recommendations: generateNetworkRecommendations(tests),
  };
};

const generateNetworkRecommendations = (tests) => {
  const recommendations = [];

  const lowEfficiency = tests.filter((t) => t.rating === "poor");
  if (lowEfficiency.length > 0) {
    recommendations.push({
      priority: "medium",
      title: "优化网络请求",
      description: "并发请求效率较低，建议优化请求策略",
    });
  }

  return recommendations;
};
