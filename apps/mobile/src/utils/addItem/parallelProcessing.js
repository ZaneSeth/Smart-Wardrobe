/**
 * 🚀 并行处理流程
 *
 * Replicate抠图完成后，自动并行执行：
 * - Skia添加背景 → ✅ 成功：存储带背景的图  ❌ 失败：降级存储原图
 * - GPT分析 → 成功后显示信息页
 */

import { Alert } from "react-native";
import { router } from "expo-router";
import {
  addBackgroundWithSkia,
  determineSmartBackgroundColor,
} from "./skiaBackgroundComposite";
import * as ImageManipulator from "expo-image-manipulator";

/**
 * Replicate抠图完成后的并行处理
 * @param {string} transparentImageUrl - Replicate返回的透明图URL
 * @param {string} originalImageUri - 原始图片URI
 * @param {object} clothingInfo - 衣物基本信息（用于智能背景）
 * @param {function} setFormData - 设置表单数据
 * @param {function} setStep - 设置步骤
 * @param {object} categories - 分类列表
 * @param {function} resetToInitialState - 重置到初始状态
 * @param {function} setParallelStatus - 设置并行状态
 * @param {function} setBackgroundRemovedImageUri - 🆕 更新抠图URI状态
 * @param {function} setBackgroundRemoved - 🆕 更新抠图完成状态
 * @param {object} aiAnalysisResult - 🆕 优化：已保存的 AI 分析结果（可选）
 */
export async function parallelProcessAfterReplicate({
  transparentImageUrl,
  originalImageUri,
  clothingInfo = {},
  setFormData,
  setStep,
  categories,
  resetToInitialState,
  setParallelStatus,
  setBackgroundRemovedImageUri,
  setBackgroundRemoved,
  aiAnalysisResult = null, // 🆕 新增参数：已保存的 AI 分析结果
}) {
  console.log("🚀 开始并行处理流程...");
  console.log("📋 透明图URL:", transparentImageUrl?.substring(0, 100));
  console.log("📋 原图URI:", originalImageUri?.substring(0, 100));
  console.log(
    "🧠 已保存的 AI 分析结果:",
    aiAnalysisResult ? "存在（将复用）" : "无（需要重新分析）",
  );

  // 设置并行状态
  setParallelStatus({
    skia: { status: "processing", message: "Skia添加背景中..." },
    gpt: {
      status: aiAnalysisResult ? "reusing" : "processing",
      message: aiAnalysisResult ? "复用已有分析..." : "GPT分析中...",
    },
  });

  try {
    // 🎯 优化：根据是否已有分析结果决定是否并行执行 GPT
    let skiaResult, gptResult;

    if (aiAnalysisResult) {
      // ✅ 已有分析结果 - 只执行 Skia，直接复用 GPT 结果
      console.log("✅ 检测到已有 AI 分析结果，跳过重复调用 GPT");
      console.log("📊 复用的分析结果:", {
        name: aiAnalysisResult.analysis?.name,
        category: aiAnalysisResult.analysis?.category_id,
        timestamp: new Date(aiAnalysisResult.timestamp).toLocaleString(),
      });

      // 只执行 Skia
      [skiaResult] = await Promise.allSettled([
        processSkiaBackground(transparentImageUrl, clothingInfo),
      ]);

      // 构造模拟的 fulfilled GPT 结果
      gptResult = {
        status: "fulfilled",
        value: {
          success: true,
          analysis: aiAnalysisResult.analysis,
          imageUrl: aiAnalysisResult.imageUrl,
          reused: true, // 标记为复用
        },
      };

      console.log("✅ AI 分析结果已复用，无需重复调用 GPT");
      setParallelStatus((prev) => ({
        ...prev,
        gpt: { status: "success", message: "已复用分析结果 ✓（节省成本）" },
      }));
    } else {
      // ❌ 无分析结果 - 并行执行 Skia 和 GPT
      console.log("⚠️ 未找到已有分析结果，将重新调用 GPT");
      [skiaResult, gptResult] = await Promise.allSettled([
        processSkiaBackground(transparentImageUrl, clothingInfo),
        processGptAnalysis(originalImageUri, categories),
      ]);
    }

    console.log("✅ 并行处理完成");
    console.log("📊 Skia结果:", skiaResult.status);
    console.log(
      "📊 GPT结果:",
      gptResult.status,
      gptResult.value?.reused ? "（复用）" : "（新分析）",
    );

    // 🎯 处理 Skia 结果 - 成功保存处理图，失败降级保存原图
    let savedItem = null;
    let isSkiaSuccess = false;
    let finalImageUri = null;

    if (skiaResult.status === "fulfilled" && skiaResult.value.success) {
      // ✅ Skia成功 - 保存带背景的处理图
      console.log("✅ Skia处理成功，保存带背景的图...");
      setParallelStatus((prev) => ({
        ...prev,
        skia: { status: "success", message: "Skia处理成功，正在存储..." },
      }));

      finalImageUri = skiaResult.value.finalImageUri;

      // 🆕 更新UI状态 - 让用户能看到抠图效果
      setBackgroundRemovedImageUri(finalImageUri);
      setBackgroundRemoved(true);
      console.log("🎨 UI状态已更新 - 用户可看到抠图效果");

      try {
        savedItem = await saveToDatabase({
          finalImageUri: finalImageUri, // 带背景的图
          transparentImageUrl,
          originalImageUri,
          formData: clothingInfo,
          isSkiaSuccess: true, // 标记成功
        });

        isSkiaSuccess = true;
        console.log("✅ 带背景的图已保存到数据库，ID:", savedItem.id);
        setParallelStatus((prev) => ({
          ...prev,
          skia: { status: "success", message: "已存储处理图 ✓" },
        }));
      } catch (saveError) {
        console.error("❌ 存储失败:", saveError);
        setParallelStatus((prev) => ({
          ...prev,
          skia: {
            status: "error",
            message: `存储失败: ${saveError.message}`,
          },
        }));
      }
    } else {
      // ❌ Skia失败 - 降级保存原图
      console.warn("⚠️ Skia处理失败，降级保存原图...");
      console.error("Skia失败原因:", skiaResult.reason);

      setParallelStatus((prev) => ({
        ...prev,
        skia: {
          status: "warning",
          message: "Skia失败，降级保存原图...",
        },
      }));

      try {
        savedItem = await saveToDatabase({
          finalImageUri: originalImageUri, // 使用原图
          transparentImageUrl,
          originalImageUri,
          formData: clothingInfo,
          isSkiaSuccess: false, // 标记失败
        });

        isSkiaSuccess = false;
        console.log("✅ 原图已保存到数据库（降级），ID:", savedItem.id);
        setParallelStatus((prev) => ({
          ...prev,
          skia: { status: "warning", message: "已降级保存原图 ⚠" },
        }));
      } catch (saveError) {
        console.error("❌ 降级保存也失败:", saveError);
        setParallelStatus((prev) => ({
          ...prev,
          skia: {
            status: "error",
            message: `降级保存失败: ${saveError.message}`,
          },
        }));
      }
    }

    // 处理 GPT 结果
    if (gptResult.status === "fulfilled" && gptResult.value.success) {
      const analysisSource = gptResult.value.reused
        ? "（复用已有分析）"
        : "（新分析）";
      console.log(`✅ GPT分析成功${analysisSource}，填充表单数据...`);

      setParallelStatus((prev) => ({
        ...prev,
        gpt: {
          status: "success",
          message: gptResult.value.reused ? "已复用分析结果 ✓" : "AI分析完成 ✓",
        },
      }));

      // 填充表单数据
      const analysis = gptResult.value.analysis;
      setFormData((prev) => ({
        ...prev,
        name: analysis.name || prev.name || "",
        color: analysis.color || prev.color || "",
        category_id: analysis.category_id || prev.category_id || null,
        season: analysis.season || prev.season || "spring_summer",
        tags: analysis.tags || prev.tags || [],
        size_info: analysis.size_info || prev.size_info || "",
        storage_location:
          analysis.storage_location || prev.storage_location || "",
      }));

      // 跳转到表单页
      console.log("📝 跳转到表单填写页面...");
      setStep("form");

      // 显示成功消息
      showParallelSuccessMessage(savedItem, analysis, isSkiaSuccess);
    } else {
      console.error("❌ GPT分析失败:", gptResult.reason);
      setParallelStatus((prev) => ({
        ...prev,
        gpt: {
          status: "error",
          message: `AI分析失败: ${gptResult.reason?.message || "未知错误"}`,
        },
      }));

      // GPT失败但图片已保存，让用户手动填写
      if (savedItem) {
        const imageType = isSkiaSuccess ? "处理图" : "原图";
        Alert.alert(
          "部分成功",
          `✅ 图片已成功保存到数据库（${imageType}）\n⚠️ AI分析失败，请手动填写信息`,
          [
            {
              text: "确定",
              onPress: () => setStep("form"),
            },
          ],
        );
      } else {
        Alert.alert("处理失败", "Skia和GPT处理都失败了，请重试", [
          {
            text: "重试",
            onPress: () => resetToInitialState(),
          },
          {
            text: "取消",
            style: "cancel",
          },
        ]);
      }
    }
  } catch (error) {
    console.error("❌ 并行处理失败:", error);
    Alert.alert("错误", `并行处理失败: ${error.message}`, [
      {
        text: "重试",
        onPress: () => resetToInitialState(),
      },
    ]);
  }
}

/**
 * 处理Skia背景添加
 */
async function processSkiaBackground(transparentImageUrl, clothingInfo) {
  console.log("=".repeat(80));
  console.log("🎨 [Skia背景合成] 开始处理");
  console.log("=".repeat(80));
  console.log("📍 接收到的 transparentImageUrl:", {
    前100字符: transparentImageUrl.substring(0, 100),
    长度: transparentImageUrl.length,
    类型: transparentImageUrl.startsWith("http")
      ? "HTTP URL"
      : transparentImageUrl.startsWith("data:")
        ? "data URI"
        : "未知",
  });
  console.log("⚠️ 关键检查：这是Replicate返回的URL，图片方向是否正确？");
  console.log("=".repeat(80));

  try {
    // 智能选择背景色
    const smartBackgroundColor = determineSmartBackgroundColor(clothingInfo);
    console.log("🌈 智能背景色:", smartBackgroundColor);

    console.log("=".repeat(80));
    console.log("🎨 调用 addBackgroundWithSkia");
    console.log("=".repeat(80));
    console.log("📍 输入参数:");
    console.log(
      "  transparentImageUrl 前100字符:",
      transparentImageUrl.substring(0, 100),
    );
    console.log("  背景色:", smartBackgroundColor);
    console.log("  质量:", 90);
    console.log("=".repeat(80));

    // 使用Skia添加背景
    const finalImageUri = await addBackgroundWithSkia(
      transparentImageUrl,
      smartBackgroundColor,
      {
        quality: 90,
      },
    );

    console.log("=".repeat(80));
    console.log("✅ [Skia完成] 背景添加成功");
    console.log("=".repeat(80));
    console.log("📍 返回的 finalImageUri:", {
      前100字符: finalImageUri.substring(0, 100),
      长度: finalImageUri.length,
      类型: finalImageUri.startsWith("data:")
        ? "data URI"
        : finalImageUri.startsWith("file://")
          ? "file://"
          : "未知",
      大小估算: Math.round((finalImageUri.length * 3) / 4 / 1024) + "KB",
    });
    console.log("🔍 URI对比:");
    console.log(
      "  输入 (transparent) 前30字符:",
      transparentImageUrl.substring(0, 30),
    );
    console.log("  输出 (final) 前30字符:", finalImageUri.substring(0, 30));
    console.log(
      "  是否相同:",
      transparentImageUrl === finalImageUri ? "是（异常）" : "否（正常）",
    );
    console.log("⚠️ 关键：最终图片的方向应该与输入的transparent图相同");
    console.log("   如果transparent图方向错误，这里的final图也会错误");
    console.log("=".repeat(80));

    return {
      success: true,
      finalImageUri,
      backgroundColor: smartBackgroundColor,
    };
  } catch (error) {
    console.error("=".repeat(80));
    console.error("❌ [Skia失败] 处理失败:", error);
    console.error("=".repeat(80));
    console.error("  错误消息:", error.message);
    console.error("  错误堆栈:", error.stack);
    console.error("=".repeat(80));
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * 处理GPT分析
 */
async function processGptAnalysis(originalImageUri, categories) {
  console.log("🧠 Step: GPT AI分析...");

  try {
    // 1. 压缩图片
    console.log("📐 压缩图片...");
    const result = await ImageManipulator.manipulateAsync(
      originalImageUri,
      [{ resize: { width: 800 } }],
      {
        compress: 0.9,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true,
      },
    );

    // 2. 转换为 base64 DataURI
    const base64DataUri = `data:image/jpeg;base64,${result.base64}`;
    console.log(
      "📊 Base64 size:",
      Math.round((base64DataUri.length * 3) / 4 / 1024),
      "KB",
    );

    // 3. 上传图片
    console.log("📤 上传图片...");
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
    console.log("✅ 图片上传成功:", imageUrl);

    // 4. 调用 GPT 分析
    console.log("🧠 调用GPT分析...");
    const analysisResponse = await fetch("/api/clothing/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image_url: imageUrl,
      }),
    });

    if (!analysisResponse.ok) {
      const errorText = await analysisResponse.text();
      throw new Error(
        `AI analysis failed: ${analysisResponse.status} - ${errorText}`,
      );
    }

    const analysisData = await analysisResponse.json();
    console.log("✅ GPT分析完成:", analysisData);

    if (analysisData.success && analysisData.analysis) {
      return {
        success: true,
        analysis: analysisData.analysis,
        imageUrl,
      };
    } else {
      throw new Error("Invalid analysis response");
    }
  } catch (error) {
    console.error("❌ GPT分析失败:", error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * 🆕 上传到数据库
 * @param {string} finalImageUri - 最终要保存的图片URI（处理图或原图）
 * @param {string} transparentImageUrl - 透明图URL（Replicate输出，HTTP URL）
 * @param {string} originalImageUri - 原始图片URI（本地file://）
 * @param {object} formData - 表单数据
 * @param {boolean} isSkiaSuccess - Skia处理是否成功
 */
async function saveToDatabase({
  finalImageUri,
  transparentImageUrl,
  originalImageUri,
  formData,
  isSkiaSuccess = true,
}) {
  console.log("💾 开始上传图片并保存到数据库...");
  console.log("🎯 Skia处理状态:", isSkiaSuccess ? "成功" : "失败降级");

  try {
    // 🆕 1️⃣ 上传原图到 Supabase（确保是HTTP URL）
    console.log("📤 上传原图到Supabase...");
    let originalImageUrl = null;

    try {
      const originalUploadResult = await uploadImageToSupabase(
        originalImageUri,
        "original",
      );

      if (originalUploadResult.success && originalUploadResult.url) {
        originalImageUrl = originalUploadResult.url;
        console.log("✅ 原图上传成功:", originalImageUrl);
      } else {
        console.warn("⚠️ 原图上传失败:", originalUploadResult.error);
      }
    } catch (uploadError) {
      console.warn("⚠️ 原图上传异常:", uploadError.message);
    }

    // 🆕 2️⃣ 上传处理图到 Supabase
    console.log("📤 上传处理图到Supabase...");
    let processedImageUrl = null;

    try {
      const processedUploadResult = await uploadImageToSupabase(
        finalImageUri,
        isSkiaSuccess ? "processed" : "fallback",
      );

      if (processedUploadResult.success && processedUploadResult.url) {
        processedImageUrl = processedUploadResult.url;
        console.log("✅ 处理图上传成功:", processedImageUrl);
      } else {
        console.warn("⚠️ 处理图上传失败:", processedUploadResult.error);
        throw new Error(`处理图上传失败: ${processedUploadResult.error}`);
      }
    } catch (uploadError) {
      console.error("❌ 处理图上传异常:", uploadError.message);
      throw uploadError;
    }

    // 🆕 3️⃣ 构建数据库记录（优先使用处理图）
    const clothingData = {
      name: formData.name || "新衣物",
      color: formData.color || "",
      category_id: formData.category_id || null,
      season: formData.season || "spring_summer",
      tags: formData.tags || [],
      size_info: formData.size_info || "",
      storage_location: formData.storage_location || "",
      image_url: processedImageUrl, // 主图：优先处理图
      processed_image_url: isSkiaSuccess ? processedImageUrl : null, // 处理图：仅Skia成功时有值
      original_image_url: originalImageUrl || originalImageUri, // ✅ 修正：优先HTTP URL，降级本地URI
      storage_type: isSkiaSuccess ? "processed" : "original",
      background_removal_applied: isSkiaSuccess, // 仅Skia成功时为true
    };

    console.log("💾 保存数据到数据库:", {
      ...clothingData,
      _debug: {
        Skia成功: isSkiaSuccess,
        主图类型: isSkiaSuccess ? "处理图" : "原图",
        有处理图: !!clothingData.processed_image_url,
        有原图HTTP: !!originalImageUrl,
        原图URL类型: originalImageUrl ? "HTTP" : "本地URI",
      },
    });

    const saveResponse = await fetch("/api/clothing", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(clothingData),
    });

    if (!saveResponse.ok) {
      const errorText = await saveResponse.text();
      throw new Error(`保存失败: ${errorText}`);
    }

    const savedItem = await saveResponse.json();
    console.log("✅ 保存成功，ID:", savedItem.id);

    return savedItem;
  } catch (error) {
    console.error("❌ 保存失败:", error);
    throw error;
  }
}

/**
 * 🆕 上传图片到Supabase
 * @param {string} imageUri - 图片URI（可能是 file:// 或 data:image//）
 * @param {string} type - 类型（original, processed, fallback）
 * @returns {Promise<{success: boolean, url?: string, error?: string}>}
 */
async function uploadImageToSupabase(imageUri, type = "processed") {
  try {
    console.log(`📤 上传图片到Supabase (${type})...`);

    // 如果是HTTP URL，直接返回
    if (imageUri.startsWith("http://") || imageUri.startsWith("https://")) {
      console.log("🌐 检测到HTTP URL，直接使用");
      return {
        success: true,
        url: imageUri,
      };
    }

    // 如果是data URI，直接上传
    if (imageUri.startsWith("data:image/")) {
      console.log("📦 检测到data URI，直接上传");

      const fileName = `clothing_${type}_${Date.now()}.jpg`;

      const response = await fetch("/api/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          base64: imageUri,
          type: "image/jpeg",
          name: fileName,
          fileName: fileName,
          folder: type === "original" ? "originals" : "processed",
          bucket: "clothing-images",
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText);
      }

      const responseData = await response.json();
      return {
        success: true,
        url: responseData.url,
        path: responseData.path,
      };
    }

    // file:// URI - 需要先压缩转换为base64再上传
    console.log("📁 检测到本地file URI，压缩后上传");

    const result = await ImageManipulator.manipulateAsync(
      imageUri,
      [{ resize: { width: 1024 } }],
      {
        compress: 0.8,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true,
      },
    );

    const base64DataUri = `data:image/jpeg;base64,${result.base64}`;
    const fileName = `clothing_${type}_${Date.now()}.jpg`;

    const response = await fetch("/api/upload", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        base64: base64DataUri,
        type: "image/jpeg",
        name: fileName,
        fileName: fileName,
        folder: type === "original" ? "originals" : "processed",
        bucket: "clothing-images",
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText);
    }

    const responseData = await response.json();
    return {
      success: true,
      url: responseData.url,
      path: responseData.path,
    };
  } catch (error) {
    console.error(`❌ 上传失败 (${type}):`, error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * 显示并行成功消息
 */
function showParallelSuccessMessage(savedItem, analysis, isSkiaSuccess) {
  const matchedCategory = analysis.category_id ? "已识别" : "未识别";
  const imageType = isSkiaSuccess ? "抠图+背景" : "原图";

  Alert.alert(
    "🎉 处理完成",
    `✅ 图片已自动保存（${imageType}）\n🧠 AI识别完成 - ${matchedCategory}分类\n\n请检查并完善信息`,
    [
      {
        text: "确定",
      },
    ],
  );
}
