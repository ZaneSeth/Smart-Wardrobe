export const testResponseSizeOptimization = async () => {
  const tests = [];

  try {
    // 对比不同查询模式的响应大小
    const modes = [
      { name: "轻量级模式", params: "limit=10&lightweight=true" },
      { name: "标准模式", params: "limit=10&lightweight=false" },
      { name: "无分页模式", params: "" },
    ];

    for (const mode of modes) {
      try {
        const start = Date.now();
        const response = await fetch(`/api/clothing?${mode.params}`);
        const data = await response.json();
        const responseTime = Date.now() - start;
        const responseSize = JSON.stringify(data).length;

        tests.push({
          mode: mode.name,
          responseTime,
          responseSize,
          responseSizeKB: (responseSize / 1024).toFixed(2),
          itemCount: data.items?.length || 0,
          bytesPerItem: data.items?.length
            ? responseSize / data.items.length
            : 0,
          status: response.ok,
          efficiency:
            responseSize < 50000
              ? "excellent"
              : responseSize < 100000
                ? "good"
                : "poor",
        });
      } catch (error) {
        tests.push({
          mode: mode.name,
          error: error.message,
          status: false,
          efficiency: "poor",
        });
      }
    }
  } catch (error) {
    console.error("Response size test error:", error);
  }

  return {
    tests,
    recommendations: generateResponseSizeRecommendations(tests),
  };
};

const generateResponseSizeRecommendations = (tests) => {
  const recommendations = [];

  const largeSizeTests = tests.filter((t) => t.responseSize > 100000);
  if (largeSizeTests.length > 0) {
    recommendations.push({
      priority: "high",
      title: "启用强制轻量级模式",
      description: "响应过大，建议默认使用轻量级模式减少数据传输",
    });
  }

  return recommendations;
};
