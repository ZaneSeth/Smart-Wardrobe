import { Alert } from "react-native";
import * as ImageManipulator from "expo-image-manipulator";
import { autoAdjustOrientation } from "./imageProcessing";

export async function processImage(
  imageUri,
  categories,
  formData,
  setProcessedImageUri,
  setFormData,
  setStep,
  setLoading,
  setAiAnalyzing,
  setAiAnalysisResult,
  setImageUri, // 🆕 新增参数：允许同步更新 imageUri
) {
  console.log("processImage called, imageUri:", imageUri);

  if (!imageUri) {
    console.error("No imageUri provided");
    Alert.alert("错误", "图片URI为空");
    return null; // 🆕 返回 null 表示失败
  }

  setLoading(true);
  setAiAnalyzing(true);

  // 🆕 声明变量用于返回
  let finalImageUri = imageUri; // 默认使用原图
  let finalAnalysisResult = null; // 保存最终的分析结果

  try {
    console.log("Starting image processing with AI analysis...");

    // ✅ Step 1: 压缩和 resize 原始图片
    console.log("📐 Step 1: Resizing and compressing image...");
    const result = await ImageManipulator.manipulateAsync(
      imageUri,
      [{ resize: { width: 800 } }],
      {
        compress: 0.9,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true,
      },
    );

    setProcessedImageUri(result.uri);
    console.log("Image processed, converting to base64...");

    // Step 2: 转换为 base64 DataURI 并上传
    const base64DataUri = `data:image/jpeg;base64,${result.base64}`;
    const base64SizeKB = Math.round((base64DataUri.length * 3) / 4 / 1024);
    console.log("Base64 size:", base64SizeKB, "KB");

    // Step 3: 上传图片获取 HTTP URL
    const uploadResponse = await fetch("/api/upload", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        base64: base64DataUri,
        type: "image/jpeg",
        fileName: `clothing_${Date.now()}.jpg`,
        folder: "images",
        bucket: "clothing-images",
      }),
    });

    if (!uploadResponse.ok) {
      const errorText = await uploadResponse.text();
      console.error("Upload API error:", errorText);
      throw new Error(
        `Image upload failed: ${uploadResponse.status} - ${errorText}`,
      );
    }

    const uploadData = await uploadResponse.json();

    if (!uploadData.success) {
      throw new Error(
        uploadData.details || uploadData.error || "Upload failed",
      );
    }

    const imageUrl = uploadData.url;
    console.log("Image uploaded successfully, URL:", imageUrl);

    // Step 4: 使用 HTTP URL 调用 AI 分析（包含方向检测）
    console.log("🧠 Step 2: Calling AI analysis with orientation detection...");

    const analysisResponse = await fetch("/api/clothing/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image_url: imageUrl, // 使用 HTTP URL
      }),
    });

    console.log("Analysis response status:", analysisResponse.status);

    if (!analysisResponse.ok) {
      const errorText = await analysisResponse.text();
      console.error("Analysis API error:", errorText);
      throw new Error(
        `AI analysis failed: ${analysisResponse.status} - ${errorText}`,
      );
    }

    const analysisData = await analysisResponse.json();
    console.log("Analysis result:", analysisData);

    // 🚨 强制检查 AI 返回的完整数据
    console.log("=".repeat(80));
    console.log("🚨 [强制检查] AI返回的完整数据");
    console.log(JSON.stringify(analysisData, null, 2));
    console.log("=".repeat(80));

    // 🆕 调试Alert：显示AI返回的orientation数据
    if (analysisData.orientation) {
      console.log("=".repeat(80));
      console.log("📊 [调试Alert] GPT返回的方向检测数据:");
      console.log("  needs_rotation:", analysisData.orientation.needs_rotation);
      console.log(
        "  suggested_rotation:",
        analysisData.orientation.suggested_rotation,
      );
      console.log("  confidence:", analysisData.orientation.confidence);
      console.log("  reason:", analysisData.orientation.reason);
      console.log("=".repeat(80));

      // 🆕 弹窗显示给用户
      Alert.alert(
        "🧭 AI方向检测结果",
        `是否需要旋转: ${analysisData.orientation.needs_rotation ? "是" : "否"}\n` +
          `建议旋转角度: ${analysisData.orientation.suggested_rotation}°\n` +
          `置信度: ${(analysisData.orientation.confidence * 100).toFixed(0)}%\n` +
          `原因: ${analysisData.orientation.reason || "无"}`,
        [{ text: "继续处理" }],
      );
    } else {
      console.error("⚠️ AI返回数据中没有orientation字段！");
      Alert.alert("⚠️ 警告", "AI分析返回的数据中没有方向检测信息");
    }

    // 🎯 Step 5: 基于 AI 分析结果自动调整图片方向
    let workingImageUri = imageUri; // 默认使用原图
    let orientationResult = null;

    if (analysisData.success && analysisData.orientation) {
      console.log(
        "🧭 Step 3: Auto-adjusting image orientation based on AI analysis...",
      );
      console.log("  AI orientation data:", analysisData.orientation);

      // 🆕 调用前弹窗
      console.log("=".repeat(80));
      console.log("🔧 [即将调用] autoAdjustOrientation");
      console.log("  输入 imageUri:", imageUri.substring(0, 100));
      console.log(
        "  传递的 analysisData:",
        JSON.stringify(analysisData.orientation),
      );
      console.log("=".repeat(80));

      orientationResult = await autoAdjustOrientation(imageUri, analysisData);

      console.log("=".repeat(80));
      console.log("📊 [autoAdjustOrientation 返回结果]");
      console.log(JSON.stringify(orientationResult, null, 2));
      console.log("=".repeat(80));

      if (orientationResult.adjusted) {
        workingImageUri = orientationResult.uri;
        console.log("✅ Image orientation adjusted:", {
          rotation: orientationResult.detectionResult?.appliedRotation,
          reason: orientationResult.detectionResult?.reason,
          confidence: orientationResult.detectionResult?.confidence,
        });

        // 🆕 重要提示：图片已旋转
        Alert.alert(
          "🔄 图片方向已自动调整",
          `旋转角度: ${orientationResult.detectionResult?.appliedRotation}°\n` +
            `原因: ${orientationResult.detectionResult?.reason}\n` +
            `置信度: ${(orientationResult.detectionResult?.confidence * 100).toFixed(0)}%\n\n` +
            `原始URI: ${imageUri.substring(0, 50)}...\n` +
            `调整后URI: ${workingImageUri.substring(0, 50)}...`,
          [{ text: "确认" }],
        );

        // 🔄 使用调整后的图片重新处理和上传
        console.log("📐 Re-processing adjusted image...");
        const adjustedResult = await ImageManipulator.manipulateAsync(
          workingImageUri,
          [{ resize: { width: 800 } }],
          {
            compress: 0.9,
            format: ImageManipulator.SaveFormat.JPEG,
          },
        );

        setProcessedImageUri(adjustedResult.uri);
        workingImageUri = adjustedResult.uri;

        // 🎯 关键修复：同步更新 imageUri，确保后续所有流程都使用调整后的图片
        if (setImageUri) {
          setImageUri(workingImageUri);
          console.log("🔄 关键修复：imageUri 已同步更新为调整后的图片");
          console.log("   原始 URI:", imageUri.substring(0, 100));
          console.log("   调整后 URI:", workingImageUri.substring(0, 100));
        } else {
          console.warn("⚠️ setImageUri 未传递，无法同步更新 imageUri");
          Alert.alert(
            "⚠️ 警告",
            "setImageUri 参数未传递！\n这可能导致后续流程使用错误的图片。\n请检查 parallelFlow.js 的调用代码。",
          );
        }
      } else {
        console.log("ℹ️ Image orientation OK, no adjustment needed");
        if (orientationResult.reason) {
          console.log("  Reason:", orientationResult.reason);
        }

        // 🆕 告知用户不需要调整
        Alert.alert(
          "✅ 图片方向正确",
          `不需要旋转\n原因: ${orientationResult.reason || "方向正确"}`,
          [{ text: "确认" }],
        );
      }
    } else {
      console.log(
        "⚠️ No orientation data from AI analysis, using original image",
      );
      Alert.alert("⚠️ 警告", "AI分析中没有返回方向检测数据，将使用原图");
    }

    // 🆕 更新最终 URI
    finalImageUri = workingImageUri;

    // 🆕 保存 AI 分析结果到 state（包含方向调整后的图片）
    if (analysisData.success && analysisData.analysis) {
      finalAnalysisResult = {
        analysis: analysisData.analysis,
        orientation: analysisData.orientation,
        imageUrl: imageUrl,
        orientationAdjustedUri: workingImageUri, // 🎯 保存方向调整后的图片URI
        orientationResult: orientationResult, // 🎯 保存方向调整的详细结果
        timestamp: Date.now(),
      };

      setAiAnalysisResult(finalAnalysisResult);
      console.log("✅ AI 分析结果已保存到 state，包含方向调整信息:", {
        originalUri: imageUri.substring(0, 80),
        adjustedUri: workingImageUri.substring(0, 80),
        wasAdjusted: orientationResult?.adjusted || false,
        orientationData: analysisData.orientation,
      });
    }

    if (analysisData.success && analysisData.analysis) {
      handleSuccessfulAnalysis(
        analysisData,
        categories,
        formData,
        setFormData,
        setStep,
        orientationResult, // 🎯 传递方向调整结果用于显示
      );
    } else if (analysisData.fallback) {
      handleFallbackAnalysis(analysisData, categories, setFormData, setStep);
    } else {
      throw new Error("Invalid analysis response");
    }

    // 🆕 返回调整后的 URI 和分析结果
    console.log("=".repeat(80));
    console.log("🎯 [processImage 返回值]");
    console.log("  调整后 URI:", finalImageUri.substring(0, 100));
    console.log("  是否调整:", orientationResult?.adjusted || false);
    console.log("  分析结果存在:", !!finalAnalysisResult);
    console.log("=".repeat(80));

    return {
      adjustedImageUri: finalImageUri,
      analysisResult: finalAnalysisResult,
    };
  } catch (error) {
    console.error("Error in processImage:", error);
    console.error("Error details:", {
      message: error.message,
      stack: error.stack,
      name: error.name,
    });

    await handleProcessingError(error, imageUri, setProcessedImageUri, setStep);

    // 🆕 出错时返回 null
    return null;
  } finally {
    setLoading(false);
    setAiAnalyzing(false);
    console.log("processImage completed");
  }
}

function handleSuccessfulAnalysis(
  analysisData,
  categories,
  formData,
  setFormData,
  setStep,
  orientationResult, // 🎯 新增参数
) {
  const analysis = analysisData.analysis;
  const matchedCategory = categories.find((c) => c.id === analysis.category_id);

  console.log("🔍 AI Analysis flow tracking:");
  console.log("  Backend analysis:", analysis);
  console.log(
    "  analysis.category_id:",
    analysis.category_id,
    "(type:",
    typeof analysis.category_id,
    ")",
  );
  console.log(
    "  Available categories:",
    categories.map((c) => ({
      id: c.id,
      name: c.name,
      type: typeof c.id,
    })),
  );
  console.log("  Matched category:", matchedCategory);

  if (analysisData.debug_info) {
    console.log("🔍 Backend debug info:");
    console.log(
      "  Original AI category:",
      analysisData.debug_info.original_ai_category,
    );
    console.log("  Final category:", analysisData.debug_info.final_category);
    console.log(
      "  Correction applied:",
      analysisData.debug_info.correction_applied,
    );
    console.log("  Item name:", analysisData.debug_info.item_name);
  }

  const newFormData = {
    ...formData,
    name: analysis.name || "",
    color: analysis.color || "",
    category_id: analysis.category_id || null,
    season: analysis.season || "spring_summer",
    tags: analysis.tags || [],
    size_info: analysis.size_info || "",
    storage_location: analysis.storage_location || "",
    orientationResult: orientationResult, // 🎯 保存方向调整结果到表单数据
  };

  console.log("🔄 Setting form data:", newFormData);
  console.log(
    "  newFormData.category_id:",
    newFormData.category_id,
    "(type:",
    typeof newFormData.category_id,
    ")",
  );

  setFormData(newFormData);

  if (matchedCategory) {
    console.log("✅ Form data updated with AI analysis - category matched");

    // 🎯 构建提示消息，包含方向调整信息
    let alertMessage = `已识别为「${matchedCategory.name}」类别的「${analysis.name}」`;

    if (orientationResult?.adjusted) {
      const rotation = orientationResult.detectionResult?.appliedRotation;
      alertMessage += `\n\n🔄 已自动调整方向：旋转 ${rotation}°`;
    }

    const debugMessage = analysisData.debug_info?.correction_applied
      ? `\n\n🔧 AI修正: ${analysisData.debug_info.original_ai_category} → ${analysisData.debug_info.final_category}`
      : "";

    Alert.alert(
      "✅ AI识别成功",
      `${alertMessage}，请检查信息是否正确${debugMessage}`,
      [{ text: "确定", onPress: () => setStep("form") }],
    );
  } else {
    console.log("⚠️ Form data updated with AI analysis - no category match");
    Alert.alert(
      "⚠️ 部分识别成功",
      `已识别名称和颜色，但分类可能有误。请手动选择分类。`,
      [{ text: "确定", onPress: () => setStep("form") }],
    );
  }
}

function handleFallbackAnalysis(
  analysisData,
  categories,
  setFormData,
  setStep,
) {
  const fallback = analysisData.fallback;
  const matchedCategory = categories.find((c) => c.id === fallback.category_id);

  setFormData((prev) => ({
    ...prev,
    name: fallback.name || "衣物",
    color: fallback.color || "",
    category_id: fallback.category_id || null,
    season: fallback.season || "spring_summer",
  }));

  Alert.alert("❌ AI识别失败", "无法自动识别衣物信息，请手动填写", [
    { text: "确定", onPress: () => setStep("form") },
  ]);
}

async function handleProcessingError(
  error,
  imageUri,
  setProcessedImageUri,
  setStep,
) {
  if (imageUri && !setProcessedImageUri) {
    try {
      const fallbackResult = await ImageManipulator.manipulateAsync(
        imageUri,
        [{ resize: { width: 800 } }],
        { compress: 0.9, format: ImageManipulator.SaveFormat.JPEG },
      );
      setProcessedImageUri(fallbackResult.uri);
    } catch (fallbackError) {
      console.error("Fallback image processing failed:", fallbackError);
      setProcessedImageUri(imageUri);
    }
  }

  Alert.alert(
    "提示",
    `AI识别失败: ${error.message}\n\n您可以手动填写衣物信息`,
    [{ text: "确定", onPress: () => setStep("form") }],
  );
}
