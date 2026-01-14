/**
 * 🚀 并行处理流程调用
 *
 * 提供两种模式：
 * - startParallelProcessing：假设已有 AI 分析，直接执行抠图+背景
 * - smartProcess：一键完成（AI分析 → 抠图 → 背景 → 保存）
 */

import { removeBackground } from "./backgroundRemoval";
import { processImage } from "./aiAnalysis";

/**
 * 🎯 新增：一键智能处理（推荐）
 *
 * 完整流程：AI分析 → Replicate抠图 → Skia背景 → 自动保存
 */
export async function smartProcess({
  imageUri,
  setImageUri, // 🆕 添加这个参数，用于同步更新方向调整后的图片
  formData,
  setFormData,
  setAiAnalyzing,
  setBackgroundRemoving,
  setBackgroundRemoved,
  setBackgroundRemovedImageUri,
  setParallelStatus,
  setStep,
  setProcessedImageUri,
  setLoading,
  categories,
  resetToInitialState,
  aiAnalysisResult,
  setAiAnalysisResult,
}) {
  console.log("=".repeat(80));
  console.log("🚀 [智能处理启动] 一键智能处理开始");
  console.log("=".repeat(80));
  console.log("📍 传入的 imageUri:", {
    前100字符: imageUri?.substring(0, 100),
    长度: imageUri?.length,
    类型: imageUri?.startsWith("file://")
      ? "file://"
      : imageUri?.startsWith("data:")
        ? "data:"
        : "未知",
  });
  console.log(
    "🔧 setImageUri 是否传递:",
    setImageUri ? "✅ 是（可同步更新）" : "❌ 否（无法同步更新）",
  );
  console.log(
    "🧠 AI分析结果状态:",
    aiAnalysisResult ? "存在（将复用）" : "无（需要新分析）",
  );
  if (aiAnalysisResult) {
    console.log("📊 已有AI分析结果详情:", {
      时间戳: new Date(aiAnalysisResult.timestamp).toLocaleString(),
      是否调整方向: aiAnalysisResult.orientationResult?.adjusted || false,
      旋转角度:
        aiAnalysisResult.orientationResult?.detectionResult?.appliedRotation ||
        "无",
      调整后URI前100字符:
        aiAnalysisResult.orientationAdjustedUri?.substring(0, 100) || "无",
      调整后URI是否存在: !!aiAnalysisResult.orientationAdjustedUri,
    });
  }
  console.log("=".repeat(80));

  try {
    // 设置初始状态
    setParallelStatus({
      ai: { status: "processing", message: "AI分析中..." },
      replicate: { status: "waiting", message: "等待抠图..." },
      skia: { status: "waiting", message: "等待添加背景..." },
    });

    // 🎯 Step 1: AI 分析（如果还没有）
    let analysisData = aiAnalysisResult;
    let finalImageUri = imageUri; // 🆕 用于保存最终使用的 URI

    if (!analysisData) {
      console.log("📊 Step 1: 执行 AI 分析...");

      try {
        // 🎯 关键修复：接收 processImage 的返回值
        const processResult = await processImage(
          imageUri,
          categories,
          formData,
          setProcessedImageUri,
          setFormData,
          setStep,
          setLoading,
          setAiAnalyzing,
          setAiAnalysisResult,
          setImageUri, // 🆕 传递 setImageUri 参数
        );

        if (!processResult) {
          throw new Error("AI 分析失败，未返回有效结果");
        }

        // 🎯 使用返回值，而不是依赖参数
        finalImageUri = processResult.adjustedImageUri;
        analysisData = processResult.analysisResult;

        console.log("=".repeat(80));
        console.log("✅ [关键修复] 使用 processImage 返回值");
        console.log(
          "  返回的 adjustedImageUri:",
          finalImageUri.substring(0, 100),
        );
        console.log("  返回的 analysisResult 存在:", !!analysisData);
        console.log(
          "  方向是否调整:",
          analysisData?.orientationResult?.adjusted || false,
        );
        console.log("=".repeat(80));

        console.log("✅ Step 1 完成：AI 分析成功");
        setParallelStatus((prev) => ({
          ...prev,
          ai: { status: "success", message: "AI分析完成 ✓" },
          replicate: { status: "processing", message: "Replicate抠图中..." },
        }));
      } catch (aiError) {
        console.error("❌ AI 分析失败:", aiError);
        setParallelStatus((prev) => ({
          ...prev,
          ai: { status: "error", message: `AI分析失败: ${aiError.message}` },
        }));
        throw new Error(`AI分析失败: ${aiError.message}`);
      }
    } else {
      console.log("✅ 检测到已有 AI 分析结果，跳过 Step 1");
      // 🎯 如果有已保存的分析结果，优先使用调整后的 URI
      finalImageUri = analysisData.orientationAdjustedUri || imageUri;
      console.log(
        "📍 使用已保存的调整后 URI:",
        finalImageUri.substring(0, 100),
      );

      setParallelStatus((prev) => ({
        ...prev,
        ai: { status: "success", message: "复用已有分析 ✓" },
        replicate: { status: "processing", message: "Replicate抠图中..." },
      }));
    }

    // 🎯 Step 2-4: Replicate抠图 → Skia背景 → 保存
    console.log("=".repeat(80));
    console.log("📊 Step 2-4: 执行 抠图 → 背景 → 保存...");
    console.log("=".repeat(80));

    const parallelProcessConfig = {
      setFormData,
      setStep,
      categories,
      resetToInitialState,
      setParallelStatus,
      aiAnalysisResult: analysisData, // 🎯 使用实际的分析结果
    };

    const clothingInfo = {
      name: formData.name || "",
      color: formData.color || "",
      category_id: formData.category_id || null,
    };

    // 🎯 关键修复：使用 finalImageUri（已经是调整后的 URI）
    const imageUriForProcessing = finalImageUri;

    // 🔍 详细日志：追踪使用的图片URI
    console.log("=".repeat(80));
    console.log("🧭 [URI选择决策] 确定抠图使用的图片");
    console.log("=".repeat(80));
    console.log("📌 决策依据:");
    console.log("  1. 原始传入 imageUri:", imageUri.substring(0, 100));
    console.log(
      "  2. processImage 返回的 finalImageUri:",
      finalImageUri.substring(0, 100),
    );
    console.log("  3. 是否使用调整后的图片:", finalImageUri !== imageUri);
    console.log("");
    console.log("🎯 最终选择:");
    console.log("  使用的 URI:", imageUriForProcessing.substring(0, 100));
    console.log(
      "  是否调整:",
      analysisData?.orientationResult?.adjusted || false,
    );
    if (analysisData?.orientationResult?.adjusted) {
      console.log(
        "  调整角度:",
        analysisData.orientationResult.detectionResult?.appliedRotation,
      );
      console.log(
        "  调整原因:",
        analysisData.orientationResult.detectionResult?.reason,
      );
    }
    console.log("=".repeat(80));

    await removeBackground(
      imageUriForProcessing,
      setBackgroundRemoving,
      setBackgroundRemoved,
      setBackgroundRemovedImageUri,
      clothingInfo,
      parallelProcessConfig,
    );

    console.log("=".repeat(60));
    console.log("✅ 一键智能处理完成！");
    console.log("=".repeat(60));
  } catch (error) {
    console.error("=".repeat(60));
    console.error("❌ 一键智能处理失败:", error);
    console.error("=".repeat(60));
    setParallelStatus(null);
    throw error;
  }
}

/**
 * 启动并行处理流程（原有函数，保持向后兼容）
 *
 * 假设已有 AI 分析结果，直接执行：抠图 → 背景 → 保存
 */
export async function startParallelProcessing({
  imageUri,
  setBackgroundRemoving,
  setBackgroundRemoved,
  setBackgroundRemovedImageUri,
  setParallelStatus,
  setFormData,
  setStep,
  categories,
  resetToInitialState,
  formData,
  aiAnalysisResult,
}) {
  console.log("=".repeat(60));
  console.log("🚀 用户点击了一键智能处理按钮");
  console.log("=".repeat(60));

  // 🆕 检查是否有可复用的 AI 分析结果
  if (aiAnalysisResult) {
    console.log("✅ 发现已保存的 AI 分析结果，将复用以节省成本");
    console.log(
      "📊 分析结果时间戳:",
      new Date(aiAnalysisResult.timestamp).toLocaleString(),
    );
  } else {
    console.log("⚠️ 未找到已保存的 AI 分析结果，将重新分析");
  }

  // 准备并行处理配置
  const parallelProcessConfig = {
    setFormData,
    setStep,
    categories,
    resetToInitialState,
    setParallelStatus,
    aiAnalysisResult,
  };

  // 准备衣物基本信息（用于智能背景）
  const clothingInfo = {
    name: formData.name || "",
    color: formData.color || "",
    category_id: formData.category_id || null,
  };

  // 🎯 优先使用方向调整后的图片URI
  const imageUriForProcessing =
    aiAnalysisResult?.orientationAdjustedUri || imageUri;

  // 🔍 详细日志：追踪使用的图片URI
  console.log("=".repeat(60));
  console.log("🧭 确定抠图使用的图片:");
  console.log("=".repeat(60));
  console.log("  原始 imageUri 前100字符:", imageUri.substring(0, 100));
  console.log(
    "  AI调整后 URI 前100字符:",
    aiAnalysisResult?.orientationAdjustedUri?.substring(0, 100) || "无",
  );
  console.log(
    "  最终使用 URI 前100字符:",
    imageUriForProcessing.substring(0, 100),
  );
  console.log(
    "  是否使用调整后图片:",
    imageUriForProcessing === aiAnalysisResult?.orientationAdjustedUri
      ? "✅ 是"
      : "❌ 否",
  );
  console.log(
    "  方向是否已调整:",
    aiAnalysisResult?.orientationResult?.adjusted ? "✅ 是" : "❌ 否",
  );

  // 🚨 关键检查：确保使用的是正确的图片
  if (aiAnalysisResult?.orientationResult?.adjusted) {
    if (imageUriForProcessing === imageUri) {
      console.error("=".repeat(60));
      console.error("🚨 严重错误：方向已调整，但仍使用原始图片！");
      console.error("=".repeat(60));
      console.error(
        "  调整角度:",
        aiAnalysisResult.orientationResult.detectionResult?.appliedRotation,
      );
      console.error(
        "  调整原因:",
        aiAnalysisResult.orientationResult.detectionResult?.reason,
      );
      console.error(
        "  应该使用:",
        aiAnalysisResult.orientationAdjustedUri?.substring(0, 100),
      );
      console.error("  实际使用:", imageUriForProcessing.substring(0, 100));
      console.error("💥 这将导致 Replicate 抠图的方向错误！");
      console.error("🔧 请检查 aiAnalysisResult 是否正确传递");
      console.error("=".repeat(60));
    } else {
      console.log("=".repeat(60));
      console.log("✅ 方向检查通过：正确使用调整后的图片");
      console.log("=".repeat(60));
      console.log(
        "  调整角度:",
        aiAnalysisResult.orientationResult.detectionResult?.appliedRotation,
      );
      console.log(
        "  调整原因:",
        aiAnalysisResult.orientationResult.detectionResult?.reason,
      );
      console.log("=".repeat(60));
    }
  } else {
    console.log("ℹ️ 图片方向未调整，使用原始图片");
  }

  // 调用背景移除，启用并行处理模式
  console.log("=".repeat(60));
  console.log("🚀 调用 removeBackground...");
  console.log("=".repeat(60));

  await removeBackground(
    imageUriForProcessing,
    setBackgroundRemoving,
    setBackgroundRemoved,
    setBackgroundRemovedImageUri,
    clothingInfo,
    parallelProcessConfig,
  );
}
