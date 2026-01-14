export const testPaginationStrategy = async () => {
  const tests = [];
  const strategies = [
    { name: "小页面 (5项)", limit: 5 },
    { name: "中页面 (10项)", limit: 10 },
    { name: "大页面 (20项)", limit: 20 },
  ];

  for (const strategy of strategies) {
    try {
      const start = Date.now();
      const response = await fetch(
        `/api/clothing?limit=${strategy.limit}&page=1&lightweight=true`,
      );
      const data = await response.json();
      const responseTime = Date.now() - start;
      const responseSize = JSON.stringify(data).length;

      tests.push({
        strategy: strategy.name,
        limit: strategy.limit,
        responseTime,
        responseSize,
        responseSizeKB: (responseSize / 1024).toFixed(2),
        itemCount: data.items?.length || 0,
        efficiency:
          responseTime < 300 && responseSize < 30000
            ? "excellent"
            : responseTime < 500 && responseSize < 50000
              ? "good"
              : "poor",
        status: response.ok,
      });
    } catch (error) {
      tests.push({
        strategy: strategy.name,
        error: error.message,
        efficiency: "poor",
        status: false,
      });
    }
  }

  return {
    tests,
    recommendations: generatePaginationRecommendations(tests),
  };
};

const generatePaginationRecommendations = (tests) => {
  const recommendations = [];

  const bestStrategy = tests
    .filter((t) => t.efficiency !== "poor")
    .sort((a, b) => a.responseTime - b.responseTime)[0];

  if (bestStrategy) {
    recommendations.push({
      priority: "medium",
      title: `优化分页策略`,
      description: `建议使用${bestStrategy.strategy}以获得最佳性能`,
    });
  }

  return recommendations;
};
