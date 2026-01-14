export const calculateOverallScore = (results) => {
  let totalScore = 0;
  let testCount = 0;

  const scoreWeights = {
    databasePerformance: 25,
    responseSizeOptimization: 20,
    imageLoadingPerformance: 15,
    cacheStrategy: 15,
    paginationStrategy: 15,
    networkEfficiency: 10,
  };

  Object.entries(results).forEach(([key, result]) => {
    if (scoreWeights[key] && result.tests) {
      const categoryScore = calculateCategoryScore(result.tests);
      totalScore += (categoryScore * scoreWeights[key]) / 100;
      testCount++;
    }
  });

  return testCount > 0 ? Math.round(totalScore) : 0;
};

export const calculateCategoryScore = (tests) => {
  if (!tests.length) return 0;

  const ratings = tests.map((test) => {
    const rating = test.rating || test.efficiency || test.performance;
    switch (rating) {
      case "excellent":
        return 100;
      case "good":
        return 70;
      case "poor":
        return 30;
      default:
        return 0;
    }
  });

  return ratings.reduce((sum, score) => sum + score, 0) / ratings.length;
};
