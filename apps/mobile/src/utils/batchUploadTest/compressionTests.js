import { Alert } from "react-native";
import { testBase64Conversion } from "../uploadDiagnostics";

export async function testMultipleCompressions(
  selectedImages,
  addLog,
  setLoading,
) {
  if (selectedImages.length === 0) {
    Alert.alert("提示", "请先选择测试图片");
    return;
  }

  setLoading(true);
  const testImage = selectedImages[0];
  addLog("🔬 开始多级压缩测试...", "info");

  const compressionLevels = [0.8, 0.5, 0.3, 0.2, 0.1];
  const results = [];

  for (const quality of compressionLevels) {
    try {
      addLog(`\n📝 测试压缩质量: ${quality}`, "info");

      const conversionResult = await testBase64Conversion(
        testImage.uri,
        quality,
      );

      if (conversionResult.success) {
        const result = {
          quality,
          sizeKB: conversionResult.sizeKB,
          duration: conversionResult.duration,
          canUpload: conversionResult.sizeKB < 2000,
        };

        results.push(result);

        addLog(`   文件大小: ${result.sizeKB}KB`, "info");
        addLog(`   转换耗时: ${result.duration}ms`, "info");
        addLog(
          `   可上传: ${result.canUpload ? "✅" : "❌"}`,
          result.canUpload ? "success" : "error",
        );
      }
    } catch (error) {
      addLog(`❌ 质量${quality}测试失败: ${error.message}`, "error");
    }
  }

  addLog("\n📊 压缩测试总结:", "info");
  const bestOption =
    results.find((r) => r.canUpload) || results[results.length - 1];

  results.forEach((result) => {
    const status = result.canUpload ? "✅可用" : "❌太大";
    addLog(
      `   质量${result.quality}: ${result.sizeKB}KB ${status}`,
      result.canUpload ? "success" : "error",
    );
  });

  if (bestOption) {
    addLog(
      `\n💡 推荐使用质量: ${bestOption.quality} (${bestOption.sizeKB}KB)`,
      "success",
    );
  }

  setLoading(false);
}

export async function testRealCompressionStrategies(
  selectedImages,
  addLog,
  setLoading,
  setTestResults,
) {
  if (selectedImages.length === 0) {
    Alert.alert("提示", "请先选择测试图片");
    return;
  }

  setLoading(true);
  const testImage = selectedImages[0];
  addLog("🚀 开始真实压缩策略对比测试...", "info");
  addLog("📊 这将完全模拟实际应用中的多层压缩逻辑", "info");

  const strategies = [
    {
      name: "原图保真模式",
      strategy: "original-preserve",
      description: "8MB限制，PNG保真，适用于原图存储",
    },
    {
      name: "原图备用压缩",
      strategy: "original-backup",
      description: "2MB限制，JPEG压缩，原图过大时的备用策略",
    },
    {
      name: "抠图适度压缩",
      strategy: "background-removal-moderate",
      description: "512KB限制，适度压缩，抠图的合理策略",
    },
    {
      name: "抠图极度压缩",
      strategy: "background-removal-ultra",
      description: "128KB限制，极度压缩，当前抠图实际使用策略",
    },
  ];

  const strategyResults = [];

  for (const strategyConfig of strategies) {
    try {
      addLog(`\n🔬 测试策略: ${strategyConfig.name}`, "info");
      addLog(`📝 说明: ${strategyConfig.description}`, "info");

      const conversionResult = await testBase64Conversion(
        testImage.uri,
        null,
        strategyConfig.strategy,
      );

      if (conversionResult.success) {
        const details = conversionResult.compressionDetails;

        strategyResults.push({
          strategy: strategyConfig.name,
          success: true,
          ...conversionResult,
        });

        addLog(`✅ ${strategyConfig.name} 成功`, "success");
        addLog(`   最终大小: ${conversionResult.sizeKB}KB`, "info");

        if (details) {
          addLog(`   压缩轮数: ${details.attempts}/5`, "info");
          addLog(
            `   原始尺寸: ${details.originalWidth}x${details.originalHeight}`,
            "info",
          );
          addLog(`   最终尺寸: ${details.width}x${details.height}`, "info");
          addLog(`   压缩比例: ${details.compressionRatio}%`, "info");
          addLog(`   最终质量: ${details.finalQuality}`, "info");
          addLog(`   最大尺寸: ${details.finalMaxDimension}px`, "info");

          if (details.compressionSteps && details.compressionSteps.length > 1) {
            addLog(`   📈 压缩步骤详情:`, "info");
            details.compressionSteps.forEach((step) => {
              const status = step.success ? "✅达标" : "❌超标";
              addLog(
                `     第${step.attempt}轮: ${step.sizeKB}KB (${step.resultWidth}x${step.resultHeight}) ${status}`,
                "info",
              );
            });
          }
        }
      } else {
        strategyResults.push({
          strategy: strategyConfig.name,
          success: false,
          error: conversionResult.error,
        });

        addLog(`❌ ${strategyConfig.name} 失败`, "error");
        addLog(`   错误: ${conversionResult.error}`, "error");
      }
    } catch (error) {
      addLog(`❌ ${strategyConfig.name} 异常: ${error.message}`, "error");
      strategyResults.push({
        strategy: strategyConfig.name,
        success: false,
        error: error.message,
      });
    }
  }

  addLog("\n📊 策略对比分析:", "info");
  addLog("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━", "info");

  const successfulResults = strategyResults.filter((r) => r.success);
  if (successfulResults.length > 0) {
    successfulResults.sort((a, b) => a.sizeKB - b.sizeKB);

    addLog("📈 按文件大小排序 (从小到大):", "info");
    successfulResults.forEach((result, index) => {
      const details = result.compressionDetails;
      const compressionInfo = details
        ? `(${details.attempts}轮压缩, ${details.compressionRatio}%压缩率)`
        : "";
      addLog(
        `${index + 1}. ${result.strategy}: ${result.sizeKB}KB ${compressionInfo}`,
        result.sizeKB < 200
          ? "error"
          : result.sizeKB < 1000
            ? "success"
            : "info",
      );
    });

    const smallest = successfulResults[0];
    const largest = successfulResults[successfulResults.length - 1];
    const ratio = largest.sizeKB / smallest.sizeKB;

    addLog(`\n🎯 关键发现:`, "info");
    addLog(
      `   最小文件: ${smallest.strategy} (${smallest.sizeKB}KB)`,
      "success",
    );
    addLog(`   最大文件: ${largest.strategy} (${largest.sizeKB}KB)`, "success");
    addLog(`   大小差异: ${ratio.toFixed(1)}倍`, ratio > 5 ? "error" : "info");

    const problematicStrategies = successfulResults.filter(
      (r) => r.sizeKB < 300,
    );
    if (problematicStrategies.length > 0) {
      addLog(`\n⚠️ 发现问题策略 (< 300KB):`, "error");
      problematicStrategies.forEach((result) => {
        addLog(
          `   ${result.strategy}: ${result.sizeKB}KB - 可能导致图片质量过低`,
          "error",
        );
      });
    }

    const recommendedStrategies = successfulResults.filter(
      (r) => r.sizeKB >= 300 && r.sizeKB <= 2000,
    );
    if (recommendedStrategies.length > 0) {
      addLog(`\n💡 推荐策略 (300KB-2MB):`, "success");
      recommendedStrategies.forEach((result) => {
        addLog(
          `   ${result.strategy}: ${result.sizeKB}KB - 质量与大小平衡`,
          "success",
        );
      });
    }
  }

  addLog("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━", "info");

  setTestResults((prev) => ({
    ...prev,
    compressionStrategies: strategyResults,
  }));

  setLoading(false);
}
