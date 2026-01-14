import { Alert } from "react-native";
import {
  testBase64Conversion,
  testUploadAPI,
  testAnalysisAPI,
} from "../uploadDiagnostics";

export async function testDetailedUpload(
  selectedImages,
  upload,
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
  addLog("🔬 开始详细上传诊断...", "info");

  try {
    addLog("\n📝 步骤1: Base64转换测试 (质量: 0.2)", "info");
    const conversionResult = await testBase64Conversion(testImage.uri, 0.2);

    if (!conversionResult.success) {
      addLog(`❌ Base64转换失败: ${conversionResult.error}`, "error");
      throw new Error(`Base64转换失败: ${conversionResult.error}`);
    }

    addLog(`✅ Base64转换成功`, "success");
    addLog(`   压缩质量: ${conversionResult.quality}`, "info");
    addLog(`   大小: ${conversionResult.sizeKB}KB`, "info");
    addLog(`   耗时: ${conversionResult.duration}ms`, "info");
    addLog(`   有data URI前缀: ${conversionResult.hasDataURI}`, "info");
    addLog(`   MIME类型: ${conversionResult.mimeType}`, "info");

    addLog("\n📤 步骤2: 测试上传API", "info");
    const uploadResult = await testUploadAPI(conversionResult.base64);

    if (!uploadResult.success) {
      addLog(`❌ 上传API失败`, "error");
      addLog(`   HTTP状态: ${uploadResult.status}`, "error");
      addLog(
        `   错误信息: ${uploadResult.data?.error || uploadResult.error}`,
        "error",
      );

      if (uploadResult.data?.details) {
        addLog(`   详细信息: ${uploadResult.data.details}`, "error");
      }

      if (uploadResult.networkError) {
        addLog(`   ⚠️ 检测到网络错误`, "error");
        addLog(`   💡 建议检查网络连接`, "info");
      }

      throw new Error(
        `上传失败: ${uploadResult.data?.error || uploadResult.error}`,
      );
    }

    addLog(`✅ 上传API成功`, "success");
    addLog(`   图片URL: ${uploadResult.url}`, "info");
    addLog(`   耗时: ${uploadResult.duration}ms`, "info");

    addLog("\n🔄 步骤3: 测试useUpload Hook", "info");
    try {
      const hookResult = await upload({ base64: conversionResult.base64 });

      if (hookResult?.error) {
        addLog(`❌ useUpload Hook失败: ${hookResult.error}`, "error");
      } else if (hookResult?.url) {
        addLog(`✅ useUpload Hook成功`, "success");
        addLog(`   Hook URL: ${hookResult.url}`, "info");
      } else {
        addLog(`⚠️ useUpload Hook返回异常数据`, "error");
        addLog(`   返回值: ${JSON.stringify(hookResult)}`, "info");
      }
    } catch (hookError) {
      addLog(`❌ useUpload Hook异常: ${hookError.message}`, "error");
    }

    addLog("\n🤖 步骤4: 测试AI分析（可选）", "info");
    const analysisResult = await testAnalysisAPI(uploadResult.url);

    if (!analysisResult.success) {
      addLog(
        `⚠️ AI分析失败: ${analysisResult.data?.error || analysisResult.error}`,
        "error",
      );
      addLog(`   这不影响基本上传功能`, "info");

      if (analysisResult.data?.fallback) {
        addLog(`   将使用默认数据`, "info");
      }
    } else {
      addLog(`✅ AI分析成功`, "success");
      addLog(
        `   识别名称: ${analysisResult.analysisData?.name || "未知"}`,
        "info",
      );
      addLog(
        `   分类ID: ${analysisResult.analysisData?.category_id || "未知"}`,
        "info",
      );
      addLog(`   耗时: ${analysisResult.duration}ms`, "info");
    }

    addLog("\n🎉 所有测试完成！", "success");

    setTestResults((prev) => ({
      ...prev,
      detailed: {
        success: true,
        conversion: conversionResult,
        upload: uploadResult,
        analysis: analysisResult,
      },
    }));
  } catch (error) {
    addLog(`\n❌ 测试失败: ${error.message}`, "error");
    setTestResults((prev) => ({
      ...prev,
      detailed: { success: false, error: error.message },
    }));
  } finally {
    setLoading(false);
  }
}
