export const testImageLoadingPerformance = async () => {
  const tests = [];

  try {
    // 获取少量衣物数据测试图片加载
    const response = await fetch("/api/clothing?limit=3&lightweight=true");
    const data = await response.json();
    const items = data.items || [];

    let validImages = 0;
    let imageLoadTimes = [];

    for (const item of items.slice(0, 3)) {
      if (item.image_url) {
        try {
          const start = Date.now();
          const imgResponse = await fetch(item.image_url, { method: "HEAD" });
          const loadTime = Date.now() - start;

          if (imgResponse.ok) {
            validImages++;
            imageLoadTimes.push(loadTime);

            // 获取图片大小信息
            const contentLength = imgResponse.headers.get("content-length");

            tests.push({
              name: `图片: ${item.name || "未命名"}`,
              url: item.image_url,
              loadTime,
              size: contentLength ? parseInt(contentLength) : null,
              sizeKB: contentLength
                ? (parseInt(contentLength) / 1024).toFixed(2)
                : "未知",
              status: "success",
              performance:
                loadTime < 500
                  ? "excellent"
                  : loadTime < 1000
                    ? "good"
                    : "poor",
            });
          }
        } catch (error) {
          tests.push({
            name: `图片: ${item.name || "未命名"}`,
            url: item.image_url,
            error: error.message,
            status: "failed",
            performance: "poor",
          });
        }
      }
    }

    const avgLoadTime =
      imageLoadTimes.length > 0
        ? imageLoadTimes.reduce((sum, time) => sum + time, 0) /
          imageLoadTimes.length
        : 0;
  } catch (error) {
    tests.push({
      name: "图片性能测试失败",
      error: error.message,
      status: "failed",
      performance: "poor",
    });
  }

  return {
    tests,
    recommendations: generateImageRecommendations(tests),
  };
};

const generateImageRecommendations = (tests) => {
  const recommendations = [];

  const slowImages = tests.filter((t) => t.loadTime > 1000);
  if (slowImages.length > 0) {
    recommendations.push({
      priority: "medium",
      title: "优化图片加载",
      description: "部分图片加载缓慢，建议压缩图片或使用CDN",
    });
  }

  return recommendations;
};
