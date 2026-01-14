import { useState } from "react";
import { Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import {
  processConcurrently,
  retryWithBackoff,
  calculateDynamicTimeout,
  fetchWithTimeout,
  monitorPerformance,
  OPTIMIZATION_CONFIG,
} from "../processingOptimization";

export function useBatchImport(upload, initialImages = []) {
  // 🔥 修复：将 ImagePicker.assets 格式转换为内部格式
  const formattedInitialImages = initialImages.map((asset, index) => ({
    id: Date.now() + index,
    uri: asset.uri,
    width: asset.width,
    height: asset.height,
    fileSize: asset.fileSize,
    mimeType: asset.mimeType || "image/jpeg",
    type: asset.type || "image/jpeg",
    status: "pending",
  }));

  const [selectedImages, setSelectedImages] = useState(formattedInitialImages);
  const [uploadingStates, setUploadingStates] = useState({});
  const [completedCount, setCompletedCount] = useState(0);
  const [batchBackgroundRemovalEnabled, setBatchBackgroundRemovalEnabled] =
    useState(true);
  const [batchBackgroundRemovalOptions, setBatchBackgroundRemovalOptions] =
    useState({
      processing_type: "replicate", // 🚀 修复：使用 Replicate
      replicate_model: "u2netcloth", // 🚀 针对衣物优化的模型
      keep_original: true,
      add_smart_background: false, // 🎨 智能背景（可选）
      alpha_matting: false, // Alpha抠图（可选）
      alpha_matting_foreground_threshold: 240,
      alpha_matting_background_threshold: 10,
      alpha_matting_erode_size: 10,
    });

  // 🎯 新增：并发控制
  const [concurrency, setConcurrency] = useState(
    OPTIMIZATION_CONFIG.concurrency.default,
  );

  const pickMultipleImages = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 1.0, // 🔥 改为原图质量，让压缩配置全权决定最终质量
        exif: false,
      });

      if (!result.canceled && result.assets) {
        const newImages = result.assets.map((asset, index) => ({
          id: Date.now() + index,
          uri: asset.uri,
          width: asset.width,
          height: asset.height,
          fileSize: asset.fileSize,
          mimeType: asset.mimeType || "image/jpeg",
          type: asset.type || "image/jpeg",
          status: "pending",
        }));
        setSelectedImages((prev) => [...prev, ...newImages]);
      }
    } catch (error) {
      console.error("Error picking images:", error);
      Alert.alert("错误", "选择图片失败，请重试");
    }
  };

  const removeImage = (imageId) => {
    setSelectedImages((prev) => prev.filter((img) => img.id !== imageId));
  };

  const clearAll = () => {
    setSelectedImages([]);
    setCompletedCount(0);
    setUploadingStates({});
  };

  const getUncategorizedCategoryId = async () => {
    try {
      const timeout = calculateDynamicTimeout("databaseSave");
      const response = await fetchWithTimeout("/api/categories", {}, timeout);

      if (response.ok) {
        const data = await response.json();
        const uncategorized = data.categories.find(
          (cat) => cat.name === "未分类",
        );
        return uncategorized?.id || 1;
      }
    } catch (error) {
      console.error("Error fetching uncategorized category:", error);
    }
    return 1;
  };

  // 🔥 修复后的单张图片处理函数 - 使用渐进式压缩策略
  const processSingleImage = async (image, index) => {
    return await monitorPerformance(`Process Image ${index + 1}`, async () => {
      try {
        console.log(
          `🔄 Processing image ${index + 1}:`,
          image.name || `衣物 ${index + 1}`,
        );

        // 更新状态为处理中
        setSelectedImages((prev) =>
          prev.map((img) =>
            img.id === image.id ? { ...img, status: "uploading" } : img,
          ),
        );
        setUploadingStates((prev) => ({ ...prev, [image.id]: true }));

        // ========== 步骤1: 上传图片（🔥 使用修复后的渐进式压缩策略） ==========
        const uploadResult = await retryWithBackoff(
          async () => {
            console.log(`📤 Uploading image via reactNativeAsset...`);
            console.log(`   原图尺寸: ${image.width}x${image.height}`);
            console.log(
              `   文件大小: ${image.fileSize ? Math.round(image.fileSize / 1024) + "KB" : "unknown"}`,
            );

            // 🔥 修复：定义渐进式压缩策略，确保图片质量
            const uploadStrategies = [
              {
                maxSizeKB: 1200,
                maxDimensionPx: 1280,
                name: "优化压缩",
                preserveQuality: false,
              },
              {
                maxSizeKB: 800,
                maxDimensionPx: 1200,
                name: "适中压缩",
                preserveQuality: false,
              },
              {
                maxSizeKB: 600,
                maxDimensionPx: 1024,
                name: "最终压缩",
                preserveQuality: false,
              },
            ];

            let result = null;
            let lastError = null;

            // 🔥 尝试每一种压缩策略
            for (const [
              strategyIndex,
              strategy,
            ] of uploadStrategies.entries()) {
              console.log(
                `🎯 尝试策略 ${strategyIndex + 1}/${uploadStrategies.length}: ${strategy.name} (${strategy.maxSizeKB}KB)`,
              );

              try {
                result = await upload({
                  reactNativeAsset: {
                    uri: image.uri,
                    type: image.type || "image/jpeg",
                    name: `batch-item-${index + 1}-${strategy.name}.jpg`,
                    mimeType: image.mimeType || "image/jpeg",
                    width: image.width,
                    height: image.height,
                    fileSize: image.fileSize,
                  },
                  compressionConfig: {
                    enabled: true,
                    maxSizeKB: strategy.maxSizeKB,
                    maxDimensionPx: strategy.maxDimensionPx,
                    preserveQuality: strategy.preserveQuality,
                    reason: `batch-fixed-${strategy.name}-${strategy.maxSizeKB}kb-${index + 1}`,
                  },
                });

                // 检查结果
                if (!result?.error && result?.url) {
                  console.log(
                    `✅ ${strategy.name} 成功! 文件大小目标: ${strategy.maxSizeKB}KB`,
                  );
                  break; // 成功则跳出循环
                } else if (result?.error) {
                  lastError = result.error;
                  console.log(`⚠️ ${strategy.name} 失败: ${result.error}`);

                  // 如果不是文件过大的错误，直接抛出异常
                  if (
                    !result.error.includes("413") &&
                    !result.error.includes("too large") &&
                    !result.error.includes("large")
                  ) {
                    console.log(
                      `❌ 非文件大小问题，停止尝试其他策略: ${result.error}`,
                    );
                    throw new Error(result.error);
                  }

                  // 继续下一个策略
                  continue;
                } else {
                  lastError = "上传失败：未返回图片URL";
                  console.log(`⚠️ ${strategy.name} 失败: 无URL返回`);
                  continue;
                }
              } catch (strategyError) {
                lastError = strategyError.message;
                console.error(
                  `❌ ${strategy.name} 异常:`,
                  strategyError.message,
                );

                // 如果是网络错误等，不再尝试其他策略
                if (
                  strategyError.message.includes("fetch") ||
                  strategyError.message.includes("network") ||
                  strategyError.message.includes("Network")
                ) {
                  throw strategyError;
                }

                continue;
              }
            }

            // 所有策略都失败了
            if (!result?.url) {
              throw new Error(lastError || "所有压缩策略都失败");
            }

            console.log(
              "✅ Upload successful with progressive compression:",
              result.url,
            );
            return result;
          },
          {
            operationName: `Image Upload (${index + 1})`,
            onRetry: (attempt, error, delay) => {
              console.log(
                `🔄 Retrying upload... Attempt ${attempt}, waiting ${Math.round(delay)}ms`,
              );
            },
          },
        );

        // ========== 步骤2: AI分析 ==========
        let analyzedData = null;
        let analysisSuccessful = false;
        let analysisErrorMsg = null;

        try {
          const analysisResult = await retryWithBackoff(
            async () => {
              const timeout = calculateDynamicTimeout("aiAnalysis", {
                fileSize: image.fileSize,
                imageWidth: image.width,
                imageHeight: image.height,
                backgroundRemoval: batchBackgroundRemovalEnabled,
              });

              console.log(`🤖 Starting AI analysis (timeout: ${timeout}ms)...`);

              const response = await fetchWithTimeout(
                "/api/clothing/analyze",
                {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ image_url: uploadResult.url }),
                },
                timeout,
              );

              if (!response.ok) {
                const errorData = await response.json();
                throw new Error(
                  errorData.error || `AI识别失败: ${response.status}`,
                );
              }

              const result = await response.json();
              console.log("🎯 Analysis result:", result);

              if (
                result.success &&
                result.analysis &&
                result.analysis.category_id &&
                typeof result.analysis.category_id === "number" &&
                result.analysis.name &&
                result.analysis.name.trim() !== ""
              ) {
                return result.analysis;
              } else {
                throw new Error("AI识别返回无效数据");
              }
            },
            {
              operationName: `AI Analysis (${index + 1})`,
              maxAttempts: 3,
              onRetry: (attempt, error, delay) => {
                console.log(
                  `🔄 Retrying AI analysis... Attempt ${attempt}, waiting ${Math.round(delay)}ms`,
                );
              },
            },
          );

          analyzedData = analysisResult;
          analysisSuccessful = true;
          console.log("✅ AI analysis successful and validated:", analyzedData);
        } catch (analysisError) {
          console.warn(
            "⚠️ AI analysis failed, using fallback:",
            analysisError.message,
          );
          analysisErrorMsg = `AI识别失败: ${analysisError.message}，将保存为未分类`;
        }

        // ========== 步骤3: 保存到数据库 ==========
        const uncategorizedCategoryId = await getUncategorizedCategoryId();

        const clothingData =
          analysisSuccessful && analyzedData
            ? {
                name: analyzedData.name,
                category_id: analyzedData.category_id,
                image_url: uploadResult.url,
                color: analyzedData.color,
                brand: analyzedData.brand,
                season: analyzedData.season || "spring_summer",
                tags: analyzedData.tags || [],
                size_info: analyzedData.size_info,
                storage_location: analyzedData.storage_location,
                auto_remove_background: batchBackgroundRemovalEnabled,
                processing_type: batchBackgroundRemovalOptions.processing_type,
                keep_original: batchBackgroundRemovalOptions.keep_original,
              }
            : {
                name: `待分类衣物 ${index + 1}`,
                category_id: uncategorizedCategoryId,
                image_url: uploadResult.url,
                color: null,
                brand: null,
                season: "spring_summer",
                tags: [],
                size_info: null,
                storage_location: null,
                auto_remove_background: batchBackgroundRemovalEnabled,
                processing_type: batchBackgroundRemovalOptions.processing_type,
                keep_original: batchBackgroundRemovalOptions.keep_original,
              };

        await retryWithBackoff(
          async () => {
            // 🎯 修复：如果启用背景移除，使用backgroundRemoval的超时（90秒）
            // 而不是databaseSave的超时（150秒），因为后端需要等待Replicate处理
            // 实际上databaseSave已经改为150秒，足够Replicate完成处理
            const timeoutType = batchBackgroundRemovalEnabled
              ? "databaseSave" // 使用150秒，足够Replicate处理完成
              : "databaseSave"; // 同样使用150秒

            const timeout = calculateDynamicTimeout(timeoutType, {
              fileSize: image.fileSize,
              backgroundRemoval: batchBackgroundRemovalEnabled,
            });

            console.log(`💾 Saving to database...`);
            console.log(
              `   ⏱️  Timeout: ${timeout}ms (${Math.round(timeout / 1000)}秒)`,
            );
            console.log(
              `   🎨 Background removal: ${batchBackgroundRemovalEnabled ? "✅ 启用" : "❌ 关闭"}`,
            );
            console.log(
              `   🚀 Processing type: ${batchBackgroundRemovalOptions.processing_type}`,
            );

            const response = await fetchWithTimeout(
              "/api/clothing",
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(clothingData),
              },
              timeout,
            );

            if (!response.ok) {
              const errorData = await response.json();
              throw new Error(
                errorData.error || `保存失败: HTTP ${response.status}`,
              );
            }

            const result = await response.json();
            console.log("✅ Saved successfully:", result);
            return result;
          },
          {
            operationName: `Database Save (${index + 1})`,
            maxAttempts: 2, // 减少重试次数，因为超时已经足够长
            onRetry: (attempt, error, delay) => {
              console.log(
                `🔄 Retrying database save... Attempt ${attempt}, waiting ${Math.round(delay)}ms`,
              );
              console.log(`   Error was: ${error.message}`);
            },
          },
        );

        // 成功完成
        setSelectedImages((prev) =>
          prev.map((img) =>
            img.id === image.id
              ? {
                  ...img,
                  status: "completed",
                  analyzedData: analyzedData,
                  analysisSuccessful: analysisSuccessful,
                  analysisError: analysisErrorMsg,
                  uploadedUrl: uploadResult.url,
                }
              : img,
          ),
        );

        return {
          success: true,
          image,
          analyzedData,
          uploadedUrl: uploadResult.url,
        };
      } catch (error) {
        console.error(`❌ Error processing image ${index + 1}:`, error);

        let userFriendlyError = error.message;
        if (error.message.includes("Failed to fetch")) {
          userFriendlyError =
            "网络连接失败，请检查网络后重试。建议使用网络诊断工具确认连接状态。";
        } else if (error.message.includes("Network request failed")) {
          userFriendlyError = "网络请求失败，请重试";
        } else if (
          error.message.includes("timeout") ||
          error.message.includes("timed out")
        ) {
          userFriendlyError = `处理超时（可能是Replicate服务繁忙），请稍后重试\n\n提示：背景移除需要60-120秒，请耐心等待`;
        }

        setSelectedImages((prev) =>
          prev.map((img) =>
            img.id === image.id
              ? { ...img, status: "failed", error: userFriendlyError }
              : img,
          ),
        );

        throw error;
      } finally {
        setUploadingStates((prev) => ({ ...prev, [image.id]: false }));
      }
    });
  };

  // 🎯 优化后的批量上传函数 - 使用并发处理 + 详细错误统计
  const handleBatchUpload = async () => {
    if (selectedImages.length === 0) {
      Alert.alert("提示", "请先选择要上传的图片");
      return;
    }

    setCompletedCount(0);

    console.log(
      `🚀 Starting optimized batch upload with progressive compression (1200KB→800KB→600KB) and concurrency: ${concurrency}`,
    );
    console.log(`⏱️  Database save timeout: 150秒（2.5分钟）`);
    console.log(
      `🎨 Background removal: ${batchBackgroundRemovalEnabled ? "✅ 启用 (Replicate)" : "❌ 关闭"}`,
    );

    try {
      // 🎯 使用并发处理，并收集所有错误
      const errors = [];

      await processConcurrently(selectedImages, processSingleImage, {
        concurrency: concurrency,
        onProgress: ({ completed, total, current, result }) => {
          setCompletedCount(completed);
          console.log(`📊 Progress: ${completed}/${total} completed`);
        },
        onError: ({ index, item, error }) => {
          console.error(`❌ Failed to process item ${index}:`, error.message);
          // 收集错误信息
          errors.push({
            index,
            name: item.name || `图片 ${index + 1}`,
            error: error.message,
          });
        },
        delayBetweenBatches: OPTIMIZATION_CONFIG.batch.chunkDelay,
      });

      console.log("✅ Batch processing completed!");

      // 🎯 统计结果
      const successCount = selectedImages.filter(
        (img) => img.status === "completed",
      ).length;
      const failedCount = selectedImages.filter(
        (img) => img.status === "failed",
      ).length;
      const totalCount = selectedImages.length;

      console.log(`📊 Final Statistics:
        ✅ Success: ${successCount}/${totalCount}
        ❌ Failed: ${failedCount}/${totalCount}
        📋 Errors collected: ${errors.length}
      `);

      // 🎯 根据结果显示不同的提示
      if (failedCount === totalCount) {
        // 全部失败
        const firstError = errors.length > 0 ? errors[0].error : "未知错误";
        const errorDetails = errors
          .slice(0, 3)
          .map((e) => `• ${e.name}: ${e.error}`)
          .join("\n");

        Alert.alert(
          "批量上传失败",
          `所有图片上传失败 (${failedCount}/${totalCount})\n\n主要错误：\n${firstError}\n\n详细信息：\n${errorDetails}\n\n请检查：\n• 网络连接是否正常\n• 图片是否过大\n• Supabase配置是否正确\n\n💡 提示：背景移除需要较长时间（60-120秒），请确保网络稳定`,
          [{ text: "确定" }],
        );
      } else if (failedCount > 0) {
        // 部分失败
        Alert.alert(
          "批量上传完成（部分失败）",
          `✅ 成功: ${successCount}/${totalCount}\n❌ 失败: ${failedCount}/${totalCount}\n\n失败的图片可以点击"重试失败项"按钮重新上传\n\n💡 提示：如果失败是因为超时，请检查网络连接`,
          [{ text: "确定" }],
        );
      } else {
        // 全部成功
        Alert.alert(
          "批量上传成功",
          `🎉 所有图片上传成功！\n\n共 ${successCount} 张图片已添加到衣橱${batchBackgroundRemovalEnabled ? "\n🎨 背景已自动移除" : ""}`,
          [{ text: "确定" }],
        );
      }
    } catch (error) {
      // 捕获整体错误
      console.error("❌ Batch upload critical error:", error);
      Alert.alert(
        "批量上传异常",
        `上传过程发生异常：\n${error.message}\n\n请重试或联系技术支持`,
        [{ text: "确定" }],
      );
    }
  };

  const handleRetryFailed = async () => {
    const failedImages = selectedImages.filter(
      (img) => img.status === "failed",
    );

    if (failedImages.length === 0) return;

    Alert.alert(
      "重试失败项目",
      `发现 ${failedImages.length} 张失败的图片，是否重新上传？`,
      [
        { text: "取消", style: "cancel" },
        {
          text: "重试",
          onPress: async () => {
            // 重置失败项目状态
            setSelectedImages((prev) =>
              prev.map((img) =>
                img.status === "failed"
                  ? { ...img, status: "pending", error: undefined }
                  : img,
              ),
            );

            // 重新处理失败的图片（也使用并发）
            await processConcurrently(
              failedImages,
              (image) => {
                const originalIndex = selectedImages.findIndex(
                  (img) => img.id === image.id,
                );
                return processSingleImage(
                  { ...image, status: "pending", error: undefined },
                  originalIndex,
                );
              },
              {
                concurrency: concurrency,
                onProgress: ({ completed, total }) => {
                  console.log(
                    `📊 Retry Progress: ${completed}/${total} completed`,
                  );
                },
              },
            );
          },
        },
      ],
    );
  };

  return {
    selectedImages,
    uploadingStates,
    completedCount,
    pickMultipleImages,
    removeImage,
    clearAll,
    handleBatchUpload,
    handleRetryFailed,
    setSelectedImages,
    batchBackgroundRemovalEnabled,
    setBatchBackgroundRemovalEnabled,
    batchBackgroundRemovalOptions,
    setBatchBackgroundRemovalOptions,
    // 🎯 新增：并发控制
    concurrency,
    setConcurrency,
  };
}
