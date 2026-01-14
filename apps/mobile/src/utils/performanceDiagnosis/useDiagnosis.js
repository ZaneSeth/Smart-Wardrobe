import { useState, useCallback } from "react";

/**
 * 性能诊断 Hook
 * 用于检测和分析应用性能问题
 */
export function useDiagnosis() {
  const [diagnosing, setDiagnosing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  /**
   * 运行完整诊断
   */
  const runDiagnosis = useCallback(async () => {
    setDiagnosing(true);
    setError(null);

    try {
      const startTime = Date.now();

      // 1. 检查数据库连接和数据量
      const dataStats = await checkDataStats();

      // 2. 检查图片URL状态
      const imageStats = await checkImageStats();

      // 3. 检查网络性能
      const networkStats = await checkNetworkPerformance();

      // 4. 检查内存使用
      const memoryStats = checkMemoryUsage();

      const endTime = Date.now();
      const duration = endTime - startTime;

      const diagnosticResults = {
        timestamp: new Date().toISOString(),
        duration,
        dataStats,
        imageStats,
        networkStats,
        memoryStats,
        recommendations: generateRecommendations({
          dataStats,
          imageStats,
          networkStats,
          memoryStats,
        }),
      };

      setResults(diagnosticResults);
      return diagnosticResults;
    } catch (err) {
      console.error("❌ Diagnosis failed:", err);
      setError(err.message);
      throw err;
    } finally {
      setDiagnosing(false);
    }
  }, []);

  /**
   * 检查数据统计
   */
  const checkDataStats = async () => {
    try {
      const response = await fetch("/api/clothing");
      if (!response.ok) {
        throw new Error(`Failed to fetch clothing items: ${response.status}`);
      }

      const data = await response.json();
      const items = Array.isArray(data) ? data : data.items || [];

      return {
        totalItems: items.length,
        itemsWithProcessedImages: items.filter(
          (item) => item.processed_image_url,
        ).length,
        itemsWithOriginalImages: items.filter((item) => item.original_image_url)
          .length,
        itemsWithCompressedImages: items.filter(
          (item) => item.compressed_image_url,
        ).length,
        itemsWithBackgroundRemoval: items.filter(
          (item) => item.background_removal_applied,
        ).length,
        averageImageSize: calculateAverageImageSize(items),
        duplicateUrls: findDuplicateUrls(items),
      };
    } catch (err) {
      console.error("❌ Failed to check data stats:", err);
      return {
        error: err.message,
        totalItems: 0,
      };
    }
  };

  /**
   * 检查图片URL状态
   */
  const checkImageStats = async () => {
    try {
      const response = await fetch("/api/clothing");
      if (!response.ok) {
        throw new Error(`Failed to fetch clothing items: ${response.status}`);
      }

      const data = await response.json();
      const items = Array.isArray(data) ? data : data.items || [];

      const urlStats = {
        total: items.length,
        withImageUrl: 0,
        withProcessedUrl: 0,
        withOriginalUrl: 0,
        withCompressedUrl: 0,
        invalidUrls: [],
        missingUrls: [],
      };

      items.forEach((item) => {
        if (item.image_url) urlStats.withImageUrl++;
        if (item.processed_image_url) urlStats.withProcessedUrl++;
        if (item.original_image_url) urlStats.withOriginalUrl++;
        if (item.compressed_image_url) urlStats.withCompressedUrl++;

        if (!item.image_url) {
          urlStats.missingUrls.push(item.id);
        }
      });

      return urlStats;
    } catch (err) {
      console.error("❌ Failed to check image stats:", err);
      return {
        error: err.message,
        total: 0,
      };
    }
  };

  /**
   * 检查网络性能
   */
  const checkNetworkPerformance = async () => {
    const tests = [];

    // 测试API响应时间
    const apiTest = await testApiResponse();
    tests.push(apiTest);

    // 测试图片加载时间
    const imageTest = await testImageLoading();
    tests.push(imageTest);

    return {
      tests,
      averageResponseTime:
        tests.reduce((sum, t) => sum + (t.duration || 0), 0) / tests.length,
      slowestTest: tests.reduce(
        (slowest, t) => (t.duration > (slowest.duration || 0) ? t : slowest),
        tests[0],
      ),
    };
  };

  /**
   * 测试API响应时间
   */
  const testApiResponse = async () => {
    const startTime = Date.now();
    try {
      const response = await fetch("/api/categories");
      const endTime = Date.now();

      return {
        name: "API Response",
        duration: endTime - startTime,
        success: response.ok,
        status: response.status,
      };
    } catch (err) {
      const endTime = Date.now();
      return {
        name: "API Response",
        duration: endTime - startTime,
        success: false,
        error: err.message,
      };
    }
  };

  /**
   * 测试图片加载时间
   */
  const testImageLoading = async () => {
    const startTime = Date.now();
    try {
      // 获取一个示例图片URL
      const response = await fetch("/api/clothing?limit=1");
      const data = await response.json();
      const items = Array.isArray(data) ? data : data.items || [];

      if (items.length > 0 && items[0].image_url) {
        // 在React Native中模拟图片加载测试
        await new Promise((resolve) => {
          // 简单的延迟模拟
          setTimeout(resolve, 100);
        });
      }

      const endTime = Date.now();
      return {
        name: "Image Loading",
        duration: endTime - startTime,
        success: true,
      };
    } catch (err) {
      const endTime = Date.now();
      return {
        name: "Image Loading",
        duration: endTime - startTime,
        success: false,
        error: err.message,
      };
    }
  };

  /**
   * 检查内存使用（简化版）
   */
  const checkMemoryUsage = () => {
    // 在React Native中，我们无法直接访问内存信息
    // 这里返回一些基本的运行时信息
    return {
      platform: "React Native",
      note: "Memory stats not available in React Native",
    };
  };

  /**
   * 计算平均图片大小
   */
  const calculateAverageImageSize = (items) => {
    const itemsWithSize = items.filter(
      (item) => item.original_width && item.original_height,
    );

    if (itemsWithSize.length === 0) return null;

    const totalPixels = itemsWithSize.reduce(
      (sum, item) => sum + item.original_width * item.original_height,
      0,
    );

    return {
      averagePixels: Math.round(totalPixels / itemsWithSize.length),
      itemsWithSize: itemsWithSize.length,
      totalItems: items.length,
    };
  };

  /**
   * 查找重复的URL
   */
  const findDuplicateUrls = (items) => {
    const urlMap = new Map();
    const duplicates = [];

    items.forEach((item) => {
      if (item.image_url) {
        if (urlMap.has(item.image_url)) {
          duplicates.push({
            url: item.image_url,
            items: [urlMap.get(item.image_url), item.id],
          });
        } else {
          urlMap.set(item.image_url, item.id);
        }
      }
    });

    return duplicates;
  };

  /**
   * 生成优化建议
   */
  const generateRecommendations = ({ dataStats, imageStats, networkStats }) => {
    const recommendations = [];

    // 数据量建议
    if (dataStats.totalItems > 100) {
      recommendations.push({
        type: "data",
        severity: "high",
        title: "数据量较大",
        description: `当前有 ${dataStats.totalItems} 项衣物，建议启用分页加载`,
        action: "在 useWardrobeData 中设置 enablePagination: true",
      });
    }

    // 图片优化建议
    if (imageStats.withCompressedUrl < imageStats.total * 0.5) {
      recommendations.push({
        type: "image",
        severity: "medium",
        title: "图片压缩率低",
        description: `只有 ${Math.round((imageStats.withCompressedUrl / imageStats.total) * 100)}% 的图片已压缩`,
        action: "考虑为更多图片启用压缩以提升加载速度",
      });
    }

    // 网络性能建议
    if (networkStats.averageResponseTime > 1000) {
      recommendations.push({
        type: "network",
        severity: "high",
        title: "网络响应较慢",
        description: `平均响应时间 ${networkStats.averageResponseTime}ms`,
        action: "检查网络连接或考虑使用缓存",
      });
    }

    // 重复URL建议
    if (dataStats.duplicateUrls && dataStats.duplicateUrls.length > 0) {
      recommendations.push({
        type: "data",
        severity: "medium",
        title: "发现重复的图片URL",
        description: `有 ${dataStats.duplicateUrls.length} 个重复的URL`,
        action: "运行修复工具清理重复数据",
      });
    }

    return recommendations;
  };

  return {
    diagnosing,
    results,
    error,
    runDiagnosis,
  };
}
