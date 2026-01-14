import { Alert } from "react-native";

export const applyAllOptimizations = async (
  testResults,
  overallScore,
  runAdvancedDiagnosis,
  setLoading,
) => {
  if (!testResults) {
    Alert.alert("错误", "请先运行诊断");
    return;
  }

  // 🔥 收集所有需要应用的优化
  const optimizations = [];

  // 从诊断结果收集推荐的优化
  Object.values(testResults).forEach((result) => {
    if (result.recommendations) {
      result.recommendations.forEach((rec) => {
        if (rec.priority === "high" || rec.priority === "medium") {
          // 映射到实际的优化类型
          let optimizationType;
          switch (rec.title) {
            case "启用强制轻量级模式":
              optimizationType = "force_lightweight";
              break;
            case "优化数据库查询":
              optimizationType = "optimize_database_indexes";
              break;
            case "改善缓存策略":
              optimizationType = "enable_response_compression";
              break;
            case "优化分页策略":
              optimizationType = "optimize_pagination_defaults";
              break;
            case "优化图片加载":
              optimizationType = "clean_large_responses";
              break;
            default:
              return; // 跳过未知的优化类型
          }

          optimizations.push({
            type: optimizationType,
            priority: rec.priority,
            title: rec.title,
            description: rec.description,
            config: {},
          });
        }
      });
    }
  });

  // 添加标准优化项
  const standardOptimizations = [
    {
      type: "force_lightweight",
      priority: "high",
      title: "启用轻量级模式",
      config: { defaultLimit: 6, forceMode: true },
    },
    {
      type: "optimize_database_indexes",
      priority: "high",
      title: "优化数据库索引",
      config: {},
    },
    {
      type: "clean_large_responses",
      priority: "medium",
      title: "清理大响应数据",
      config: {},
    },
    {
      type: "optimize_pagination_defaults",
      priority: "medium",
      title: "优化分页策略",
      config: { defaultLimit: 6, maxLimit: 15 },
    },
  ];

  // 合并优化项（去重）
  const allOptimizations = [...optimizations];
  standardOptimizations.forEach((stdOpt) => {
    if (!allOptimizations.some((opt) => opt.type === stdOpt.type)) {
      allOptimizations.push(stdOpt);
    }
  });

  Alert.alert(
    "🚀 应用性能优化",
    `将应用以下 ${allOptimizations.length} 项优化：\n\n${allOptimizations.map((opt) => `• ${opt.title}`).join("\n")}\n\n这可能需要几分钟时间，是否继续？`,
    [
      { text: "取消", style: "cancel" },
      {
        text: "开始优化",
        onPress: async () => {
          setLoading(true);

          try {
            console.log(
              "🚀 Starting optimization application...",
              allOptimizations,
            );

            const response = await fetch("/api/performance-optimization", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                optimizations: allOptimizations,
              }),
            });

            if (!response.ok) {
              throw new Error(
                `HTTP ${response.status}: ${response.statusText}`,
              );
            }

            const result = await response.json();
            console.log("✅ Optimization result:", result);

            if (result.success) {
              // 显示优化结果
              const appliedCount =
                result.performance?.appliedOptimizations?.length || 0;
              const errorCount = result.performance?.errors?.length || 0;

              let message = `✅ 成功应用 ${appliedCount} 项优化！\n\n`;

              if (result.performance?.appliedOptimizations) {
                message += "已应用的优化：\n";
                result.performance.appliedOptimizations.forEach((opt) => {
                  message += `• ${opt}\n`;
                });
              }

              if (errorCount > 0) {
                message += `\n⚠️ ${errorCount} 项优化遇到问题：\n`;
                result.performance.errors.forEach((error) => {
                  message += `• ${error}\n`;
                });
              }

              message += `\n🎯 总耗时: ${result.performance?.totalTime || 0}ms`;
              message += "\n\n建议重新运行诊断验证优化效果。";

              Alert.alert("🎉 优化完成", message, [
                {
                  text: "重新诊断",
                  onPress: () => {
                    runAdvancedDiagnosis();
                  },
                },
                {
                  text: "确定",
                  style: "default",
                },
              ]);
            } else {
              throw new Error(result.error || "优化失败");
            }
          } catch (error) {
            console.error("❌ Optimization error:", error);
            Alert.alert(
              "优化失败",
              `优化过程中遇到错误：\n${error.message}\n\n请检查网络连接和服务器状态。`,
              [
                {
                  text: "重试",
                  onPress: () =>
                    applyAllOptimizations(
                      testResults,
                      overallScore,
                      runAdvancedDiagnosis,
                      setLoading,
                    ),
                },
                {
                  text: "取消",
                  style: "cancel",
                },
              ],
            );
          } finally {
            setLoading(false);
          }
        },
      },
    ],
  );
};
