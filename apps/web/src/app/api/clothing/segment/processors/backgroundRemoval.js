/**
 * 🚀 Replicate背景移除与添加处理器（带remove.bg回退）
 * 使用 Replicate API + cjwbw/rembg 模型实现高质量背景移除
 * 🔧 云端版本：专业级背景移除，支持remove.bg回退
 */

import { analyzeImageDimensions } from "./imageAnalysis.js";
import {
  addSmartBackgroundWithSizePreservation,
  addSmartBackground,
} from "./smartBackgroundProcessor.js";
import { removeBackgroundWithReplicate } from "./replicateApi.js";

/**
 * 🚀 AI背景移除 - Replicate优先，remove.bg回退
 * @param {string} base64Image - Base64图片数据
 * @param {Object} imageSize - 图片尺寸
 * @param {Object} options - 处理选项
 * @returns {Object} 处理结果
 */
export async function removeBackgroundWithAI(
  base64Image,
  imageSize,
  options = {},
) {
  console.log("🚀 removeBackgroundWithAI - 尝试Replicate，回退remove.bg");
  const startTime = Date.now();

  try {
    // 🚀 第一步：尝试使用 Replicate cjwbw/rembg 模型
    console.log("🔄 尝试Replicate背景移除...");

    const replicateOptions = {
      model: options.model || "u2netcloth", // 针对服装优化的模型
      alpha_matting: options.alpha_matting || false,
      alpha_matting_foreground_threshold:
        options.alpha_matting_foreground_threshold || 240,
      alpha_matting_background_threshold:
        options.alpha_matting_background_threshold || 10,
      alpha_matting_erode_size: options.alpha_matting_erode_size || 10,
    };

    const replicateResult = await removeBackgroundWithReplicate(
      base64Image,
      replicateOptions,
    );

    console.log("✅ Replicate背景移除成功！");

    // 如果需要智能背景，添加背景处理
    let finalResult = replicateResult;

    if (options.add_smart_background) {
      console.log("🎨 添加智能背景...");

      // 🔧 关键修复：先获取抠图后的真实尺寸
      console.log("📏 分析抠图后的图片尺寸...");
      let imageInfo = null;
      try {
        imageInfo = await analyzeImageDimensions(
          replicateResult.segmented_image,
        );
        console.log("✅ 获取抠图图片真实尺寸:", imageInfo);
      } catch (sizeError) {
        console.warn(
          "⚠️ 无法获取真实尺寸，使用尺寸保持版本:",
          sizeError.message,
        );
      }

      // 🎯 使用尺寸保持版本的智能背景处理
      const backgroundResult = await addSmartBackgroundWithSizePreservation(
        replicateResult.segmented_image,
        options.clothing_info,
        imageInfo, // 传递真实尺寸信息
      );

      console.log("✅ 智能背景添加完成（尺寸保持）", {
        背景色: backgroundResult.background_color,
        推理: backgroundResult.reasoning,
        处理时间: backgroundResult.processing_time,
        尺寸信息: imageInfo,
      });

      finalResult = {
        ...replicateResult,
        segmented_image: backgroundResult.final_image,
        analysis: {
          ...replicateResult.analysis,
          smart_background: {
            background_color: backgroundResult.background_color,
            background_reason: backgroundResult.reasoning,
            processing_time: backgroundResult.processing_time,
          },
          image_dimensions: imageInfo, // 记录尺寸信息
        },
        message: `${replicateResult.message}\n🎨 + 智能背景: ${backgroundResult.reasoning}`,
      };
    }

    const totalTime = (Date.now() - startTime) / 1000;
    finalResult.analysis.total_processing_time = totalTime;

    return finalResult;
  } catch (replicateError) {
    console.warn("⚠️ Replicate失败，尝试remove.bg回退:", replicateError.message);

    // 🔄 第二步：回退到remove.bg
    try {
      console.log("🔄 使用remove.bg回退方案...");

      const { processRemoveBgDirect } = await import("./removeBgApi.js");
      const removeBgResult = await processRemoveBgDirect(base64Image, "auto");

      const totalTime = (Date.now() - startTime) / 1000;

      // 转换remove.bg格式为标准格式
      const standardResult = {
        success: true,
        segmented_image: removeBgResult.segmented_image_url,
        mask_image: null, // remove.bg不提供单独的mask
        method: "remove.bg_fallback",
        confidence: 0.9, // remove.bg质量很高
        original_url: null,
        analysis: {
          background_removal: {
            service: "Remove.bg (回退方案)",
            quality: "professional",
            fallback_reason: replicateError.message.includes("402")
              ? "replicate_insufficient_credits"
              : "replicate_error",
            original_replicate_error: replicateError.message,
          },
          total_processing_time: totalTime,
          processing_steps: [
            "图片验证",
            "Replicate尝试 (失败)",
            "Remove.bg回退 (成功)",
          ],
        },
        message: `🔄 Replicate失败，已使用remove.bg专业回退方案\n原因: ${replicateError.message.includes("402") ? "Replicate积分不足" : "Replicate服务错误"}`,
      };

      console.log("✅ Remove.bg回退成功！");
      return standardResult;
    } catch (fallbackError) {
      console.error("❌ Replicate和remove.bg都失败了:", fallbackError);

      // 提供详细的错误信息
      const errorDetails = {
        replicate_error: replicateError.message,
        removebg_error: fallbackError.message,
        suggestions: [],
      };

      if (replicateError.message.includes("402")) {
        errorDetails.suggestions.push(
          "为Replicate账户充值: https://replicate.com/account/billing",
        );
      }

      if (fallbackError.message.includes("API")) {
        errorDetails.suggestions.push("检查remove.bg API密钥配置");
      }

      throw new Error(
        `背景移除完全失败:\nReplicate: ${replicateError.message}\nRemove.bg: ${fallbackError.message}\n建议: ${errorDetails.suggestions.join(", ")}`,
      );
    }
  }
}

/**
 * 🤖 Core ML背景移除 - 保持兼容性
 * @param {string} base64Image - Base64图片数据
 * @param {Object} imageSize - 图片尺寸
 * @param {Object} options - 处理选项
 * @returns {Object} 处理结果
 */
export async function removeBackgroundCoreML(
  base64Image,
  imageSize,
  options = {},
) {
  console.log("📱 removeBackgroundCoreML - 本地设备处理");

  // 在没有Core ML的环境下，回退到Replicate
  console.log("⚠️ Core ML不可用，回退到Replicate处理");
  return await removeBackgroundWithAI(base64Image, imageSize, {
    ...options,
    model: "u2net", // 使用通用模型作为回退
  });
}
