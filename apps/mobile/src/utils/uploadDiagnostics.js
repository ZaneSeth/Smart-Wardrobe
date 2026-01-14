// 🔧 上传诊断工具 - 用于测试和调试上传问题

import * as ImageManipulator from "expo-image-manipulator";
import { Image } from "react-native";

// 🚀 **真实多层压缩模拟器** - 完全复制useUpload.js的压缩逻辑
const simulateRealCompression = async (
  uri,
  maxSizeKB = 2048,
  preserveQuality = false,
  maxDimensionPx = null,
  compressionName = "unknown",
) => {
  try {
    console.log(
      `🔧 Starting REAL compression simulation for: ${compressionName}`,
    );
    console.log("📏 Target max size:", maxSizeKB, "KB");
    console.log("🎯 Preserve quality mode:", preserveQuality);
    console.log("📐 Max dimension limit:", maxDimensionPx || "auto");

    // 🔥 获取原始图片大小（完全复制useUpload逻辑）
    let originalSizeKB = 0;
    let originalWidth = 0;
    let originalHeight = 0;

    try {
      // 获取原始尺寸
      const originalResult = await ImageManipulator.manipulateAsync(uri, [], {
        format: ImageManipulator.SaveFormat.JPEG,
      });
      originalWidth = originalResult.width;
      originalHeight = originalResult.height;

      const originalResponse = await fetch(uri);
      const originalBlob = await originalResponse.blob();
      originalSizeKB = Math.round(originalBlob.size / 1024);
      console.log(
        `📊 Original: ${originalWidth}x${originalHeight}, ${originalSizeKB}KB`,
      );
    } catch (sizeError) {
      console.warn("⚠️ Could not determine original size:", sizeError.message);
    }

    let currentUri = uri;
    let compressionQuality = preserveQuality ? 0.9 : 0.8;
    let maxDimension = maxDimensionPx || (preserveQuality ? 2560 : 1920);

    // 🔥 完全复制useUpload的初始压缩策略
    if (maxSizeKB <= 512) {
      compressionQuality = 0.6;
      maxDimension = maxDimensionPx || 800;
      console.log(
        "🎯 Ultra compression mode: starting with lower quality/dimension",
      );
    } else if (maxSizeKB <= 1024) {
      compressionQuality = 0.7;
      maxDimension = maxDimensionPx || 1024;
      console.log("🎯 High compression mode: moderate initial settings");
    }

    const compressionSteps = [];

    // 🔥 完全复制useUpload的5次压缩循环
    for (let attempt = 0; attempt < 5; attempt++) {
      console.log(
        `🔄 Compression attempt ${attempt + 1}/5, quality: ${compressionQuality}, maxDimension: ${maxDimension}`,
      );

      const result = await ImageManipulator.manipulateAsync(
        currentUri,
        [
          {
            resize: {
              width: maxDimension,
              // 🔥 不设置height，保持宽高比
            },
          },
        ],
        {
          compress: compressionQuality,
          format: preserveQuality
            ? ImageManipulator.SaveFormat.PNG
            : ImageManipulator.SaveFormat.JPEG,
        },
      );

      // 检查压缩后的文件大小
      const response = await fetch(result.uri);
      const blob = await response.blob();
      const sizeKB = Math.round(blob.size / 1024);

      const stepInfo = {
        attempt: attempt + 1,
        quality: compressionQuality,
        maxDimension: maxDimension,
        resultWidth: result.width,
        resultHeight: result.height,
        sizeKB: sizeKB,
        success: sizeKB <= maxSizeKB,
      };
      compressionSteps.push(stepInfo);

      console.log(
        `📏 Step ${attempt + 1}: ${sizeKB}KB (${result.width}x${result.height}) - Target: ${maxSizeKB}KB`,
      );

      if (sizeKB <= maxSizeKB || attempt === 4) {
        const compressionRatio =
          originalSizeKB > 0
            ? ((1 - sizeKB / originalSizeKB) * 100).toFixed(1)
            : "N/A";

        console.log(
          `✅ Compression complete after ${attempt + 1} attempts: ${sizeKB}KB`,
        );
        console.log(
          `📊 Compression ratio: ${compressionRatio}% (${originalSizeKB}KB → ${sizeKB}KB)`,
        );
        console.log(`🎨 Final dimensions: ${result.width}x${result.height}`);
        console.log(
          `🏁 Dimension change: ${originalWidth}x${originalHeight} → ${result.width}x${result.height}`,
        );

        return {
          success: true,
          uri: result.uri,
          width: result.width,
          height: result.height,
          sizeKB: sizeKB,
          originalSizeKB: originalSizeKB,
          originalWidth: originalWidth,
          originalHeight: originalHeight,
          compressionRatio: compressionRatio,
          attempts: attempt + 1,
          compressionSteps: compressionSteps,
          finalQuality: compressionQuality,
          finalMaxDimension: maxDimension,
        };
      }

      // 🔥 完全复制useUpload的质量和尺寸调整策略
      currentUri = result.uri;
      if (preserveQuality) {
        compressionQuality = Math.max(0.5, compressionQuality - 0.1);
        maxDimension = Math.max(1024, Math.round(maxDimension * 0.85));
      } else {
        compressionQuality = Math.max(0.2, compressionQuality - 0.15);
        maxDimension = Math.max(600, Math.round(maxDimension * 0.75));
      }
    }

    // 如果所有尝试都失败了，返回最后的结果
    console.warn("⚠️ Failed to compress to target size after 5 attempts");
    return {
      success: false,
      uri: currentUri,
      sizeKB: compressionSteps[compressionSteps.length - 1]?.sizeKB || 0,
      originalSizeKB: originalSizeKB,
      attempts: 5,
      compressionSteps: compressionSteps,
      error: "Failed to reach target size after maximum attempts",
    };
  } catch (error) {
    console.error("❌ Real compression simulation failed:", error);
    return {
      success: false,
      uri: uri,
      sizeKB: 0,
      error: error.message,
    };
  }
};

// 🎯 **增强的Base64转换测试** - 模拟多种压缩策略
export async function testBase64Conversion(
  uri,
  quality = 0.8,
  compressionStrategy = "simple",
) {
  const startTime = Date.now();

  try {
    console.log("📝 测试Base64转换...");
    console.log("  原始URI:", uri.substring(0, 100) + "...");
    console.log("  压缩策略:", compressionStrategy);

    let result;

    if (compressionStrategy === "simple") {
      // 🔥 简单压缩（原有逻辑）
      console.log("  使用简单压缩，质量:", quality);
      result = await ImageManipulator.manipulateAsync(uri, [], {
        compress: quality,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true,
      });
    } else {
      // 🔥 真实多层压缩模拟
      console.log("  使用真实多层压缩模拟");

      let maxSizeKB, preserveQuality, maxDimensionPx, compressionName;

      switch (compressionStrategy) {
        case "original-preserve":
          maxSizeKB = 8192; // 8MB
          preserveQuality = true;
          maxDimensionPx = null;
          compressionName = "原图保真模式";
          break;
        case "original-backup":
          maxSizeKB = 2048; // 2MB
          preserveQuality = false;
          maxDimensionPx = 1920;
          compressionName = "原图备用压缩";
          break;
        case "background-removal-ultra":
          maxSizeKB = 128; // 128KB - 抠图的极度压缩
          preserveQuality = false;
          maxDimensionPx = 800;
          compressionName = "抠图极度压缩";
          break;
        case "background-removal-moderate":
          maxSizeKB = 512; // 512KB
          preserveQuality = false;
          maxDimensionPx = 1024;
          compressionName = "抠图适度压缩";
          break;
        default:
          maxSizeKB = 2048;
          preserveQuality = false;
          maxDimensionPx = null;
          compressionName = "默认压缩";
      }

      const compressionResult = await simulateRealCompression(
        uri,
        maxSizeKB,
        preserveQuality,
        maxDimensionPx,
        compressionName,
      );

      if (!compressionResult.success) {
        throw new Error(compressionResult.error || "真实压缩模拟失败");
      }

      // 转换为base64
      result = await ImageManipulator.manipulateAsync(
        compressionResult.uri,
        [],
        {
          format: ImageManipulator.SaveFormat.JPEG,
          base64: true,
        },
      );

      // 添加压缩详细信息
      result.compressionDetails = compressionResult;
    }

    const base64 = `data:image/jpeg;base64,${result.base64}`;
    const duration = Date.now() - startTime;
    const size = (base64.length * 3) / 4;

    return {
      success: true,
      duration,
      size,
      sizeKB: Math.round(size / 1024),
      base64Length: base64.length,
      hasDataURI: base64.startsWith("data:"),
      mimeType: "image/jpeg",
      quality,
      compressionStrategy,
      base64,
      ...(result.compressionDetails && {
        compressionDetails: result.compressionDetails,
      }),
    };
  } catch (error) {
    return {
      success: false,
      duration: Date.now() - startTime,
      error: error.message,
      compressionStrategy,
    };
  }
}

// 🎯 测试上传API
export async function testUploadAPI(base64, options = {}) {
  const startTime = Date.now();

  try {
    console.log("📤 测试上传API...");
    console.log("  Base64长度:", base64.length);
    console.log(
      "  数据大小:",
      Math.round((base64.length * 3) / 4 / 1024),
      "KB",
    );

    const response = await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ base64 }),
    });

    const duration = Date.now() - startTime;
    const data = await response.json();

    return {
      success: response.ok,
      status: response.status,
      statusText: response.statusText,
      duration,
      data,
      url: data.url,
    };
  } catch (error) {
    return {
      success: false,
      duration: Date.now() - startTime,
      error: error.message,
      networkError:
        error.message.includes("fetch") || error.message.includes("Network"),
    };
  }
}

// 🎯 测试AI分析API
export async function testAnalysisAPI(imageUrl, options = {}) {
  const startTime = Date.now();

  try {
    console.log("🤖 测试AI分析API...");
    console.log("  图片URL:", imageUrl);

    const response = await fetch("/api/clothing/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image_url: imageUrl }),
    });

    const duration = Date.now() - startTime;
    const data = await response.json();

    return {
      success: response.ok,
      status: response.status,
      statusText: response.statusText,
      duration,
      data,
      hasAnalysis: !!data.analysis,
      hasFallback: !!data.fallback,
      analysisData: data.analysis || data.fallback,
    };
  } catch (error) {
    return {
      success: false,
      duration: Date.now() - startTime,
      error: error.message,
      networkError:
        error.message.includes("fetch") || error.message.includes("Network"),
    };
  }
}

// 🎯 测试数据库保存
export async function testDatabaseSave(clothingData) {
  const startTime = Date.now();

  try {
    console.log("💾 测试数据库保存...");
    console.log("  衣物数据:", clothingData);

    const response = await fetch("/api/clothing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(clothingData),
    });

    const duration = Date.now() - startTime;
    const data = await response.json();

    return {
      success: response.ok,
      status: response.status,
      statusText: response.statusText,
      duration,
      data,
      itemId: data.item?.id,
    };
  } catch (error) {
    return {
      success: false,
      duration: Date.now() - startTime,
      error: error.message,
    };
  }
}

// 🎯 完整流程测试
export async function testCompleteFlow(imageUri, options = {}) {
  const results = {
    overall: { success: false, totalTime: 0 },
    steps: {},
  };

  const overallStart = Date.now();

  try {
    // 步骤1: Base64转换
    console.log("\n🔄 步骤1/4: Base64转换");
    results.steps.conversion = await testBase64Conversion(imageUri);

    if (!results.steps.conversion.success) {
      throw new Error(`Base64转换失败: ${results.steps.conversion.error}`);
    }

    const base64 = results.steps.conversion.base64;

    // 步骤2: 上传
    console.log("\n📤 步骤2/4: 图片上传");
    results.steps.upload = await testUploadAPI(base64);

    if (!results.steps.upload.success) {
      throw new Error(
        `上传失败: ${results.steps.upload.data?.error || results.steps.upload.error}`,
      );
    }

    const imageUrl = results.steps.upload.url;

    // 步骤3: AI分析（允许失败）
    console.log("\n🤖 步骤3/4: AI分析");
    results.steps.analysis = await testAnalysisAPI(imageUrl);

    // AI分析失败不影响整体流程
    if (!results.steps.analysis.success) {
      console.warn("⚠️ AI分析失败，将使用默认值");
      results.steps.analysis.usedFallback = true;
    }

    // 步骤4: 数据库保存
    console.log("\n💾 步骤4/4: 数据库保存");
    const clothingData = {
      name: results.steps.analysis.analysisData?.name || "测试衣物",
      category_id: results.steps.analysis.analysisData?.category_id || 1,
      image_url: imageUrl,
      color: results.steps.analysis.analysisData?.color || null,
      season: "spring_summer",
    };

    results.steps.save = await testDatabaseSave(clothingData);

    if (!results.steps.save.success) {
      throw new Error(
        `数据库保存失败: ${results.steps.save.data?.error || results.steps.save.error}`,
      );
    }

    // 计算总时间
    results.overall.totalTime = Date.now() - overallStart;
    results.overall.success = true;

    console.log("\n✅ 完整流程测试成功!");
    console.log(`⏱️ 总耗时: ${results.overall.totalTime}ms`);
  } catch (error) {
    results.overall.totalTime = Date.now() - overallStart;
    results.overall.success = false;
    results.overall.error = error.message;

    console.error("\n❌ 流程测试失败:", error.message);
  }

  return results;
}

// 🎯 网络诊断
export async function diagnoseNetwork() {
  const endpoints = [
    { name: "上传服务", path: "/api/upload", method: "GET" },
    { name: "AI分析", path: "/api/clothing/analyze", method: "GET" },
    { name: "衣物API", path: "/api/clothing", method: "GET" },
    { name: "分类API", path: "/api/categories", method: "GET" },
  ];

  const results = {};

  for (const endpoint of endpoints) {
    try {
      const startTime = Date.now();
      const response = await fetch(endpoint.path, { method: endpoint.method });
      const duration = Date.now() - startTime;

      results[endpoint.name] = {
        status: response.status,
        ok: response.ok,
        duration,
        statusText: response.statusText,
      };
    } catch (error) {
      results[endpoint.name] = {
        status: 0,
        ok: false,
        duration: 0,
        error: error.message,
      };
    }
  }

  return results;
}

// 🎯 测试从数据库读取衣物数据
export async function testDatabaseRetrieve(itemId) {
  const startTime = Date.now();

  try {
    console.log("📖 测试数据库读取...");
    console.log("  物品ID:", itemId);

    const response = await fetch(`/api/clothing/${itemId}`, {
      method: "GET",
    });

    const duration = Date.now() - startTime;
    const data = await response.json();

    return {
      success: response.ok,
      status: response.status,
      statusText: response.statusText,
      duration,
      data,
      item: data.item || data,
      imageUrl: (data.item || data)?.image_url,
      hasImageUrl: !!(data.item || data)?.image_url,
    };
  } catch (error) {
    return {
      success: false,
      duration: Date.now() - startTime,
      error: error.message,
    };
  }
}

// 🎯 测试图片URL可访问性
export async function testImageAccessibility(imageUrl) {
  const startTime = Date.now();

  try {
    console.log("🌐 测试图片可访问性...");
    console.log("  图片URL:", imageUrl);

    // 使用HEAD请求检查图片是否存在
    const response = await fetch(imageUrl, {
      method: "HEAD",
    });

    const duration = Date.now() - startTime;

    return {
      success: response.ok,
      status: response.status,
      statusText: response.statusText,
      duration,
      contentType: response.headers.get("Content-Type"),
      contentLength: response.headers.get("Content-Length"),
      isImage: response.headers.get("Content-Type")?.startsWith("image/"),
      sizeBytes: parseInt(response.headers.get("Content-Length") || "0"),
      sizeKB: Math.round(
        parseInt(response.headers.get("Content-Length") || "0") / 1024,
      ),
    };
  } catch (error) {
    return {
      success: false,
      duration: Date.now() - startTime,
      error: error.message,
      networkError:
        error.message.includes("fetch") || error.message.includes("Network"),
    };
  }
}

// 🎯 获取原始图片尺寸
export async function getOriginalImageDimensions(imageUri) {
  const startTime = Date.now();

  try {
    console.log("📐 获取原始图片尺寸...");
    console.log("  图片URI:", imageUri.substring(0, 100) + "...");

    // 使用 expo-image-manipulator 获取图片信息
    const result = await ImageManipulator.manipulateAsync(
      imageUri,
      [], // 不做任何操作，只获取信息
      {
        format: ImageManipulator.SaveFormat.JPEG,
      },
    );

    const duration = Date.now() - startTime;

    return {
      success: true,
      duration,
      width: result.width,
      height: result.height,
      aspectRatio: parseFloat((result.width / result.height).toFixed(3)),
      resolution: result.width * result.height,
      megapixels: parseFloat(
        ((result.width * result.height) / 1000000).toFixed(2),
      ),
    };
  } catch (error) {
    return {
      success: false,
      duration: Date.now() - startTime,
      error: error.message,
    };
  }
}

// 🎯 分析存储图片的实际尺寸 (增强兼容性版本)
export async function testImageDimensionAnalysis(imageUrl) {
  const startTime = Date.now();

  try {
    console.log("📊 分析存储图片尺寸...");
    console.log("  图片URL:", imageUrl);

    // 🔥 检查React Native环境
    try {
      // 尝试导入React Native的Image组件
      const { Image: RNImage } = require("react-native");

      if (RNImage && RNImage.getSize) {
        // 使用React Native的Image.getSize方法
        return new Promise((resolve) => {
          // 添加超时保护
          const timeoutId = setTimeout(() => {
            resolve({
              success: false,
              duration: Date.now() - startTime,
              error: "获取图片尺寸超时（30秒）",
            });
          }, 30000);

          RNImage.getSize(
            imageUrl,
            (width, height) => {
              // 成功回调
              clearTimeout(timeoutId);
              const duration = Date.now() - startTime;
              resolve({
                success: true,
                duration,
                width,
                height,
                aspectRatio: parseFloat((width / height).toFixed(3)),
                resolution: width * height,
                megapixels: parseFloat(((width * height) / 1000000).toFixed(2)),
              });
            },
            (error) => {
              // 错误回调
              clearTimeout(timeoutId);
              const duration = Date.now() - startTime;
              console.warn("RNImage.getSize 错误:", error);
              resolve({
                success: false,
                duration,
                error: error?.message || error || "无法获取图片尺寸信息",
              });
            },
          );
        });
      }
    } catch (requireError) {
      console.warn("无法导入React Native Image:", requireError.message);
    }

    // 🔥 备用方案：使用HEAD请求获取基础信息
    console.log("⚠️ 使用备用方案：HEAD请求方式");

    const response = await fetch(imageUrl, {
      method: "HEAD",
    });

    const duration = Date.now() - startTime;

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    // 从响应头尝试获取一些信息
    const contentType = response.headers.get("Content-Type");
    const contentLength = response.headers.get("Content-Length");

    return {
      success: false, // 标记为失败，因为无法获取实际尺寸
      duration,
      error: "React Native环境问题，无法获取具体尺寸",
      fallbackInfo: {
        accessible: true,
        contentType,
        contentLength,
        sizeKB: contentLength
          ? Math.round(parseInt(contentLength) / 1024)
          : null,
        message: "图片可访问，但无法获取尺寸信息（RN兼容性问题）",
      },
    };
  } catch (error) {
    console.error("testImageDimensionAnalysis 完全失败:", error);
    return {
      success: false,
      duration: Date.now() - startTime,
      error: `完全失败: ${error.message}`,
    };
  }
}

// 🎯 对比原始和存储图片的尺寸差异
export function compareImageDimensions(originalDimensions, storedDimensions) {
  if (!originalDimensions.success || !storedDimensions.success) {
    return {
      success: false,
      error: "无法比较 - 其中一个尺寸获取失败",
    };
  }

  const widthRatio = storedDimensions.width / originalDimensions.width;
  const heightRatio = storedDimensions.height / originalDimensions.height;
  const resolutionRatio =
    storedDimensions.resolution / originalDimensions.resolution;

  const widthLoss = Math.round((1 - widthRatio) * 100);
  const heightLoss = Math.round((1 - heightRatio) * 100);
  const resolutionLoss = Math.round((1 - resolutionRatio) * 100);

  // 判断是否为缩略图（分辨率损失超过30%）
  const isThumbnail = resolutionLoss > 30;
  const isSignificantLoss = resolutionLoss > 10;

  return {
    success: true,
    original: originalDimensions,
    stored: storedDimensions,
    ratios: {
      width: parseFloat(widthRatio.toFixed(3)),
      height: parseFloat(heightRatio.toFixed(3)),
      resolution: parseFloat(resolutionRatio.toFixed(3)),
    },
    losses: {
      width: widthLoss,
      height: heightLoss,
      resolution: resolutionLoss,
    },
    analysis: {
      isThumbnail,
      isSignificantLoss,
      quality: isThumbnail ? "缩略图" : isSignificantLoss ? "质量下降" : "良好",
      recommendation: isThumbnail
        ? "建议检查压缩设置，分辨率损失过大"
        : isSignificantLoss
          ? "建议优化压缩参数"
          : "图片质量保持良好",
    },
  };
}

// 🎯 完整的端到端存储测试
export async function testEndToEndStorageFlow(imageUri, options = {}) {
  const results = {
    overall: { success: false, totalTime: 0 },
    steps: {},
  };

  const overallStart = Date.now();

  try {
    console.log("\n🚀 开始端到端存储测试...");

    // 步骤1: 获取原始图片尺寸
    console.log("\n📐 步骤1/8: 获取原始图片尺寸");
    results.steps.originalDimensions =
      await getOriginalImageDimensions(imageUri);

    if (!results.steps.originalDimensions.success) {
      throw new Error(
        `获取原始尺寸失败: ${results.steps.originalDimensions.error}`,
      );
    }

    // 步骤2: Base64转换 (使用适中的压缩质量)
    console.log("\n📝 步骤2/8: Base64转换");
    const quality = options.quality || 0.5; // 默认使用0.5质量
    results.steps.conversion = await testBase64Conversion(imageUri, quality);

    if (!results.steps.conversion.success) {
      throw new Error(`Base64转换失败: ${results.steps.conversion.error}`);
    }

    // 步骤3: 图片上传
    console.log("\n📤 步骤3/8: 图片上传");
    results.steps.upload = await testUploadAPI(results.steps.conversion.base64);

    if (!results.steps.upload.success) {
      throw new Error(
        `上传失败: ${results.steps.upload.data?.error || results.steps.upload.error}`,
      );
    }

    const imageUrl = results.steps.upload.url;

    // 步骤4: AI分析
    console.log("\n🤖 步骤4/8: AI分析");
    results.steps.analysis = await testAnalysisAPI(imageUrl);

    if (!results.steps.analysis.success) {
      console.warn("⚠️ AI分析失败，将使用默认值");
      results.steps.analysis.usedFallback = true;
    }

    // 步骤5: 数据库保存
    console.log("\n💾 步骤5/8: 数据库保存");
    const clothingData = {
      name: results.steps.analysis.analysisData?.name || "端到端测试衣物",
      category_id: results.steps.analysis.analysisData?.category_id || 1,
      image_url: imageUrl,
      color: results.steps.analysis.analysisData?.color || null,
      season: "spring_summer",
    };

    results.steps.save = await testDatabaseSave(clothingData);

    if (!results.steps.save.success) {
      throw new Error(
        `数据库保存失败: ${results.steps.save.data?.error || results.steps.save.error}`,
      );
    }

    const itemId = results.steps.save.itemId;

    // 🔥 步骤6: 从数据库读取数据（存储后环节开始）
    console.log("\n📖 步骤6/8: 从数据库读取数据");
    results.steps.retrieve = await testDatabaseRetrieve(itemId);

    if (!results.steps.retrieve.success) {
      throw new Error(`数据库读取失败: ${results.steps.retrieve.error}`);
    }

    const retrievedImageUrl = results.steps.retrieve.imageUrl;

    // 🔥 步骤7: 验证图片可访问性
    console.log("\n🌐 步骤7/8: 验证图片可访问性");
    results.steps.accessibility =
      await testImageAccessibility(retrievedImageUrl);

    if (!results.steps.accessibility.success) {
      throw new Error(`图片不可访问: ${results.steps.accessibility.error}`);
    }

    // 🔥 步骤8: 分析存储图片尺寸并对比
    console.log("\n📊 步骤8/8: 分析图片尺寸变化");
    results.steps.storedDimensions =
      await testImageDimensionAnalysis(retrievedImageUrl);

    // 🔥 即使尺寸分析失败，也不影响整体测试成功
    if (results.steps.storedDimensions.success) {
      // 🔥 对比分析（只在成功时进行）
      results.steps.comparison = compareImageDimensions(
        results.steps.originalDimensions,
        results.steps.storedDimensions,
      );
    } else {
      // 尺寸分析失败，但不影响整体流程
      console.warn("⚠️ 存储图片尺寸分析失败，但不影响整体测试");
      results.steps.comparison = {
        success: false,
        error: "存储图片尺寸分析失败",
        fallbackInfo: results.steps.storedDimensions.fallbackInfo || null,
      };
    }

    // 计算总时间
    results.overall.totalTime = Date.now() - overallStart;
    results.overall.success = true;

    console.log("\n✅ 端到端存储测试完成!");
    console.log(`⏱️ 总耗时: ${results.overall.totalTime}ms`);

    // 输出关键结果摘要
    if (results.steps.comparison.success) {
      const comp = results.steps.comparison;
      console.log(`\n📊 尺寸对比结果:`);
      console.log(
        `  原始: ${comp.original.width}x${comp.original.height} (${comp.original.megapixels}MP)`,
      );
      console.log(
        `  存储: ${comp.stored.width}x${comp.stored.height} (${comp.stored.megapixels}MP)`,
      );
      console.log(`  分辨率损失: ${comp.losses.resolution}%`);
      console.log(`  质量评价: ${comp.analysis.quality}`);
      console.log(`  建议: ${comp.analysis.recommendation}`);
    } else {
      console.log(`\n⚠️ 尺寸对比分析跳过:`);
      console.log(`  原因: ${results.steps.comparison.error}`);

      if (results.steps.comparison.fallbackInfo) {
        const fallback = results.steps.comparison.fallbackInfo;
        console.log(`  备用信息: ${fallback.message}`);
        if (fallback.contentType) {
          console.log(`    内容类型: ${fallback.contentType}`);
        }
        if (fallback.sizeKB) {
          console.log(`    文件大小: ${fallback.sizeKB}KB`);
        }
      }

      console.log(
        `  💡 图片仍然成功存储和访问，只是React Native兼容性导致无法获取尺寸`,
      );
    }
  } catch (error) {
    results.overall.totalTime = Date.now() - overallStart;
    results.overall.success = false;
    results.overall.error = error.message;

    console.error("\n❌ 端到端存储测试失败:", error.message);
  }

  return results;
}
