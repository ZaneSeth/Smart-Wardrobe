import { useState, useEffect } from "react";
import { Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import {
  processConcurrently,
  retryWithBackoff,
  calculateDynamicTimeout,
  fetchWithTimeout,
  monitorPerformance,
  OPTIMIZATION_CONFIG,
} from "../../../utils/processingOptimization";

const PROCESSING_MODE_KEY = "@batch_processing_mode";

export function useBatchImport(upload, initialImages = []) {
  // 🔥 高性能配置调试日志
  console.log("🚀 高性能useBatchImport初始化:", {
    initialImagesCount: initialImages.length,
    optimizedConcurrency: OPTIMIZATION_CONFIG.concurrency.default, // 现在是8
    maxConcurrency: OPTIMIZATION_CONFIG.concurrency.max, // 现在是15
    batchDelay: OPTIMIZATION_CONFIG.batch.chunkDelay, // 现在是100ms
    cachingEnabled: OPTIMIZATION_CONFIG.caching.enabled,
    replicateOptimizations: !!OPTIMIZATION_CONFIG.replicate,
  });

  // 🎯 新增：处理模式状态 - "original"（原图保存）或 "background"（更换背景）
  const [processingMode, setProcessingModeState] = useState("original");

  // 🔥 修复：将 ImagePicker.assets 格式转换为内部格式，增加性能标记
  const formattedInitialImages = initialImages.map((asset, index) => ({
    id: Date.now() + index,
    uri: asset.uri,
    width: asset.width,
    height: asset.height,
    fileSize: asset.fileSize,
    mimeType: asset.mimeType || "image/jpeg",
    type: asset.type || "image/jpeg",
    status: "pending",
    // 🚀 新增性能优化标记
    priority: asset.fileSize < 2048000 ? 8 : 5, // 小文件优先处理
    estimatedProcessingTime: calculateImageProcessingTime(asset),
  }));

  console.log("🔍 高性能格式转换完成:", {
    formattedCount: formattedInitialImages.length,
    totalEstimatedTime: formattedInitialImages.reduce(
      (sum, img) => sum + img.estimatedProcessingTime,
      0,
    ),
  });

  const [selectedImages, setSelectedImages] = useState(formattedInitialImages);
  const [uploadingStates, setUploadingStates] = useState({});
  const [completedCount, setCompletedCount] = useState(0);
  const [batchBackgroundRemovalEnabled, setBatchBackgroundRemovalEnabled] =
    useState(false); // 默认关闭，由 processingMode 控制
  const [batchBackgroundRemovalOptions, setBatchBackgroundRemovalOptions] =
    useState({
      processing_type: "replicate", // 🚀 默认使用 Replicate
      replicate_model: "u2netcloth", // 针对衣物优化的模型
      keep_original: true,
      add_smart_background: false, // 是否添加智能背景
      alpha_matting: false,
    });

  // 🚀 高性能并发控制 - 提升到8个默认并发
  const [concurrency, setConcurrency] = useState(
    OPTIMIZATION_CONFIG.concurrency.default,
  );

  // 🎯 新增：性能监控状态
  const [batchPerformance, setBatchPerformance] = useState({
    startTime: 0,
    throughput: 0, // 项目/秒
    avgProcessingTime: 0,
    errorRate: 0,
  });

  // 🎯 新增：从 AsyncStorage 加载保存的处理模式
  useEffect(() => {
    const loadProcessingMode = async () => {
      try {
        const savedMode = await AsyncStorage.getItem(PROCESSING_MODE_KEY);
        if (savedMode === "original" || savedMode === "background") {
          console.log("📦 加载保存的处理模式:", savedMode);
          setProcessingModeState(savedMode);
          // 根据模式设置背景移除
          setBatchBackgroundRemovalEnabled(savedMode === "background");
        } else {
          console.log("📦 使用默认处理模式: original");
          setProcessingModeState("original");
          setBatchBackgroundRemovalEnabled(false);
        }
      } catch (error) {
        console.error("加载处理模式失败:", error);
        setProcessingModeState("original");
        setBatchBackgroundRemovalEnabled(false);
      }
    };
    loadProcessingMode();
  }, []);

  // 🎯 新增：保存处理模式到 AsyncStorage 并更新背景移除状态
  const setProcessingMode = async (mode) => {
    try {
      console.log("💾 保存处理模式:", mode);
      await AsyncStorage.setItem(PROCESSING_MODE_KEY, mode);
      setProcessingModeState(mode);
      // 自动设置背景移除状态
      setBatchBackgroundRemovalEnabled(mode === "background");
    } catch (error) {
      console.error("保存处理模式失败:", error);
      // 即使保存失败，也更新状态
      setProcessingModeState(mode);
      setBatchBackgroundRemovalEnabled(mode === "background");
    }
  };

  // 🧮 计算图片预估处理时间
  function calculateImageProcessingTime(asset) {
    let baseTime = 2000; // 基础2秒（优化后）

    // 文件大小影响
    if (asset.fileSize > 5 * 1024 * 1024)
      baseTime += 1000; // 大文件+1秒
    else if (asset.fileSize > 2 * 1024 * 1024) baseTime += 500; // 中等文件+0.5秒

    // 分辨率影响
    const pixels = (asset.width || 1080) * (asset.height || 1920);
    if (pixels > 4000000)
      baseTime += 800; // 高分辨率+0.8秒
    else if (pixels > 2000000) baseTime += 400; // 中分辨率+0.4秒

    return baseTime;
  }

  const pickMultipleImages = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 1.0, // 🔥 原图质量，让激进压缩策略处理
        exif: false,
        // 🚀 高性能选项
        allowsEditing: false,
        selectionLimit: 100, // 支持更多图片选择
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
          priority: asset.fileSize < 2048000 ? 8 : 5,
          estimatedProcessingTime: calculateImageProcessingTime(asset),
        }));

        console.log(
          `📷 选择了 ${newImages.length} 张图片，总预估时间: ${Math.round(newImages.reduce((sum, img) => sum + img.estimatedProcessingTime, 0) / 1000)}秒`,
        );
        setSelectedImages((prev) => [...prev, ...newImages]);
      }
    } catch (error) {
      console.error("选择图片错误:", error);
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
    setBatchPerformance({
      startTime: 0,
      throughput: 0,
      avgProcessingTime: 0,
      errorRate: 0,
    });
  };

  const getUncategorizedCategoryId = async () => {
    try {
      // 🚀 优化：更短超时和缓存
      const timeout = 3000; // 减少到3秒
      const response = await fetchWithTimeout(
        "/api/categories",
        {
          headers: { "Cache-Control": "max-age=300" }, // 5分钟缓存
        },
        timeout,
      );

      if (response.ok) {
        const data = await response.json();
        const uncategorized = data.categories.find(
          (cat) => cat.name === "未分类",
        );
        return uncategorized?.id || 1;
      }
    } catch (error) {
      console.error("获取未分类ID错误:", error);
    }
    return 1;
  };

  // 🚀 超级优化的单张图片处理函数
  const processSingleImage = async (image, index) => {
    return await monitorPerformance(`SuperProcess ${index + 1}`, async () => {
      const itemStartTime = Date.now();

      try {
        console.log(`🚀 超级处理图片 ${index + 1}:`, {
          name: image.name || `衣物 ${index + 1}`,
          priority: image.priority,
          estimatedTime: image.estimatedProcessingTime,
        });

        // 更新状态为处理中
        setSelectedImages((prev) =>
          prev.map((img) =>
            img.id === image.id ? { ...img, status: "uploading" } : img,
          ),
        );
        setUploadingStates((prev) => ({ ...prev, [image.id]: true }));

        // ========== 🚀 激进压缩上传策略 ==========
        const uploadResult = await retryWithBackoff(
          async () => {
            console.log(`📤 激进压缩上传 ${index + 1}...`);

            // 🔥 激进压缩策略 - 更小的文件大小
            const aggressiveStrategies = [
              {
                maxSizeKB: 600, // 从1200KB降到600KB
                maxDimensionPx: 1024,
                name: "激进压缩",
                preserveQuality: false,
              },
              {
                maxSizeKB: 400, // 从800KB降到400KB
                maxDimensionPx: 900,
                name: "超级压缩",
                preserveQuality: false,
              },
              {
                maxSizeKB: 300, // 从600KB降到300KB
                maxDimensionPx: 800,
                name: "极限压缩",
                preserveQuality: false,
              },
            ];

            let result = null;
            let lastError = null;

            for (const [
              strategyIndex,
              strategy,
            ] of aggressiveStrategies.entries()) {
              console.log(`🎯 ${strategy.name} (${strategy.maxSizeKB}KB)`);

              try {
                result = await upload({
                  reactNativeAsset: {
                    uri: image.uri,
                    type: image.type || "image/jpeg",
                    name: `super-batch-${index + 1}-${strategy.name}.jpg`,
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
                    reason: `super-batch-${strategy.name}-${strategy.maxSizeKB}kb-v2`,
                  },
                });

                if (!result?.error && result?.url) {
                  console.log(`✅ ${strategy.name} 成功!`);
                  break;
                } else {
                  lastError = result?.error || "上传失败";
                  if (
                    !result.error?.includes("413") &&
                    !result.error?.includes("large")
                  ) {
                    throw new Error(result.error);
                  }
                  continue;
                }
              } catch (strategyError) {
                lastError = strategyError.message;
                if (strategyError.message.includes("network")) {
                  throw strategyError;
                }
                continue;
              }
            }

            if (!result?.url) {
              throw new Error(lastError || "所有激进压缩策略都失败");
            }

            return result;
          },
          {
            operationName: `激进上传 ${index + 1}`,
            maxAttempts: 2, // 减少重试次数，依赖更好的压缩策略
            onRetry: (attempt, error, delay) => {
              console.log(
                `🔄 重试上传 ${attempt}, 等待 ${Math.round(delay)}ms`,
              );
            },
          },
        );

        // ========== 🤖 并行AI分析（超时优化） ==========
        const aiAnalysisPromise = (async () => {
          try {
            const timeout = 10000; // AI分析超时缩短到10秒
            const response = await fetchWithTimeout(
              "/api/clothing/analyze",
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  image_url: uploadResult.url,
                  // 🚀 快速模式
                  fast_mode: true,
                  skip_detailed_analysis: true,
                }),
              },
              timeout,
            );

            if (response.ok) {
              const result = await response.json();
              if (
                result.success &&
                result.analysis?.category_id &&
                result.analysis?.name?.trim()
              ) {
                return result.analysis;
              }
            }
            return null;
          } catch (error) {
            console.warn(`⚠️ AI分析失败 ${index + 1}:`, error.message);
            return null;
          }
        })();

        // ========== 🔄 并行获取分类ID ==========
        const categoryPromise = getUncategorizedCategoryId();

        // 等待并行操作完成
        const [analyzedData, uncategorizedCategoryId] = await Promise.all([
          aiAnalysisPromise,
          categoryPromise,
        ]);

        // ========== 💾 数据库保存（超时优化） ==========
        const clothingData = analyzedData
          ? {
              name: analyzedData.name,
              category_id: analyzedData.category_id,
              image_url: uploadResult.url,
              color: analyzedData.color,
              brand: analyzedData.brand,
              season: analyzedData.season || "spring_summer",
              tags: analyzedData.tags?.slice(0, 5) || [], // 限制标签数量
              size_info: analyzedData.size_info,
              storage_location: analyzedData.storage_location,
              // 🎯 修复：传递完整的背景移除参数
              auto_remove_background: batchBackgroundRemovalEnabled,
              processing_type: batchBackgroundRemovalOptions.processing_type,
              replicate_model: batchBackgroundRemovalOptions.replicate_model,
              keep_original: batchBackgroundRemovalOptions.keep_original,
              add_smart_background:
                batchBackgroundRemovalOptions.add_smart_background,
              alpha_matting: batchBackgroundRemovalOptions.alpha_matting,
              alpha_matting_foreground_threshold:
                batchBackgroundRemovalOptions.alpha_matting_foreground_threshold,
              alpha_matting_background_threshold:
                batchBackgroundRemovalOptions.alpha_matting_background_threshold,
              alpha_matting_erode_size:
                batchBackgroundRemovalOptions.alpha_matting_erode_size,
            }
          : {
              name: `超级处理衣物 ${index + 1}`,
              category_id: uncategorizedCategoryId,
              image_url: uploadResult.url,
              color: null,
              brand: null,
              season: "spring_summer",
              tags: [],
              size_info: null,
              storage_location: null,
              // 🎯 修复：传递完整的背景移除参数
              auto_remove_background: batchBackgroundRemovalEnabled,
              processing_type: batchBackgroundRemovalOptions.processing_type,
              replicate_model: batchBackgroundRemovalOptions.replicate_model,
              keep_original: batchBackgroundRemovalOptions.keep_original,
              add_smart_background:
                batchBackgroundRemovalOptions.add_smart_background,
              alpha_matting: batchBackgroundRemovalOptions.alpha_matting,
              alpha_matting_foreground_threshold:
                batchBackgroundRemovalOptions.alpha_matting_foreground_threshold,
              alpha_matting_background_threshold:
                batchBackgroundRemovalOptions.alpha_matting_background_threshold,
              alpha_matting_erode_size:
                batchBackgroundRemovalOptions.alpha_matting_erode_size,
            };

        // 🎯 关键修复：严格验证数据库保存是否成功
        let dbSaveResult;
        try {
          dbSaveResult = await retryWithBackoff(
            async () => {
              // 🎯 修复超时问题：使用动态超时，支持Replicate背景移除（150秒）
              const timeout = calculateDynamicTimeout("databaseSave", {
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
                timeout, // ✅ 使用动态超时，而不是固定的5秒
              );

              if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                const errorMsg =
                  errorData.error || `保存失败: HTTP ${response.status}`;
                console.error(`❌ 数据库保存失败 ${index + 1}:`, errorMsg);
                throw new Error(errorMsg);
              }

              const result = await response.json();

              // 🎯 关键修复：API返回格式是 { item: {...}, background_removal: {...} }
              const itemData = result.item || result;

              // 验证返回数据
              if (!itemData || !itemData.id) {
                console.error(`❌ 数据库返回数据无效 ${index + 1}:`, result);
                throw new Error("数据库返回数据无效：没有找到有效的ID");
              }

              console.log(`✅ 数据库保存成功 ${index + 1}: ID=${itemData.id}`);
              return itemData;
            },
            {
              operationName: `超级保存 ${index + 1}`,
              maxAttempts: 2,
            },
          );
        } catch (dbError) {
          // 🎯 数据库保存失败，抛出错误到外层 catch
          console.error(`❌ 数据库保存最终失败 ${index + 1}:`, dbError.message);
          throw new Error(`数据库保存失败: ${dbError.message}`);
        }

        const processingTime = Date.now() - itemStartTime;

        // 成功完成
        setSelectedImages((prev) =>
          prev.map((img) =>
            img.id === image.id
              ? {
                  ...img,
                  status: "completed",
                  analyzedData: analyzedData,
                  analysisSuccessful: !!analyzedData,
                  uploadedUrl: uploadResult.url,
                  processingTime,
                }
              : img,
          ),
        );

        console.log(`✅ 超级处理完成 ${index + 1}: ${processingTime}ms`);

        return {
          success: true,
          image,
          analyzedData,
          uploadedUrl: uploadResult.url,
          processingTime,
        };
      } catch (error) {
        const processingTime = Date.now() - itemStartTime;
        console.error(`❌ 超级处理失败 ${index + 1}:`, error);

        let userFriendlyError = "处理失败";
        if (error.message.includes("Failed to fetch")) {
          userFriendlyError = "网络连接失败，请检查网络";
        } else if (error.message.includes("timeout")) {
          userFriendlyError = "处理超时，请重试";
        } else if (error.message.includes("large")) {
          userFriendlyError = "图片过大，请选择较小的图片";
        } else if (error.message.includes("数据库")) {
          userFriendlyError = `数据库错误: ${error.message}`;
        } else {
          userFriendlyError = error.message;
        }

        setSelectedImages((prev) =>
          prev.map((img) =>
            img.id === image.id
              ? {
                  ...img,
                  status: "failed",
                  error: userFriendlyError,
                  dbSaved: false, // 🎯 标记数据库未保存
                  processingTime,
                }
              : img,
          ),
        );

        throw error;
      } finally {
        setUploadingStates((prev) => ({ ...prev, [image.id]: false }));
      }
    });
  };

  // 🚀 超级批量上传函数 - 使用高性能并发 + 详细错误统计
  const handleBatchUpload = async () => {
    if (selectedImages.length === 0) {
      Alert.alert("提示", "请先选择要上传的图片");
      return;
    }

    const batchStartTime = Date.now();
    setCompletedCount(0);
    setBatchPerformance({
      startTime: batchStartTime,
      throughput: 0,
      avgProcessingTime: 0,
      errorRate: 0,
    });

    console.log(`🚀 启动超级批量上传:`, {
      images: selectedImages.length,
      concurrency: concurrency,
      delay: OPTIMIZATION_CONFIG.batch.chunkDelay,
      估计总时间: `${Math.round(selectedImages.reduce((sum, img) => sum + img.estimatedProcessingTime, 0) / concurrency / 1000)}秒`,
    });

    try {
      // 🎯 收集错误信息
      const errors = [];

      // 🚀 按优先级排序
      const sortedImages = [...selectedImages].sort(
        (a, b) => (b.priority || 5) - (a.priority || 5),
      );

      await processConcurrently(sortedImages, processSingleImage, {
        concurrency: concurrency,
        onProgress: ({ completed, total, current, result }) => {
          setCompletedCount(completed);

          // 🎯 实时性能计算
          const elapsed = Date.now() - batchStartTime;
          const throughput = completed / (elapsed / 1000);
          const avgTime = elapsed / completed;

          setBatchPerformance((prev) => ({
            ...prev,
            throughput,
            avgProcessingTime: avgTime,
          }));

          console.log(
            `📊 超级进度: ${completed}/${total}, 速度: ${throughput.toFixed(1)}项/秒, 平均: ${Math.round(avgTime)}ms`,
          );
        },
        onError: ({ index, item, error }) => {
          console.error(`❌ 超级处理失败 ${index}:`, error.message);
          // 🎯 收集错误信息
          errors.push({
            index,
            name: item.name || `图片 ${index + 1}`,
            error: error.message,
          });
        },
        delayBetweenBatches: OPTIMIZATION_CONFIG.batch.chunkDelay,
      });

      const totalTime = Date.now() - batchStartTime;
      const avgTimePerItem = totalTime / selectedImages.length;
      const finalThroughput = (selectedImages.length / totalTime) * 1000;

      // 🎯 统计结果
      const successCount = selectedImages.filter(
        (img) => img.status === "completed",
      ).length;
      const failedCount = selectedImages.filter(
        (img) => img.status === "failed",
      ).length;
      const totalCount = selectedImages.length;

      console.log("🎉 超级批量上传完成!", {
        总耗时: `${totalTime}ms`,
        平均耗时: `${Math.round(avgTimePerItem)}ms/项`,
        最终速度: `${finalThroughput.toFixed(1)}项/秒`,
        并发数: concurrency,
        成功: successCount,
        失败: failedCount,
      });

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
          `所有图片上传失败 (${failedCount}/${totalCount})\n\n主要错误：\n${firstError}\n\n详细信息：\n${errorDetails}\n\n请检查：\n• 网络连接是否正常\n• 图片是否过大\n• Supabase配置是否正确\n\n性能数据：\n⚡ 平均: ${Math.round(avgTimePerItem)}ms/项\n🚀 速度: ${finalThroughput.toFixed(1)}项/秒`,
          [{ text: "确定" }],
        );
      } else if (failedCount > 0) {
        // 部分失败
        Alert.alert(
          "批量上传完成（部分失败）",
          `✅ 成功: ${successCount}/${totalCount}\n❌ 失败: ${failedCount}/${totalCount}\n\n失败的图片可以点击"重试失败项"按钮重新上传\n\n性能数据：\n⚡ 平均: ${Math.round(avgTimePerItem)}ms/项\n🚀 速度: ${finalThroughput.toFixed(1)}项/秒\n🔥 并发: ${concurrency}个`,
          [{ text: "确定" }],
        );
      } else {
        // 全部成功
        Alert.alert(
          "🎉 批量上传成功！",
          `✅ 所有图片上传成功！\n\n共 ${successCount} 张图片已添加到衣橱\n\n性能数据：\n⚡ 平均: ${Math.round(avgTimePerItem)}ms/项\n🚀 速度: ${finalThroughput.toFixed(1)}项/秒\n🔥 并发: ${concurrency}个`,
          [{ text: "太棒了！" }],
        );
      }
    } catch (error) {
      console.error("❌ 超级批量上传异常:", error);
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
            setSelectedImages((prev) =>
              prev.map((img) =>
                img.status === "failed"
                  ? { ...img, status: "pending", error: undefined }
                  : img,
              ),
            );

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
    processingMode,
    setProcessingMode,
  };
}
