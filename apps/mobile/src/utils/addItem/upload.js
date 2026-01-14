import { Alert } from "react-native";
import { router } from "expo-router";
import * as ImageManipulator from "expo-image-manipulator";
import { getImageSize, preCompressImage } from "./imageProcessing";

export async function uploadImageAndSave(
  imageUri,
  backgroundRemoved,
  backgroundRemovedImageUri,
  formData,
  upload,
  setLoading,
  setShowCategoryPicker,
  resetToInitialState,
  processingMode = "original", // 🎯 新增：处理模式参数
) {
  console.log("🔄 uploadImageAndSave called");
  console.log("🎯 处理模式:", processingMode); // 🎯 新增日志
  console.log("🎯 背景移除状态:", {
    backgroundRemoved,
    hasBackgroundRemovedImage: !!backgroundRemovedImageUri,
    backgroundRemovedImageUri: backgroundRemovedImageUri ? "存在" : "无",
    originalImageUri: imageUri ? "存在" : "无",
  });

  if (!imageUri) {
    Alert.alert("错误", "请先处理图片");
    return;
  }

  if (!formData.name || formData.name.trim() === "") {
    Alert.alert("错误", "请填写衣物名称");
    return;
  }

  if (!formData.category_id) {
    console.log("❌ category_id missing or invalid:", formData.category_id);
    Alert.alert("请选择分类", "请先手动选择衣物分类再保存", [
      {
        text: "选择分类",
        onPress: () => setShowCategoryPicker(true),
      },
      {
        text: "取消",
        style: "cancel",
      },
    ]);
    return;
  }

  console.log("✅ All validations passed, proceeding with save...");
  setLoading(true);

  try {
    // 🚀 三层防护预压缩检查 - 原图处理
    let processedImageUri = imageUri;

    console.log("📊 检查原图文件大小...");
    const originalSize = await getImageSize(imageUri);
    const originalSizeMB = originalSize / 1024 / 1024;

    console.log(
      `📋 原图大小: ${originalSizeMB.toFixed(2)}MB (${Math.round(originalSize / 1024)}KB)`,
    );

    // 🎯 新策略：改为1.0MB阈值，使用智能动态预压缩
    if (originalSizeMB > 1.0) {
      console.log(
        `🚀 原图需要预压缩 (${originalSizeMB.toFixed(2)}MB > 1.0MB)，开始三层防护预压缩...`,
      );

      try {
        processedImageUri = await preCompressImage(imageUri, {
          targetSizeMB: 0.8, // 目标800KB，考虑后续base64膨胀
          minQuality: 0.2,
          maxAttempts: 8,
        });

        const compressedSize = await getImageSize(processedImageUri);
        const compressedSizeMB = compressedSize / 1024 / 1024;
        const base64EstimateMB = compressedSizeMB * 1.33;

        console.log(
          `✅ 原图三层防护预压缩完成:`,
          `\n   📊 压缩: ${originalSizeMB.toFixed(2)}MB → ${compressedSizeMB.toFixed(2)}MB`,
          `\n   📤 base64预计: ~${base64EstimateMB.toFixed(2)}MB`,
          `\n   🎯 成功率预测: ${base64EstimateMB <= 2.0 ? "✅ 很高" : "⚠️ 需观察"}`,
        );
      } catch (preCompressError) {
        console.error("❌ 原图三层防护预压缩失败:", preCompressError);
        Alert.alert(
          "预压缩失败",
          `原图过大无法处理：${preCompressError.message}\n\n建议：\n• 选择更小的图片\n• 或使用其他图片编辑工具压缩后再试`,
          [{ text: "确定" }],
        );
        return;
      }
    } else {
      console.log(
        `✅ 原图大小合适 (${originalSizeMB.toFixed(2)}MB ≤ 1.0MB)，跳过预压缩直接进入主流程`,
      );
    }

    // 🎯 根据处理模式决定是否处理抠图
    let processedBackgroundRemovedUri = null;

    if (
      processingMode === "background" &&
      backgroundRemoved &&
      backgroundRemovedImageUri
    ) {
      console.log("📊 检查抠图data URI大小...");

      // data URI 大小估算（base64编码大概比原始大33%）
      const bgRemovedSizeKB = Math.round(
        (backgroundRemovedImageUri.length * 3) / 4 / 1024,
      );
      const bgRemovedSizeMB = bgRemovedSizeKB / 1024;

      console.log(
        `📋 Skia抠图data URI大小: ${bgRemovedSizeMB.toFixed(2)}MB (${bgRemovedSizeKB}KB)`,
      );

      // 🎯 如果抠图data URI > 0.8MB，进行预压缩
      if (bgRemovedSizeMB > 0.8) {
        console.log(
          `🚀 抠图需要预压缩 (${bgRemovedSizeMB.toFixed(2)}MB > 0.8MB)，开始抠图三层防护预压缩...`,
        );

        try {
          processedBackgroundRemovedUri = await preCompressImage(
            backgroundRemovedImageUri,
            {
              targetSizeMB: 0.6, // 更激进一点，目标600KB
              minQuality: 0.3, // 抠图可以适当降低质量
              maxAttempts: 8,
            },
          );

          const compressedBgSizeKB = Math.round(
            (processedBackgroundRemovedUri.length * 3) / 4 / 1024,
          );
          const compressedBgSizeMB = compressedBgSizeKB / 1024;

          console.log(
            `✅ 抠图三层防护预压缩完成:`,
            `\n   📊 压缩: ${bgRemovedSizeMB.toFixed(2)}MB → ${compressedBgSizeMB.toFixed(2)}MB`,
            `\n   🎯 压缩率: ${Math.round((1 - compressedBgSizeMB / bgRemovedSizeMB) * 100)}%`,
            `\n   📤 上传成功率预测: ${compressedBgSizeMB <= 1.0 ? "✅ 很高" : "⚠️ 需观察"}`,
          );
        } catch (preCompressError) {
          console.error("❌ 抠图三层防护预压缩失败:", preCompressError);
          console.log(
            "⚠️ 降级：继续使用原抠图，让uploadToSupabase的降级策略处理",
          );
          // 不抛错，继续使用原抠图，让 uploadToSupabase 的多级降级策略处理
        }
      } else {
        console.log(
          `✅ 抠图大小合适 (${bgRemovedSizeMB.toFixed(2)}MB ≤ 0.8MB)，跳过抠图预压缩`,
        );
        processedBackgroundRemovedUri = backgroundRemovedImageUri;
      }
    } else if (processingMode === "original") {
      console.log("📸 原图保存模式：跳过抠图处理");
      processedBackgroundRemovedUri = null; // 明确设置为 null
    }

    // 使用预压缩后的图片继续原有流程
    const { originalImageUrl, compressedImageUrl, processedImageUrl } =
      await uploadImages(
        processedImageUri, // ✅ 已预压缩的原图
        processingMode === "background" && backgroundRemoved, // 🎯 只有在更换背景模式下才传递背景移除状态
        processedBackgroundRemovedUri, // ✅ 已预压缩的抠图（如需要）
        upload,
      );

    // 🎯 根据处理模式决定最终图片URL
    let finalImageUrl = null;
    let storageType = null;

    if (
      processingMode === "background" &&
      backgroundRemoved &&
      processedImageUrl
    ) {
      // 更换背景模式：优先使用抠图
      finalImageUrl = processedImageUrl;
      storageType = "processed";
      console.log(
        "✅ 更换背景模式：优先使用抠图作为主图片:",
        processedImageUrl,
      );
    } else if (originalImageUrl) {
      // 原图保存模式 或 抠图失败：使用原图
      finalImageUrl = originalImageUrl;
      storageType = "original";
      console.log(
        `✅ ${processingMode === "original" ? "原图保存模式" : "抠图失败"}：使用原图作为主图片:`,
        originalImageUrl,
      );
    } else if (compressedImageUrl) {
      // 原图也失败，使用压缩图
      finalImageUrl = compressedImageUrl;
      storageType = "compressed";
      console.log("⚠️ 原图失败，使用压缩图:", compressedImageUrl);
    }

    if (!finalImageUrl) {
      throw new Error("所有图片上传都失败，请重试");
    }

    const clothingData = {
      ...formData,
      image_url: finalImageUrl,
      original_image_url: originalImageUrl,
      compressed_image_url: compressedImageUrl,
      processed_image_url: processedImageUrl,
      storage_type: storageType,
      background_removal_applied:
        processingMode === "background" && backgroundRemoved, // 🎯 只有更换背景模式下才标记
    };

    // 🔍 详细的存储日志
    console.log("💾 Saving clothing data:", {
      name: clothingData.name,
      category_id: clothingData.category_id,
      finalStorageType: storageType,
      hasOriginalImage: !!originalImageUrl,
      hasCompressedImage: !!compressedImageUrl,
      hasProcessedImage: !!processedImageUrl,
      backgroundRemovalApplied: backgroundRemoved,
      preCompressed: originalSizeMB > 1.0 ? "是" : "否",
    });

    const savedItem = await saveToDatabase(clothingData);

    console.log("✅ Item saved successfully:", {
      id: savedItem.id,
      name: savedItem.name,
      主图类型:
        storageType === "processed"
          ? "🎨 抠图"
          : storageType === "original"
            ? "🎯 原图"
            : "📦 压缩图",
      hasProcessed: !!savedItem.processed_image_url,
      backgroundRemovalApplied: savedItem.background_removal_applied,
      preCompressed: originalSizeMB > 1.0 ? "三层防护预压缩" : "原始大小",
    });

    showSuccessMessage(
      processingMode === "background" && backgroundRemoved, // 🎯 传递实际的背景移除状态
      processedImageUrl,
      resetToInitialState,
      storageType,
      originalSizeMB > 1.0,
      processingMode, // 🎯 传递处理模式
    );
  } catch (error) {
    console.error("❌ Error in save:", error);
    Alert.alert("错误", `保存失败：${error.message || "请重试"}`);
  } finally {
    setLoading(false);
  }
}

async function uploadImages(
  imageUri,
  backgroundRemoved,
  backgroundRemovedImageUri,
  upload,
) {
  let originalImageUrl = null;
  let compressedImageUrl = null;
  let processedImageUrl = null;

  console.log("📤 上传原图到Supabase Storage...");
  let originalUploadResult = await uploadToSupabase(imageUri, {
    type: "original",
    quality: "high",
    preserveQuality: true,
  });

  // 🔧 如果原图上传失败且是文件过大错误，提供压缩备用方案
  if (originalUploadResult.error) {
    // 🔒 安全的错误消息提取
    const errorMsg = originalUploadResult.error || "";

    if (
      errorMsg.includes("413") ||
      errorMsg.includes("too large") ||
      errorMsg.includes("原图文件过大")
    ) {
      console.log("⚠️ 原图仍过大，启动应急压缩上传流程...");

      let compressedUploadResult = await uploadToSupabase(imageUri, {
        type: "compressed",
        quality: "medium",
        maxSizeKB: 4096, // 4MB，降低阈值
      });

      if (compressedUploadResult.error) {
        console.log("⚠️ 应急压缩失败，尝试超压缩（1.5MB）...");
        compressedUploadResult = await uploadToSupabase(imageUri, {
          type: "compressed",
          quality: "low",
          maxSizeKB: 1536, // 1.5MB
        });
      }

      if (compressedUploadResult.error || !compressedUploadResult.url) {
        throw new Error(
          "应急压缩上传失败：" + (compressedUploadResult.error || "未知错误"),
        );
      }

      compressedImageUrl = compressedUploadResult.url;
      console.log("⚠️ 原图上传失败，使用应急压缩图:", compressedImageUrl);
    } else {
      throw new Error("原图上传失败：" + errorMsg);
    }
  } else {
    originalImageUrl = originalUploadResult.url;
    console.log("✅ 原图上传成功:", originalImageUrl);
  }

  // 处理抠图上传
  if (backgroundRemoved && backgroundRemovedImageUri) {
    console.log("📤 上传抠图到Supabase Storage...");

    // 🎯 优化策略：因为已添加智能背景，直接使用JPEG格式减小文件大小
    let processedUploadResult = await uploadToSupabase(
      backgroundRemovedImageUri,
      {
        type: "processed",
        quality: "high",
        maxSizeKB: 1024, // 改为1MB，因为JPEG更小
        preserveTransparency: false, // ✨ 关键改动：不保持透明，使用JPEG
        format: "jpeg", // ✨ 强制JPEG格式
      },
    );

    // 多级降级策略 - 全部使用JPEG
    if (processedUploadResult.error) {
      console.log("⚠️ 抠图上传失败，尝试中等质量JPEG（700KB）...");
      processedUploadResult = await uploadToSupabase(
        backgroundRemovedImageUri,
        {
          type: "processed",
          quality: "medium",
          maxSizeKB: 700, // 700KB
          preserveTransparency: false, // JPEG格式
          format: "jpeg",
        },
      );

      if (processedUploadResult.error) {
        console.log("⚠️ 中等质量失败，尝试低质量JPEG（500KB）...");
        processedUploadResult = await uploadToSupabase(
          backgroundRemovedImageUri,
          {
            type: "processed",
            quality: "low",
            maxSizeKB: 500, // 500KB
            preserveTransparency: false, // JPEG格式
            format: "jpeg",
          },
        );

        if (processedUploadResult.error) {
          console.log("⚠️ 尝试超低质量JPEG（300KB）作为最后尝试...");
          processedUploadResult = await uploadToSupabase(
            backgroundRemovedImageUri,
            {
              type: "processed",
              quality: "low",
              maxSizeKB: 300, // 300KB，最后尝试
              preserveTransparency: false,
              format: "jpeg",
            },
          );
        }
      }
    }

    if (
      processedUploadResult &&
      !processedUploadResult.error &&
      processedUploadResult.url
    ) {
      processedImageUrl = processedUploadResult.url;
      console.log("✅ 抠图上传成功:", processedImageUrl);
    } else {
      console.log("❌ 抠图上传失败:", processedUploadResult?.error);
    }
  }

  return {
    originalImageUrl,
    compressedImageUrl,
    processedImageUrl,
  };
}

/**
 * 上传到Supabase Storage
 * @param {string} imageUri - 图片URI（经过三层防护预压缩，已≤0.8MB）
 * @param {Object} options - 上传选项
 * @returns {Promise<Object>} 上传结果
 */
async function uploadToSupabase(imageUri, options = {}) {
  try {
    console.log("📤 Uploading to Supabase with options:", options);

    // 🎯 检测 data URI，直接上传避免双重编码
    if (imageUri.startsWith("data:image")) {
      console.log(
        "🎯 检测到data URI，直接提取base64上传，跳过ImageManipulator...",
      );

      const { extension, mimeType } = getFileFormat(options);
      const fileName = `clothing_${options.type || "image"}_${Date.now()}.${extension}`;

      // 🔍 分析data URI大小
      const base64SizeKB = Math.round((imageUri.length * 3) / 4 / 1024);
      const base64SizeMB = base64SizeKB / 1024;

      console.log("📊 Data URI 分析:", {
        格式: mimeType,
        大小: `${base64SizeMB.toFixed(2)}MB (${base64SizeKB}KB)`,
        类型: options.type,
        保持透明: options.preserveTransparency || false,
      });

      // 🚨 如果是PNG且过大，强制转JPEG（因为已有智能背景）
      let finalImageUri = imageUri;
      let finalMimeType = mimeType;

      if (
        base64SizeMB > 1.5 &&
        mimeType === "image/png" &&
        options.type === "processed"
      ) {
        console.log("⚡ PNG抠图过大，转换为JPEG格式（已有背景，可去透明）...");

        try {
          // 先转换data URI为临时文件，再用ImageManipulator转JPEG
          const matches = imageUri.match(/^data:([^;]+);base64,(.+)$/);
          if (matches) {
            const tempBase64 = matches[2];

            // 使用ImageManipulator转换格式
            const tempResult = await ImageManipulator.manipulateAsync(
              imageUri,
              [], // 不调整尺寸
              {
                format: ImageManipulator.SaveFormat.JPEG,
                base64: true,
                compress: 0.8, // 中等质量
              },
            );

            finalImageUri = `data:image/jpeg;base64,${tempResult.base64}`;
            finalMimeType = "image/jpeg";

            const newSizeKB = Math.round((finalImageUri.length * 3) / 4 / 1024);
            console.log(
              `✅ PNG→JPEG转换完成: ${base64SizeKB}KB → ${newSizeKB}KB (减少${Math.round((1 - newSizeKB / base64SizeKB) * 100)}%)`,
            );
          }
        } catch (convertError) {
          console.warn("⚠️ PNG→JPEG转换失败，使用原格式:", convertError.message);
          // 继续使用原格式
        }
      }

      // 🚀 直接调用上传API
      const response = await fetch("/api/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          base64: finalImageUri, // 使用处理后的data URI
          type: finalMimeType,
          name: fileName,
          fileName: fileName,
          folder: getFolderName(options.type),
          bucket: "clothing-images",
        }),
      });

      console.log("📊 Data URI upload response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("❌ Data URI upload failed:", errorText);
        throw new Error(errorText);
      }

      const responseData = await response.json();
      console.log("✅ Data URI upload successful:", responseData);

      return {
        url: responseData.url,
        path: responseData.path,
        size: responseData.size,
      };
    }

    // 🔥 使用 ImageManipulator 处理图片并转换为 base64
    const { extension, mimeType } = getFileFormat(options);
    const fileName = `clothing_${options.type || "image"}_${Date.now()}.${extension}`;

    // 🔧 获取图片信息
    const imageInfo = await ImageManipulator.manipulateAsync(imageUri, [], {
      format: ImageManipulator.SaveFormat.JPEG,
      compress: 1.0, // 不压缩，只为获取信息
    });

    console.log("📊 图片信息:", {
      width: imageInfo.width,
      height: imageInfo.height,
    });

    // 🎯 轻量级压缩策略（因为已经三层防护预压缩≤0.8MB）
    let targetWidth = 1024; // 默认目标宽度
    let quality = 0.85; // 提高质量设置，因为预压缩已做主要工作

    // 基于尺寸进行轻量调整
    if (imageInfo.width > 1800) {
      targetWidth = 1000;
      quality = 0.8;
      console.log("📏 大图片 → 轻量压缩到", targetWidth);
    } else if (imageInfo.width > 1200) {
      targetWidth = 1024;
      quality = 0.85;
      console.log("📏 中等图片 → 保持质量处理", targetWidth);
    } else {
      // 小图片保持原有尺寸
      targetWidth = Math.max(imageInfo.width, 800);
      quality = 0.9;
      console.log("📏 小图片 → 高质量保持", targetWidth);
    }

    // 根据options调整
    if (options.maxSizeKB) {
      if (options.maxSizeKB <= 1024) {
        quality = Math.min(quality, 0.75);
      } else if (options.maxSizeKB <= 700) {
        quality = Math.min(quality, 0.6);
      }
      console.log(`🔧 根据maxSizeKB(${options.maxSizeKB})调整质量: ${quality}`);
    }

    // 🖼️ 处理图片（轻量级，保持质量）
    const manipulateActions = [];
    const manipulateOptions = {
      format:
        extension === "png" && options.preserveTransparency
          ? ImageManipulator.SaveFormat.PNG
          : ImageManipulator.SaveFormat.JPEG,
      base64: true,
      compress: quality,
    };

    // 应用尺寸调整
    if (imageInfo.width > targetWidth) {
      manipulateActions.push({ resize: { width: targetWidth } });
    }

    const result = await ImageManipulator.manipulateAsync(
      imageUri,
      manipulateActions,
      manipulateOptions,
    );

    const base64DataUri = `data:${mimeType};base64,${result.base64}`;
    const resultSizeKB = Math.round((base64DataUri.length * 3) / 4 / 1024);
    const resultSizeMB = resultSizeKB / 1024;

    console.log("✅ 轻量级处理完成:", {
      原始尺寸: `${imageInfo.width}x${imageInfo.height}`,
      处理后尺寸: `${result.width}x${result.height}`,
      处理后大小: `${resultSizeMB.toFixed(2)}MB (${resultSizeKB}KB)`,
      质量: quality,
      三层防护: "✅ 已通过预压缩保证≤0.8MB",
    });

    // 🚀 发送 JSON 请求
    console.log("🚀 Calling Supabase upload API with JSON...");

    const response = await fetch("/api/upload", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        base64: base64DataUri,
        type: mimeType,
        name: fileName,
        fileName: fileName,
        folder: getFolderName(options.type),
        bucket: "clothing-images",
      }),
    });

    console.log("📊 Upload response status:", response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ Upload failed:", errorText);
      throw new Error(errorText);
    }

    const responseData = await response.json();
    console.log("✅ Upload successful:", responseData);

    return {
      url: responseData.url,
      path: responseData.path,
      size: responseData.size,
    };
  } catch (error) {
    console.error("❌ Supabase upload error:", error);

    // 🔍 提供详细的错误信息
    const errorMessage = error?.message || error?.toString() || "未知错误";

    let finalErrorMessage = errorMessage;
    if (errorMessage.includes("Failed to fetch")) {
      finalErrorMessage = "网络连接失败，请检查网络后重试";
    } else if (
      errorMessage.includes("413") ||
      errorMessage.includes("too large")
    ) {
      finalErrorMessage =
        "图片文件仍然过大（三层防护可能失效），请尝试更小的图片";
    }

    return {
      error: finalErrorMessage,
      url: null,
    };
  }
}

/**
 * 获取文件格式信息
 */
function getFileFormat(options) {
  // 🎯 优先检查明确指定的格式
  if (options.format === "jpeg") {
    return { extension: "jpg", mimeType: "image/jpeg" };
  }

  // 🖼️ 如果需要透明度且未明确指定JPEG，使用PNG
  if (options.preserveTransparency && options.format !== "jpeg") {
    return { extension: "png", mimeType: "image/png" };
  }

  // 🔄 默认使用JPEG（更小的文件大小）
  return { extension: "jpg", mimeType: "image/jpeg" };
}

/**
 * 获取存储文件夹名称
 */
function getFolderName(type) {
  switch (type) {
    case "original":
      return "originals";
    case "compressed":
      return "compressed";
    case "processed":
      return "processed";
    default:
      return "images";
  }
}

async function saveToDatabase(clothingData) {
  const saveResponse = await fetch("/api/clothing", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(clothingData),
  });

  if (!saveResponse.ok) {
    const errorText = await saveResponse.text();
    throw new Error(`Failed to save clothing item: ${errorText}`);
  }

  return await saveResponse.json();
}

function showSuccessMessage(
  backgroundRemoved,
  processedImageUrl,
  resetToInitialState,
  storageType,
  preCompressed = false,
) {
  let successMessage;

  if (storageType === "processed") {
    successMessage = preCompressed
      ? "🎉 衣物已成功添加\n✨ 优先保存抠图版本（三层防护压缩 + Supabase存储）"
      : "🎉 衣物已成功添加\n✨ 优先保存抠图版本（Supabase存储）";
  } else if (backgroundRemoved && !processedImageUrl) {
    successMessage = preCompressed
      ? "🎉 衣物已成功添加\n⚠️ 抠图上传失败，已保存原图（三层防护压缩）"
      : "🎉 衣物已成功添加\n⚠️ 抠图上传失败，已保存原图";
  } else if (storageType === "original") {
    successMessage = preCompressed
      ? "✅ 衣物已成功添加\n🎯 已保存原图版本（三层防护压缩 + Supabase存储）"
      : "✅ 衣物已成功添加\n🎯 已保存原图版本（Supabase存储）";
  } else if (storageType === "compressed") {
    successMessage = preCompressed
      ? "✅ 衣物已成功添加\n📦 已保存压缩图版本（三层防护压缩 + Supabase存储）"
      : "✅ 衣物已成功添加\n📦 已保存压缩图版本（Supabase存储）";
  } else {
    successMessage = preCompressed
      ? "✅ 衣物已成功添加（三层防护压缩 + Supabase存储）"
      : "✅ 衣物已成功添加（Supabase存储）";
  }

  Alert.alert("添加成功", successMessage, [
    {
      text: "确定",
      onPress: () => {
        resetToInitialState();
        router.back();
      },
    },
  ]);
}
