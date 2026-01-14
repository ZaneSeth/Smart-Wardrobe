import { Alert } from "react-native";
import * as ImageManipulator from "expo-image-manipulator";

/**
 * 🔒 EXIF 数据处理说明：
 * expo-image-manipulator 在处理图片时会自动移除所有 EXIF 元数据，包括：
 * - GPS 位置信息（保护隐私）
 * - 拍摄设备信息
 * - 拍摄时间
 * - 相机设置（光圈、快门速度等）
 * - 方向信息（我们已用 AI 检测替代）
 *
 * 这样做的好处：
 * 1. 保护用户隐私（移除GPS等敏感信息）
 * 2. 减小文件大小
 * 3. 避免方向信息冲突（我们使用AI智能检测）
 */

export async function rotateImage(imageUri, callback) {
  if (!imageUri) return;

  try {
    console.log("🔄 旋转图片，输入 URI:", imageUri.substring(0, 100));

    // 🔒 EXIF 会被自动移除
    const result = await ImageManipulator.manipulateAsync(
      imageUri,
      [{ rotate: 90 }],
      { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG },
    );

    console.log("✅ 旋转完成，新 URI:", result.uri.substring(0, 100));

    // 🎯 通过回调返回新的 URI，让调用者决定如何更新状态
    if (callback) {
      callback(result.uri);
    }
  } catch (error) {
    console.error("❌ 旋转图片失败:", error);
    Alert.alert("错误", "旋转图片失败");
  }
}

/**
 * 🔄 自动检测并调整衣物方向（使用 GPT-4o-mini 集成方案）
 * 注意：此功能现已集成到 AI 分析中，无需单独调用
 * @param {string} imageUri - 图片URI
 * @param {object} analysisResult - AI 分析结果（包含方向检测）
 */
export async function autoAdjustOrientation(imageUri, analysisResult) {
  if (!imageUri) return { uri: imageUri, adjusted: false };

  console.log("🧭 检查 AI 分析中的方向检测结果...");

  try {
    // 检查分析结果中是否包含方向信息
    if (!analysisResult || !analysisResult.orientation) {
      console.log("⚠️ 无方向检测结果，跳过自动调整");
      return {
        uri: imageUri,
        adjusted: false,
        reason: "无方向检测数据",
      };
    }

    const orientation = analysisResult.orientation;

    // 检查是否需要调整
    if (!orientation.needs_rotation || orientation.suggested_rotation === 0) {
      console.log("✅ 图片方向正确，无需调整");
      return {
        uri: imageUri,
        adjusted: false,
        detectionResult: {
          confidence: orientation.confidence,
          reason: orientation.reason || "方向正确",
          detected_features: orientation.detected_features,
        },
      };
    }

    // 应用旋转调整
    console.log("🔧 应用方向调整:", {
      rotation: orientation.suggested_rotation,
      reason: orientation.reason,
    });

    // 🔒 旋转时移除 EXIF 数据（包括原始的方向信息）
    const adjustedResult = await ImageManipulator.manipulateAsync(
      imageUri,
      [{ rotate: orientation.suggested_rotation }],
      { compress: 0.9, format: ImageManipulator.SaveFormat.JPEG },
    );

    console.log("✅ 方向调整完成:", {
      原图: imageUri.substring(0, 80),
      调整后: adjustedResult.uri.substring(0, 80),
      旋转角度: orientation.suggested_rotation,
    });

    return {
      uri: adjustedResult.uri,
      adjusted: true,
      detectionResult: {
        confidence: orientation.confidence,
        appliedRotation: orientation.suggested_rotation,
        reason: orientation.reason,
        detected_features: orientation.detected_features,
      },
    };
  } catch (error) {
    console.error("❌ 自动方向调整失败:", error);
    return {
      uri: imageUri,
      adjusted: false,
      error: error.message,
      fallback: true,
    };
  }
}

/**
 * 🔄 增强的图片处理流程 - AI 分析自动包含方向检测
 * @param {string} imageUri - 图片URI
 * @param {object} analysisResult - AI 分析结果（包含方向检测）
 */
export async function processImageWithOrientation(imageUri, analysisResult) {
  console.log("🚀 开始增强图片处理流程（使用 AI 集成方向检测）...");

  try {
    // Step 1: 基于 AI 分析结果进行方向调整
    const orientationResult = await autoAdjustOrientation(
      imageUri,
      analysisResult,
    );
    let processedUri = orientationResult.uri;

    // Step 2: 压缩处理
    const compressedResult = await compressImage(processedUri);

    return {
      uri: compressedResult.uri,
      width: compressedResult.width,
      height: compressedResult.height,
      orientationResult: orientationResult,
      processed: true,
    };
  } catch (error) {
    console.error("❌ 增强图片处理失败，回退到基本处理:", error);

    // Fallback: 基本压缩处理
    const basicResult = await compressImage(imageUri);
    return {
      uri: basicResult.uri,
      width: basicResult.width,
      height: basicResult.height,
      orientationResult: {
        uri: imageUri,
        adjusted: false,
        error: "处理失败，使用基本流程",
      },
      processed: false,
      fallback: true,
    };
  }
}

export async function compressImage(imageUri) {
  console.log("📷 压缩图片以适应API限制（同时移除EXIF元数据）...");
  console.log("   输入 URI:", imageUri?.substring(0, 100));

  // 🔒 获取图片信息时不保留 EXIF
  const imageInfo = await ImageManipulator.manipulateAsync(imageUri, [], {
    compress: 1,
    format: ImageManipulator.SaveFormat.JPEG,
  });

  console.log("📊 原图尺寸信息:", {
    uri: imageUri?.substring(0, 80),
    width: imageInfo.width || "unknown",
    height: imageInfo.height || "unknown",
  });

  let targetWidth = 1024;
  let compressionQuality = 0.8;

  if (imageInfo.width && imageInfo.width > 2000) {
    targetWidth = 800;
    compressionQuality = 0.7;
    console.log("📏 大图片检测，使用更激进的压缩");
  } else if (imageInfo.width && imageInfo.width > 1500) {
    targetWidth = 900;
    compressionQuality = 0.75;
    console.log("📏 中等大小图片，使用中等压缩");
  }

  // 🔒 压缩时移除所有 EXIF 元数据
  const compressedResult = await ImageManipulator.manipulateAsync(
    imageUri,
    [{ resize: { width: targetWidth } }],
    {
      compress: compressionQuality,
      format: ImageManipulator.SaveFormat.JPEG,
    },
  );

  console.log("🗜️ 图片压缩完成（EXIF已移除）:", {
    originalUri: imageUri?.substring(0, 80),
    compressedUri: compressedResult.uri.substring(0, 80),
    targetWidth,
    compressionQuality,
  });

  return compressedResult;
}

export async function imageToBase64(imageUri) {
  const response = await fetch(imageUri);
  const blob = await response.blob();

  const base64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result;
      if (result) {
        const base64Data = result.split(",")[1];
        resolve(base64Data);
      } else {
        reject(new Error("Failed to convert image to base64"));
      }
    };
    reader.onerror = () => reject(new Error("FileReader error"));
    reader.readAsDataURL(blob);
  });

  return base64;
}

export async function secondaryCompression(compressedUri) {
  console.log("⚠️ 文件仍然过大，进行二次压缩（移除EXIF）...");

  // 🔒 二次压缩时移除 EXIF
  const secondCompression = await ImageManipulator.manipulateAsync(
    compressedUri,
    [{ resize: { width: 600 } }],
    {
      compress: 0.6,
      format: ImageManipulator.SaveFormat.JPEG,
    },
  );

  const secondResponse = await fetch(secondCompression.uri);
  const secondBlob = await secondResponse.blob();

  console.log("📊 二次压缩后大小:", Math.round(secondBlob.size / 1024), "KB");

  const finalBase64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result;
      if (result) {
        const base64Data = result.split(",")[1];
        resolve(base64Data);
      } else {
        reject(new Error("Failed to convert compressed image to base64"));
      }
    };
    reader.onerror = () => reject(new Error("FileReader error"));
    reader.readAsDataURL(secondBlob);
  });

  return finalBase64;
}

export async function getImageSize(uri) {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    return blob.size;
  } catch (error) {
    console.error("❌ 获取图片大小失败:", error);
    return 0;
  }
}

export async function preCompressImage(uri, options = {}) {
  const { targetSizeMB = 0.8, minQuality = 0.2, maxAttempts = 8 } = options;

  console.log(`🎯 开始三层防护预压缩，目标大小: <${targetSizeMB}MB`);

  try {
    const originalSize = await getImageSize(uri);
    const originalSizeMB = originalSize / 1024 / 1024;

    const imageInfo = await ImageManipulator.manipulateAsync(uri, [], {
      compress: 1.0,
      format: ImageManipulator.SaveFormat.JPEG,
    });

    console.log(
      `📊 原始图片信息: 大小=${originalSizeMB.toFixed(2)}MB, 尺寸=${imageInfo.width}x${imageInfo.height}`,
    );

    if (originalSizeMB <= targetSizeMB) {
      console.log(
        `✅ 图片大小已符合要求（${originalSizeMB.toFixed(2)}MB ≤ ${targetSizeMB}MB），跳过预压缩`,
      );
      return uri;
    }

    let maxWidth;
    let initialQuality;

    if (originalSizeMB > 8) {
      maxWidth = 1200;
      initialQuality = 0.5;
      console.log("🚨 超大文件策略: 宽度=1200, 起始质量=0.5");
    } else if (originalSizeMB > 5) {
      maxWidth = 1400;
      initialQuality = 0.6;
      console.log("⚠️ 大文件策略: 宽度=1400, 起始质量=0.6");
    } else if (originalSizeMB > 3) {
      maxWidth = 1600;
      initialQuality = 0.65;
      console.log("📏 中大文件策略: 宽度=1600, 起始质量=0.65");
    } else {
      maxWidth = 1800;
      initialQuality = 0.7;
      console.log("✅ 普通文件策略: 宽度=1800, 起始质量=0.7");
    }

    if (imageInfo.width < maxWidth) {
      maxWidth = imageInfo.width;
      console.log(`📐 原始尺寸较小，保持原始宽度: ${maxWidth}px`);
    }

    let currentQuality = initialQuality;
    let currentWidth = maxWidth;
    let attempts = 0;

    while (attempts < maxAttempts) {
      const result = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: currentWidth } }],
        {
          format: ImageManipulator.SaveFormat.JPEG,
          compress: currentQuality,
        },
      );

      const size = await getImageSize(result.uri);
      const sizeMB = size / 1024 / 1024;

      const status = sizeMB <= targetSizeMB ? "✅" : "❌";
      console.log(
        `  🔍 尝试 ${attempts + 1}/${maxAttempts}: 宽=${currentWidth}px, 质量=${currentQuality.toFixed(2)}, 大小=${sizeMB.toFixed(2)}MB ${status}`,
      );

      if (sizeMB <= targetSizeMB) {
        const compressionRatio = ((1 - sizeMB / originalSizeMB) * 100).toFixed(
          1,
        );
        console.log(
          `🎉 预压缩成功! ${originalSizeMB.toFixed(2)}MB → ${sizeMB.toFixed(2)}MB (压缩率: ${compressionRatio}%, base64后预计: ~${(sizeMB * 1.33).toFixed(2)}MB)`,
        );
        return result.uri;
      }

      attempts++;

      if (currentQuality > minQuality) {
        currentQuality = Math.max(minQuality, currentQuality - 0.1);
        console.log(`  📉 降低质量到: ${currentQuality.toFixed(2)}`);
      } else if (currentWidth > 800) {
        currentWidth = Math.max(800, Math.round(currentWidth * 0.85));
        currentQuality = Math.max(0.6, initialQuality * 0.8);
        console.log(
          `  📏 缩小尺寸到: ${currentWidth}px, 重置质量: ${currentQuality.toFixed(2)}`,
        );
      } else {
        currentWidth = Math.max(600, currentWidth - 50);
        currentQuality = Math.max(minQuality, currentQuality - 0.05);
        console.log(
          `  🔥 极限压缩: 宽=${currentWidth}px, 质量=${currentQuality.toFixed(2)}`,
        );

        if (currentWidth <= 600 && currentQuality <= minQuality) {
          console.log(`⚠️ 已达压缩极限，使用当前结果`);
          break;
        }
      }
    }

    console.log("🔥 执行最后一次超激进压缩...");
    const finalResult = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: Math.max(600, currentWidth) } }],
      {
        format: ImageManipulator.SaveFormat.JPEG,
        compress: minQuality,
      },
    );

    const finalSize = await getImageSize(finalResult.uri);
    const finalSizeMB = finalSize / 1024 / 1024;
    const finalBase64MB = finalSizeMB * 1.33;

    console.log(
      `⚠️ 达到最大尝试次数，最终结果:`,
      `\n   📊 压缩后: ${finalSizeMB.toFixed(2)}MB (目标: ${targetSizeMB}MB)`,
      `\n   📤 base64后预计: ~${finalBase64MB.toFixed(2)}MB`,
      `\n   🎯 是否可能成功: ${finalBase64MB <= 2.0 ? "✅ 很可能" : "⚠️ 需观察"}`,
    );

    return finalResult.uri;
  } catch (error) {
    console.error("❌ 三层防护预压缩失败:", error);
    throw new Error(`预压缩失败: ${error.message}`);
  }
}
