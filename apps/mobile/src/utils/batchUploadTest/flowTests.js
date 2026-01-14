import { Alert } from "react-native";
import {
  testCompleteFlow,
  diagnoseNetwork,
  testEndToEndStorageFlow,
  testBase64Conversion,
  testUploadAPI,
} from "../uploadDiagnostics";

export async function testCompleteFlowWrapper(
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
  addLog("🔬 开始完整流程测试...", "info");

  try {
    const results = await testCompleteFlow(testImage.uri);

    if (results.overall.success) {
      addLog("\n✅ 完整流程测试成功!", "success");
      addLog(`⏱️ 总耗时: ${results.overall.totalTime}ms`, "info");

      if (results.steps.conversion) {
        addLog(
          `  📝 Base64转换: ${results.steps.conversion.duration}ms (${results.steps.conversion.sizeKB}KB)`,
          "success",
        );
      }

      if (results.steps.upload) {
        addLog(`  📤 图片上传: ${results.steps.upload.duration}ms`, "success");
      }

      if (results.steps.analysis) {
        if (results.steps.analysis.success) {
          addLog(
            `  🤖 AI分析: ${results.steps.analysis.duration}ms - ${results.steps.analysis.analysisData?.name || "未知"}`,
            "success",
          );
        } else {
          addLog(`  ⚠️ AI分析失败 (使用默认值)`, "error");
        }
      }

      if (results.steps.save) {
        addLog(`  💾 数据保存: ${results.steps.save.duration}ms`, "success");
        addLog(`  保存的物品ID: ${results.steps.save.itemId}`, "info");
      }

      setTestResults((prev) => ({
        ...prev,
        complete: results,
      }));
    } else {
      throw new Error(results.overall.error);
    }
  } catch (error) {
    addLog(`❌ 完整流程测试失败: ${error.message}`, "error");
    setTestResults((prev) => ({
      ...prev,
      complete: { success: false, error: error.message },
    }));
  } finally {
    setLoading(false);
  }
}

export async function testNetworkDiagnostics(
  addLog,
  setLoading,
  setTestResults,
) {
  setLoading(true);
  addLog("🌐 开始网络诊断...", "info");

  try {
    const results = await diagnoseNetwork();

    Object.entries(results).forEach(([name, result]) => {
      if (result.ok) {
        addLog(
          `✅ ${name}: HTTP ${result.status} (${result.duration}ms)`,
          "success",
        );
      } else {
        addLog(
          `❌ ${name}: ${result.error || `HTTP ${result.status}`}`,
          "error",
        );
      }
    });

    setTestResults((prev) => ({ ...prev, network: results }));
  } catch (error) {
    addLog(`❌ 网络诊断失败: ${error.message}`, "error");
  } finally {
    setLoading(false);
  }
}

export async function testEndToEndStorageWrapper(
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
  addLog("🚀 开始端到端存储测试...", "info");
  addLog("📊 这个测试包含完整的存储后验证环节", "info");

  try {
    const results = await testEndToEndStorageFlow(testImage.uri, {
      quality: 0.5,
    });

    if (results.overall.success) {
      addLog("\n🎉 端到端存储测试成功!", "success");
      addLog(`⏱️ 总耗时: ${results.overall.totalTime}ms`, "info");

      const steps = results.steps;

      if (steps.originalDimensions?.success) {
        addLog(`\n📐 步骤1 - 原始图片尺寸:`, "success");
        addLog(
          `   尺寸: ${steps.originalDimensions.width}x${steps.originalDimensions.height}`,
          "info",
        );
        addLog(`   分辨率: ${steps.originalDimensions.megapixels}MP`, "info");
        addLog(`   纵横比: ${steps.originalDimensions.aspectRatio}`, "info");
      }

      if (steps.conversion?.success) {
        addLog(`\n📝 步骤2 - 压缩转换:`, "success");
        addLog(
          `   质量: ${steps.conversion.quality} (${steps.conversion.sizeKB}KB)`,
          "info",
        );
        addLog(`   耗时: ${steps.conversion.duration}ms`, "info");
      }

      if (steps.upload?.success) {
        addLog(`\n📤 步骤3 - 图片上传:`, "success");
        addLog(`   耗时: ${steps.upload.duration}ms`, "info");
        addLog(`   URL: ${steps.upload.url.substring(0, 50)}...`, "info");
      }

      if (steps.analysis?.success) {
        addLog(`\n🤖 步骤4 - AI分析:`, "success");
        addLog(
          `   识别: ${steps.analysis.analysisData?.name || "未知"}`,
          "info",
        );
        addLog(
          `   分类: ${steps.analysis.analysisData?.category_id || "未知"}`,
          "info",
        );
        addLog(`   耗时: ${steps.analysis.duration}ms`, "info");
      } else {
        addLog(`\n⚠️ 步骤4 - AI分析失败 (使用默认值)`, "error");
      }

      if (steps.save?.success) {
        addLog(`\n💾 步骤5 - 数据库保存:`, "success");
        addLog(`   物品ID: ${steps.save.itemId}`, "info");
        addLog(`   耗时: ${steps.save.duration}ms`, "info");
      }

      if (steps.retrieve?.success) {
        addLog(`\n📖 步骤6 - 数据库读取:`, "success");
        addLog(`   耗时: ${steps.retrieve.duration}ms`, "info");
        addLog(
          `   有图片URL: ${steps.retrieve.hasImageUrl ? "✅" : "❌"}`,
          steps.retrieve.hasImageUrl ? "success" : "error",
        );
      }

      if (steps.accessibility?.success) {
        addLog(`\n🌐 步骤7 - 图片可访问性:`, "success");
        addLog(`   HTTP状态: ${steps.accessibility.status}`, "info");
        addLog(`   文件大小: ${steps.accessibility.sizeKB}KB`, "info");
        addLog(
          `   是图片: ${steps.accessibility.isImage ? "✅" : "❌"}`,
          steps.accessibility.isImage ? "success" : "error",
        );
        addLog(`   耗时: ${steps.accessibility.duration}ms`, "info");
      }

      if (steps.storedDimensions?.success) {
        addLog(`\n📊 步骤8 - 存储图片尺寸:`, "success");
        addLog(
          `   尺寸: ${steps.storedDimensions.width}x${steps.storedDimensions.height}`,
          "info",
        );
        addLog(`   分辨率: ${steps.storedDimensions.megapixels}MP`, "info");
        addLog(`   纵横比: ${steps.storedDimensions.aspectRatio}`, "info");
      }

      if (steps.comparison?.success) {
        const comp = steps.comparison;
        addLog(`\n🎯 尺寸对比分析:`, "info");
        addLog(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`, "info");

        addLog(
          `📏 原始图片: ${comp.original.width}x${comp.original.height} (${comp.original.megapixels}MP)`,
          "info",
        );
        addLog(
          `📏 存储图片: ${comp.stored.width}x${comp.stored.height} (${comp.stored.megapixels}MP)`,
          "info",
        );

        addLog(`\n📉 损失统计:`, "info");
        addLog(
          `   宽度损失: ${comp.losses.width}%`,
          comp.losses.width > 10 ? "error" : "success",
        );
        addLog(
          `   高度损失: ${comp.losses.height}%`,
          comp.losses.height > 10 ? "error" : "success",
        );
        addLog(
          `   分辨率损失: ${comp.losses.resolution}%`,
          comp.losses.resolution > 30
            ? "error"
            : comp.losses.resolution > 10
              ? "error"
              : "success",
        );

        addLog(`\n🔍 质量评价:`, "info");
        const qualityType = comp.analysis.isThumbnail
          ? "error"
          : comp.analysis.isSignificantLoss
            ? "error"
            : "success";
        addLog(`   评价: ${comp.analysis.quality}`, qualityType);
        addLog(`   建议: ${comp.analysis.recommendation}`, "info");

        if (comp.analysis.isThumbnail) {
          addLog(`\n⚠️ 检测到缩略图问题！`, "error");
          addLog(
            `   分辨率损失${comp.losses.resolution}%，超过30%阈值`,
            "error",
          );
          addLog(`   💡 建议检查压缩设置或上传流程`, "info");
        } else if (comp.analysis.isSignificantLoss) {
          addLog(`\n⚠️ 检测到质量下降`, "error");
          addLog(`   分辨率损失${comp.losses.resolution}%，建议优化`, "error");
        } else {
          addLog(`\n✅ 图片质量保持良好！`, "success");
          addLog(
            `   分辨率损失${comp.losses.resolution}%，在可接受范围内`,
            "success",
          );
        }

        addLog(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`, "info");
      }

      setTestResults((prev) => ({
        ...prev,
        endToEnd: results,
      }));
    } else {
      throw new Error(results.overall.error);
    }
  } catch (error) {
    addLog(`\n❌ 端到端存储测试失败: ${error.message}`, "error");
    setTestResults((prev) => ({
      ...prev,
      endToEnd: { success: false, error: error.message },
    }));
  } finally {
    setLoading(false);
  }
}

export async function testCompleteAddItemFlow(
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
  addLog("🏭 开始完整添加衣物流程测试...", "info");
  addLog("📋 模拟用户实际添加衣物时的完整流程", "info");

  try {
    addLog("\n📸 步骤1: 原图处理", "info");
    addLog("   模拟用户选择'保持原图'选项", "info");

    const originalResult = await testBase64Conversion(
      testImage.uri,
      null,
      "original-preserve",
    );

    if (originalResult.success) {
      addLog(`✅ 原图处理成功: ${originalResult.sizeKB}KB`, "success");

      if (originalResult.sizeKB > 8192) {
        addLog("⚠️ 原图过大，启动备用压缩...", "error");

        const backupResult = await testBase64Conversion(
          testImage.uri,
          null,
          "original-backup",
        );

        if (backupResult.success) {
          addLog(`✅ 备用压缩成功: ${backupResult.sizeKB}KB`, "success");
        } else {
          addLog(`❌ 备用压缩失败: ${backupResult.error}`, "error");
        }
      }
    } else {
      addLog(`❌ 原图处理失败: ${originalResult.error}`, "error");
    }

    addLog("\n✂️ 步骤2: 抠图处理", "info");
    addLog("   模拟背景移除后的图片压缩", "info");

    const backgroundRemovalResult = await testBase64Conversion(
      testImage.uri,
      null,
      "background-removal-ultra",
    );

    if (backgroundRemovalResult.success) {
      addLog(
        `✅ 抠图处理成功: ${backgroundRemovalResult.sizeKB}KB`,
        backgroundRemovalResult.sizeKB < 200 ? "error" : "success",
      );

      if (backgroundRemovalResult.sizeKB < 200) {
        addLog("⚠️ 抠图文件过小，可能影响显示质量", "error");

        addLog("   🔄 测试适度压缩方案...", "info");
        const moderateResult = await testBase64Conversion(
          testImage.uri,
          null,
          "background-removal-moderate",
        );

        if (moderateResult.success) {
          addLog(`   ✅ 适度压缩结果: ${moderateResult.sizeKB}KB`, "success");
          addLog(
            `   📊 质量提升: ${((moderateResult.sizeKB / backgroundRemovalResult.sizeKB) * 100).toFixed(0)}%`,
            "success",
          );
        }
      }
    } else {
      addLog(`❌ 抠图处理失败: ${backgroundRemovalResult.error}`, "error");
    }

    addLog("\n📤 步骤3: 上传测试", "info");

    const uploadTestImage = originalResult.success
      ? originalResult.base64
      : testImage.uri;
    const uploadResult = await testUploadAPI(uploadTestImage);

    if (uploadResult.success) {
      addLog(
        `✅ 上传成功: ${uploadResult.url?.substring(0, 50)}...`,
        "success",
      );
      addLog(`   耗时: ${uploadResult.duration}ms`, "info");
    } else {
      addLog(`❌ 上传失败: ${uploadResult.error}`, "error");
    }

    addLog("\n📋 流程总结:", "info");
    addLog("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━", "info");

    if (originalResult.success) {
      const originalDetails = originalResult.compressionDetails;
      addLog(`📸 原图版本: ${originalResult.sizeKB}KB`, "info");
      if (originalDetails) {
        addLog(
          `   尺寸: ${originalDetails.width}x${originalDetails.height}`,
          "info",
        );
        addLog(
          `   压缩: ${originalDetails.compressionRatio}% (${originalDetails.attempts}轮)`,
          "info",
        );
      }
    }

    if (backgroundRemovalResult.success) {
      const bgDetails = backgroundRemovalResult.compressionDetails;
      addLog(
        `✂️ 抠图版本: ${backgroundRemovalResult.sizeKB}KB`,
        backgroundRemovalResult.sizeKB < 200 ? "error" : "success",
      );
      if (bgDetails) {
        addLog(`   尺寸: ${bgDetails.width}x${bgDetails.height}`, "info");
        addLog(
          `   压缩: ${bgDetails.compressionRatio}% (${bgDetails.attempts}轮)`,
          "info",
        );
      }
    }

    const issues = [];
    if (originalResult.success && originalResult.sizeKB > 5000) {
      issues.push("原图文件较大，可能影响加载速度");
    }
    if (
      backgroundRemovalResult.success &&
      backgroundRemovalResult.sizeKB < 200
    ) {
      issues.push("抠图文件过小，可能影响显示质量");
    }

    if (issues.length > 0) {
      addLog(`\n⚠️ 发现问题:`, "error");
      issues.forEach((issue) => addLog(`   • ${issue}`, "error"));
    } else {
      addLog(`\n✅ 流程正常，无明显问题`, "success");
    }

    addLog("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━", "info");
  } catch (error) {
    addLog(`❌ 完整流程测试失败: ${error.message}`, "error");
  } finally {
    setLoading(false);
  }
}
