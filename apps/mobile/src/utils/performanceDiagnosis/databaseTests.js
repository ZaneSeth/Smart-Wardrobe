export const testDatabasePerformance = async () => {
  const tests = [];

  try {
    // 测试简单查询响应时间
    const start1 = Date.now();
    const categoriesResponse = await fetch("/api/categories");
    const time1 = Date.now() - start1;
    tests.push({
      name: "简单查询 (分类)",
      responseTime: time1,
      status: categoriesResponse.ok,
      rating: time1 < 100 ? "excellent" : time1 < 300 ? "good" : "poor",
    });

    // 测试轻量级数据查询
    const start2 = Date.now();
    const lightResponse = await fetch("/api/clothing?limit=5&lightweight=true");
    const lightData = await lightResponse.json();
    const time2 = Date.now() - start2;
    tests.push({
      name: "轻量级查询 (5项)",
      responseTime: time2,
      responseSize: JSON.stringify(lightData).length,
      status: lightResponse.ok,
      rating: time2 < 200 ? "excellent" : time2 < 500 ? "good" : "poor",
    });

    // 测试标准分页查询
    const start3 = Date.now();
    const standardResponse = await fetch("/api/clothing?limit=10&page=1");
    const standardData = await standardResponse.json();
    const time3 = Date.now() - start3;
    tests.push({
      name: "标准分页查询 (10项)",
      responseTime: time3,
      responseSize: JSON.stringify(standardData).length,
      status: standardResponse.ok,
      rating: time3 < 300 ? "excellent" : time3 < 600 ? "good" : "poor",
    });
  } catch (error) {
    tests.push({
      name: "数据库测试失败",
      error: error.message,
      status: false,
      rating: "poor",
    });
  }

  const avgResponseTime =
    tests
      .filter((t) => t.responseTime)
      .reduce((sum, t) => sum + t.responseTime, 0) /
    tests.filter((t) => t.responseTime).length;

  return {
    tests,
    avgResponseTime,
    overallRating:
      avgResponseTime < 200
        ? "excellent"
        : avgResponseTime < 400
          ? "good"
          : "poor",
    recommendations: generateDBRecommendations(tests, avgResponseTime),
  };
};

const generateDBRecommendations = (tests, avgTime) => {
  const recommendations = [];

  if (avgTime > 400) {
    recommendations.push({
      priority: "high",
      title: "优化数据库查询",
      description: "平均响应时间过长，建议添加数据库索引和查询优化",
    });
  }

  const failedTests = tests.filter((t) => !t.status);
  if (failedTests.length > 0) {
    recommendations.push({
      priority: "high",
      title: "修复数据库连接问题",
      description: "部分查询失败，需要检查数据库连接和配置",
    });
  }

  return recommendations;
};
