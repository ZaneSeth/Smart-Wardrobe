/**
 * 智能背景处理器
 */

import { smartBackgroundAnalysis } from "../utils/smartBackground.js";
import { analyzeImageDimensions } from "./imageAnalysis.js";
import { addBackgroundDirectSizePreserving } from "./backgroundComposite.js";

/**
 * 🎨 智能背景添加核心函数 - 修复版本，支持尺寸保持
 * @param {string} transparentImageUrl - 透明图片URL或base64数据
 * @param {Object} clothingInfo - 衣物信息
 * @param {Object} imageInfo - 图片尺寸信息
 * @returns {Object} 处理结果
 */
export async function addSmartBackgroundWithSizePreservation(
  transparentImageUrl,
  clothingInfo = {},
  imageInfo = null,
) {
  console.log("🎨 智能背景添加开始（尺寸保持版本）...");
  console.log("👕 衣物信息:", clothingInfo);
  console.log("📏 输入图片尺寸信息:", imageInfo);

  const startTime = Date.now();

  try {
    // 智能背景分析
    const analysis = smartBackgroundAnalysis(clothingInfo);
    console.log("🧠 智能分析结果:", analysis);

    // 创建带背景的图片 - 传入尺寸信息
    const finalImage = await createImageWithBackgroundSizePreserving(
      transparentImageUrl,
      analysis.backgroundColor,
      imageInfo,
    );

    const processingTime = (Date.now() - startTime) / 1000;

    return {
      final_image: finalImage,
      background_color: analysis.backgroundColor,
      reasoning: analysis.reasoning,
      processing_time: processingTime,
    };
  } catch (error) {
    console.error("❌ 智能背景添加失败:", error);
    // 失败时返回原透明图片和默认背景
    return {
      final_image: transparentImageUrl,
      background_color: "#FFFFFF",
      reasoning: "背景添加失败，使用原透明图片",
      processing_time: 0,
    };
  }
}

/**
 * 🎨 智能背景添加核心函数 - 标准版本
 * @param {string} transparentImageUrl - 透明图片URL或base64数据
 * @param {Object} clothingInfo - 衣物信息
 * @returns {Object} 处理结果
 */
export async function addSmartBackground(
  transparentImageUrl,
  clothingInfo = {},
) {
  console.log("🎨 智能背景添加开始...");
  console.log("👕 衣物信息:", clothingInfo);

  const startTime = Date.now();

  try {
    // 智能背景分析
    const analysis = smartBackgroundAnalysis(clothingInfo);
    console.log("🧠 智能分析结果:", analysis);

    // 创建带背景的图片
    const finalImage = await createImageWithBackground(
      transparentImageUrl,
      analysis.backgroundColor,
    );

    const processingTime = (Date.now() - startTime) / 1000;

    return {
      final_image: finalImage,
      background_color: analysis.backgroundColor,
      reasoning: analysis.reasoning,
      processing_time: processingTime,
    };
  } catch (error) {
    console.error("❌ 智能背景添加失败:", error);
    // 失败时返回原透明图片和默认背景
    return {
      final_image: transparentImageUrl,
      background_color: "#FFFFFF",
      reasoning: "背景添加失败，使用原透明图片",
      processing_time: 0,
    };
  }
}

/**
 * 🖼️ 创建带背景的图片 - 修复版本，优先保持尺寸
 * @param {string} transparentImageUrl - 透明图片URL或base64数据
 * @param {string} backgroundColor - 背景颜色
 * @param {Object} imageInfo - 图片尺寸信息
 * @returns {string} 带背景的图片base64数据
 */
async function createImageWithBackgroundSizePreserving(
  transparentImageUrl,
  backgroundColor,
  imageInfo = null,
) {
  console.log("🖼️ 创建带背景图片（尺寸保持版本）:", backgroundColor);
  console.log("📏 已知尺寸信息:", imageInfo);

  try {
    // 获取透明图片的base64数据
    let imageData = transparentImageUrl;
    if (transparentImageUrl.startsWith("data:image/")) {
      imageData = transparentImageUrl.split(",")[1];
    }

    // 直接实现背景添加逻辑，优先保持尺寸
    console.log("🎨 直接处理背景添加（尺寸保持版本）...");

    const backgroundResult = await addBackgroundDirectSizePreserving(
      imageData,
      backgroundColor,
      imageInfo,
    );

    if (backgroundResult.success && backgroundResult.image_with_background) {
      return `data:image/png;base64,${backgroundResult.image_with_background}`;
    } else {
      return transparentImageUrl;
    }
  } catch (error) {
    console.error("❌ 创建带背景图片失败:", error);
    return transparentImageUrl; // 失败时返回原图
  }
}

/**
 * 🖼️ 创建带背景的图片 - 标准版本
 * @param {string} transparentImageUrl - 透明图片URL或base64数据
 * @param {string} backgroundColor - 背景颜色
 * @returns {string} 带背景的图片base64数据
 */
async function createImageWithBackground(transparentImageUrl, backgroundColor) {
  console.log("🖼️ 创建带背景图片:", backgroundColor);

  try {
    // 获取透明图片的base64数据
    let imageData = transparentImageUrl;
    if (transparentImageUrl.startsWith("data:image/")) {
      imageData = transparentImageUrl.split(",")[1];
    }

    // 分析图片尺寸
    const imageInfo = await analyzeImageDimensions(transparentImageUrl);

    // 直接实现背景添加逻辑
    console.log("🎨 直接处理背景添加...");

    const backgroundResult = await addBackgroundDirectSizePreserving(
      imageData,
      backgroundColor,
      imageInfo,
    );

    if (backgroundResult.success && backgroundResult.image_with_background) {
      return `data:image/png;base64,${backgroundResult.image_with_background}`;
    } else {
      return transparentImageUrl;
    }
  } catch (error) {
    console.error("❌ 创建带背景图片失败:", error);
    return transparentImageUrl; // 失败时返回原图
  }
}
