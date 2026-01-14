import { Alert } from "react-native";
import * as FileSystem from "expo-file-system";
import {
  compressImage,
  imageToBase64,
  secondaryCompression,
} from "./imageProcessing";

// 🎨 导入新的Skia背景合成工具
import {
  addBackgroundWithSkia,
  determineSmartBackgroundColor,
} from "./skiaBackgroundComposite";

// 🚀 导入并行处理模块
import { parallelProcessAfterReplicate } from "./parallelProcessing";

export async function removeBackground(
  imageUri,
  setBackgroundRemoving,
  setBackgroundRemoved,
  setBackgroundRemovedImageUri,
  // 🎨 新增：衣物信息用于智能背景分析
  clothingInfo = {},
  // 🚀 新增:并行处理所需参数
  parallelProcessConfig = null,
) {
  if (!imageUri) {
    Alert.alert("错误", "请先选择图片");
    return;
  }

  setBackgroundRemoving(true);
  console.log("=".repeat(80));
  console.log("🎯 [抠图流程启动] 开始背景移除");
  console.log("=".repeat(80));
  console.log("📍 接收到的 imageUri:", {
    前100字符: imageUri.substring(0, 100),
    长度: imageUri.length,
    类型: imageUri.startsWith("file://")
      ? "file://"
      : imageUri.startsWith("data:")
        ? "data:"
        : "未知",
  });
  console.log("👕 衣物信息:", clothingInfo);
  console.log(
    "🚀 并行处理配置:",
    parallelProcessConfig ? "已启用" : "传统模式",
  );
  if (parallelProcessConfig?.aiAnalysisResult) {
    console.log("🧠 传递的AI分析结果:", {
      是否调整方向:
        parallelProcessConfig.aiAnalysisResult.orientationResult?.adjusted ||
        false,
      旋转角度:
        parallelProcessConfig.aiAnalysisResult.orientationResult
          ?.detectionResult?.appliedRotation || "无",
      调整后URI前100字符:
        parallelProcessConfig.aiAnalysisResult.orientationAdjustedUri?.substring(
          0,
          100,
        ) || "无",
    });
  }
  console.log("=".repeat(80));

  // 🎯 关键修复：优先使用AI分析结果中调整后的图片URI
  let actualImageUri = imageUri;
  if (
    parallelProcessConfig?.aiAnalysisResult?.orientationAdjustedUri &&
    parallelProcessConfig.aiAnalysisResult.orientationResult?.adjusted
  ) {
    actualImageUri =
      parallelProcessConfig.aiAnalysisResult.orientationAdjustedUri;
    console.log("=".repeat(80));
    console.log("🔄 [URI修正] 检测到方向已调整，使用调整后的图片");
    console.log("=".repeat(80));
    console.log("  原始URI前100字符:", imageUri.substring(0, 100));
    console.log("  调整后URI前100字符:", actualImageUri.substring(0, 100));
    console.log(
      "  旋转角度:",
      parallelProcessConfig.aiAnalysisResult.orientationResult.detectionResult
        ?.appliedRotation,
    );
    console.log(
      "  URI是否不同:",
      imageUri !== actualImageUri ? "✅ 正确" : "❌ 错误",
    );
    console.log("  🎯 Replicate将使用调整后的图片进行抠图");
    console.log("=".repeat(80));
  } else {
    console.log("ℹ️ 未检测到方向调整，使用原始图片");
  }

  try {
    console.log("=".repeat(80));
    console.log("📐 [压缩阶段] 开始压缩图片");
    console.log("=".repeat(80));
    console.log("📍 压缩前 actualImageUri:", actualImageUri.substring(0, 100));
    console.log(
      "  🔍 使用的URI类型:",
      actualImageUri === imageUri ? "原始URI" : "调整后URI ✅",
    );

    const compressedResult = await compressImage(actualImageUri);

    console.log("✅ 压缩完成:");
    console.log(
      "  压缩后 URI 前100字符:",
      compressedResult.uri.substring(0, 100),
    );
    console.log("  压缩后 URI 长度:", compressedResult.uri.length);
    console.log(
      "  压缩前后URI是否相同:",
      actualImageUri === compressedResult.uri ? "是" : "否",
    );
    console.log("=".repeat(80));

    console.log("📷 转换压缩图片为 base64...");
    const response = await fetch(compressedResult.uri);
    const blob = await response.blob();

    console.log("📊 压缩后文件大小:", Math.round(blob.size / 1024), "KB");

    let base64;
    if (blob.size > 4 * 1024 * 1024) {
      console.log("⚠️ 文件较大，执行二次压缩...");
      base64 = await secondaryCompression(compressedResult.uri);
    } else {
      base64 = await imageToBase64(compressedResult.uri);
    }

    console.log("=".repeat(80));
    console.log("🌐 [Replicate调用] 准备调用Replicate API");
    console.log("=".repeat(80));
    console.log("📦 Base64数据:");
    console.log("  长度:", base64.length);
    console.log("  大小:", Math.round((base64.length * 3) / 4 / 1024), "KB");
    console.log("  前50字符:", base64.substring(0, 50));
    console.log("📝 调用信息:");
    console.log("  原始输入 imageUri 前100字符:", imageUri.substring(0, 100));
    console.log(
      "  实际使用 actualImageUri 前100字符:",
      actualImageUri.substring(0, 100),
    );
    console.log(
      "  压缩后 URI 前100字符:",
      compressedResult.uri.substring(0, 100),
    );
    console.log(
      "  Base64是否来自调整后的图:",
      actualImageUri !== imageUri ? "✅ 是（已调整）" : "❌ 否（未调整）",
    );
    console.log("⚠️ 关键：Replicate将基于这个Base64生成抠图");
    console.log("=".repeat(80));

    // 🎯 新流程：Replicate抠图
    const replicateResult = await callReplicateBackgroundRemoval(base64);

    if (
      replicateResult &&
      replicateResult.success &&
      replicateResult.transparent_url
    ) {
      console.log("=".repeat(80));
      console.log("✅ [Replicate完成] 抠图成功");
      console.log("=".repeat(80));
      console.log("🔗 返回的透明图URL:", {
        前100字符: replicateResult.transparent_url.substring(0, 100),
        长度: replicateResult.transparent_url.length,
        是否HTTP: replicateResult.transparent_url.startsWith("http"),
        是否HTTPS: replicateResult.transparent_url.startsWith("https"),
      });
      console.log("⚠️ 关键检查点：这个URL里的图片方向是否正确？");
      console.log("=".repeat(80));

      // 🚀 判断是否启用并行处理
      if (parallelProcessConfig) {
        console.log("🚀 启动并行处理流程（Skia + GPT）...");

        // 🆕 调用并行处理，传递状态更新函数和 AI 分析结果
        await parallelProcessAfterReplicate({
          transparentImageUrl: replicateResult.transparent_url,
          originalImageUri: actualImageUri, // 🎯 修复：使用调整后的URI
          clothingInfo,
          setBackgroundRemovedImageUri, // 🆕 传递状态更新函数
          setBackgroundRemoved, // 🆕 传递状态更新函数
          aiAnalysisResult: parallelProcessConfig.aiAnalysisResult || null, // 🆕 传递 AI 分析结果
          ...parallelProcessConfig,
        });

        // 并行处理会自动跳转，这里不需要额外操作
        setBackgroundRemoving(false);
        return;
      } else {
        // 传统模式：只做Skia背景处理
        console.log("🎨 传统模式：仅Skia添加背景...");
        const smartBackgroundColor =
          determineSmartBackgroundColor(clothingInfo);
        const finalImageUri = await addBackgroundWithSkia(
          replicateResult.transparent_url,
          smartBackgroundColor,
          { quality: 90 },
        );

        await saveBackgroundRemovedImage(
          {
            segmented_image_url: finalImageUri,
            serviceUsed: "skia_client_side",
          },
          setBackgroundRemovedImageUri,
          setBackgroundRemoved,
        );

        showSuccessMessage({ serviceUsed: "skia_client_side" });
      }
    } else {
      throw new Error(replicateResult?.error || "Replicate抠图失败");
    }
  } catch (error) {
    console.error("❌ 背景移除流程失败:", error);
    handleBackgroundRemovalError(
      error,
      removeBackground,
      imageUri,
      setBackgroundRemoving,
      setBackgroundRemoved,
      setBackgroundRemovedImageUri,
      clothingInfo,
      parallelProcessConfig,
    );
  } finally {
    setBackgroundRemoving(false);
  }
}

/**
 * 调用Replicate背景移除
 */
async function callReplicateBackgroundRemoval(base64) {
  console.log("🚀 调用Replicate抠图API（仅返回透明图）");

  const imageDataUri = `data:image/jpeg;base64,${base64}`;

  const response = await fetch("/api/test-background-removal-simple", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      image_url: imageDataUri,
      model: "u2netcloth",
      alpha_matting: false,
      return_transparent_only: true, // 🎯 只返回透明图URL
      test_mode: true,
    }),
  });

  console.log("📡 Replicate API响应状态:", response.status);

  if (!response.ok) {
    const errorText = await response.text();
    console.error("❌ Replicate抠图失败:", errorText);
    throw new Error(`Replicate抠图失败: ${response.status} - ${errorText}`);
  }

  const result = await response.json();

  console.log("📊 Replicate返回结果:", {
    success: result.success,
    hasTransparentUrl: !!result.processed_url,
    urlPreview: result.processed_url?.substring(0, 100),
    isHttpUrl: result.processed_url?.startsWith("http"),
  });

  if (!result.success || !result.processed_url) {
    throw new Error(result.error || "Replicate未返回透明图URL");
  }

  // 🎯 确认返回的是HTTP URL
  if (!result.processed_url.startsWith("http")) {
    console.warn("⚠️ Replicate返回的不是HTTP URL，可能需要转换");
  }

  return {
    success: true,
    transparent_url: result.processed_url,
  };
}

async function saveBackgroundRemovedImage(
  result,
  setBackgroundRemovedImageUri,
  setBackgroundRemoved,
) {
  console.log("💾 处理Skia智能背景结果...");
  console.log("📊 API返回结果:", {
    hasSegmentedUrl: !!result.segmented_image_url,
    segmented_preview: result.segmented_image_url?.substring(0, 100),
    isSkiaProcessed: result.serviceUsed === "skia_client_side",
  });

  // 🎯 获取最终图片URL
  let finalImageUrl;
  if (result.segmented_image_url) {
    finalImageUrl = result.segmented_image_url;
    console.log("✅ 使用Skia合成的带背景图片");
  } else if (result.mask_image_url) {
    finalImageUrl = result.mask_image_url;
    console.log("⚠️ 降级使用透明抠图");
  } else {
    throw new Error("处理结果中没有找到最终图片");
  }

  // 🛡️ Skia处理的结果应该总是PNG格式，不需要SVG检测
  if (result.serviceUsed === "skia_client_side") {
    console.log("🎨 Skia处理的结果，跳过SVG检测");
  } else {
    // 🛡️ 非Skia结果仍需SVG格式检测和处理（React Native兼容性修复）
    if (finalImageUrl.startsWith("data:image/")) {
      try {
        // 提取base64部分检测SVG
        const base64Part = finalImageUrl.split(",")[1];
        const firstBytes = atob(base64Part.substring(0, 20)).toLowerCase();

        if (firstBytes.includes("<svg") || firstBytes.includes("svg")) {
          console.warn("🚨 检测到SVG格式，React Native不支持");
          Alert.alert(
            "图片格式不兼容",
            "背景移除成功，但返回的图片格式在移动端不支持显示。\n\n这是一个临时的技术问题，不影响衣物保存。",
            [
              {
                text: "使用原图",
                onPress: () => {
                  console.log("🔄 用户选择跳过抠图，使用原图");
                  setBackgroundRemoved(false);
                  setBackgroundRemovedImageUri(null);
                },
              },
              {
                text: "重试抠图",
                onPress: () => {
                  console.log("🔄 用户选择重试抠图");
                },
              },
            ],
          );
          return;
        }
      } catch (svgCheckError) {
        console.warn("⚠️ SVG检测过程出错，继续原有流程:", svgCheckError.message);
      }
    }
  }

  // 🔧 关键修复：智能检测URL格式
  let processedImageUri;

  if (finalImageUrl.startsWith("data:image/")) {
    // ✅ 已经是完整的 data URI，直接使用
    processedImageUri = finalImageUrl;
    console.log("🎯 检测到完整的 data URI，直接使用");
  } else if (
    finalImageUrl.startsWith("http://") ||
    finalImageUrl.startsWith("https://")
  ) {
    // 🌐 HTTP URL，直接使用
    processedImageUri = finalImageUrl;
    console.log("🌐 检测到 HTTP URL，直接使用");
  } else {
    // 📦 纯 base64，添加前缀
    processedImageUri = `data:image/png;base64,${finalImageUrl}`;
    console.log("📦 检测到纯 base64，添加 data URI 前缀");
  }

  // 🔍 验证并记录
  console.log("🔍 处理后的图片URI:", {
    类型: processedImageUri.startsWith("data:") ? "data URI" : "URL",
    长度: processedImageUri.length,
    前100字符: processedImageUri.substring(0, 100),
    处理方法:
      result.serviceUsed === "skia_client_side" ? "Skia客户端" : "服务器端",
  });

  // 📏 检查 data URI 大小
  if (processedImageUri.startsWith("data:")) {
    const sizeKB = Math.round((processedImageUri.length * 3) / 4 / 1024);
    const sizeMB = (sizeKB / 1024).toFixed(2);
    console.log(`📊 Data URI 大小: ${sizeMB}MB (${sizeKB}KB)`);

    if (sizeKB > 3072) {
      console.warn(`⚠️ Data URI 较大 (${sizeMB}MB)，可能影响显示`);
    }
  }

  // 🚀 更新状态
  setBackgroundRemovedImageUri(processedImageUri);
  setBackgroundRemoved(true);
  console.log("✅ Skia智能背景处理成功保存！", {
    hasSmartBackground: !!result.smart_background,
    backgroundColor: result.smart_background?.background_color || "无",
    uriType: processedImageUri.startsWith("data:") ? "data URI" : "URL",
    processingMethod: result.serviceUsed,
    skiaProcessed: result.serviceUsed === "skia_client_side" ? "✅" : "❌",
  });
}

function showSuccessMessage(result) {
  const serviceMessages = {
    skia_client_side: {
      title: "🎨 Skia客户端背景合成成功",
      subtitle: "✨ 使用 @shopify/react-native-skia 本地处理",
      details: `🎯 步骤1：Replicate 专业抠图\n🎨 步骤2：Skia客户端智能背景\n${result.smart_background?.reasoning || "智能背景分析"}\n🌈 背景色: ${result.smart_background?.background_color || "智能选择"}\n⚡ 客户端处理：无服务器依赖\n🏆 Canvas依赖已移除，使用Skia引擎\n✨ 本地高质量合成，保护隐私`,
    },
    replicate_two_step: {
      title: "🚀 两步抠图流程成功",
      subtitle: "✨ 使用测试页面成功方案（Replicate + SVG修复）",
      details: `🎯 步骤1：Replicate 专业抠图\n🎨 步骤2：SVG修复版智能背景\n${result.smart_background?.reasoning || "智能背景分析"}\n🌈 背景色: ${result.smart_background?.background_color || "智能选择"}\n⏱️ 处理时间: ${result.analysis?.processing_time || "两步处理"}秒\n🏆 Canvas依赖已移除，输出格式: ${result.analysis?.output_format || "PNG"}\n✨ 复制测试页面成功流程`,
    },
    replicate_priority: {
      title: "🚀 Replicate 专业抠图成功",
      subtitle: "✨ 使用 Replicate AI 引擎（优先服务）",
      details: `🎯 Replicate 智能抠图 + 智能背景选择\n${result.smart_background?.reasoning || "智能背景分析"}\n🌈 背景色: ${result.smart_background?.background_color || "智能选择"}\n⏱️ 处理时间: ${result.analysis?.total_processing_time || result.analysis?.processing_time || "未知"}秒\n🏆 专业级边缘检测 + 智能背景处理`,
    },
    removebg_fallback: {
      title: "🎉 Remove.bg 备选服务成功",
      subtitle: "✨ 使用 Remove.bg 专业AI引擎（备选方案）",
      details: `⚠️ Skia流程失败，已切换至 Remove.bg\n⏱️ 处理时间: ${result.analysis?.processing_time || "未知"}秒\n🤖 模型: ${result.analysis?.model_used || "Remove.bg AI"} + Smart Background\n🏆 专业级边缘检测和高质量背景移除`,
    },
    removebg_professional: {
      title: "🎉 Remove.bg专业背景移除成功",
      subtitle: "✨ 使用Remove.bg专业AI引擎",
      details: `⏱️ 处理时间: ${result.analysis?.processing_time || "未知"}秒\n🤖 模型: ${result.analysis?.model_used || "Remove.bg AI"}\n🏆 专业级边缘检测和高质量背景移除`,
    },
    smart_background_fallback: {
      title: "🎉 智能抠图+背景成功",
      subtitle: "✨ 备用服务：专业抠图 + 智能背景分析",
      details: `🎯 智能抠图 + 智能背景选择\n${result.smart_background?.reasoning || "智能背景分析"}\n🌈 背景色: ${result.smart_background?.background_color || "智能选择"}\n⏱️ 处理时间: ${result.analysis?.total_processing_time || result.analysis?.processing_time || "未知"}秒\n🏆 备用服务完成背景处理`,
    },
    removebg_basic: {
      title: "🎉 专业背景移除成功",
      subtitle: "✨ 使用Remove.bg专业AI引擎",
      details: `⏱️ 处理时间: ${result.analysis?.processing_time || "未知"}秒\n🤖 模型: ${result.analysis?.model_used || "Remove.bg AI"}\n🏆 专业级边缘检测和高质量背景移除`,
    },
    simple_fallback: {
      title: "✅ 背景移除完成",
      subtitle: "🔧 使用备选处理服务",
      details: `⏱️ 处理时间: ${result.analysis?.processing_time || "未知"}秒\n💡 建议配置Remove.bg API获得更好效果`,
    },
  };

  const message =
    serviceMessages[result.serviceUsed] || serviceMessages.removebg_fallback;

  // 🎨 如果有智能背景信息，显示详细信息
  let finalDetails = message.details;
  if (
    result.smart_background &&
    (result.serviceUsed === "skia_client_side" ||
      result.serviceUsed === "smart_background_fallback" ||
      result.serviceUsed === "replicate_priority" ||
      result.serviceUsed === "replicate_two_step")
  ) {
    finalDetails = message.details;
  }

  Alert.alert(message.title, `${message.subtitle}\n\n${finalDetails}`, [
    { text: "太棒了！", onPress: () => {} },
  ]);
}

function handleBackgroundRemovalError(
  error,
  removeBackgroundFn,
  imageUri,
  setBackgroundRemoving,
  setBackgroundRemoved,
  setBackgroundRemovedImageUri,
  clothingInfo = {}, // 传递衣物信息用于重试
  parallelProcessConfig = null,
) {
  let errorTitle = "背景移除失败";
  let errorMessage = "处理过程中出现问题";
  let suggestions = "您可以继续进行AI识别，或手动编辑衣物信息。";
  let actions = [
    { text: "跳过", style: "default" },
    {
      text: "重试",
      onPress: () =>
        removeBackgroundFn(
          imageUri,
          setBackgroundRemoving,
          setBackgroundRemoved,
          setBackgroundRemovedImageUri,
          clothingInfo,
          parallelProcessConfig,
        ),
      style: "default",
    },
  ];

  // 🔒 安全的错误消息提取
  const errorMsg = error?.message || "未知错误";

  if (errorMsg.includes("Replicate 积分不足")) {
    errorTitle = "💳 Replicate 积分不足";
    errorMessage = "Replicate 和 Remove.bg 服务都不可用";
    suggestions =
      "1. 为 Replicate 账户充值: https://replicate.com/account/billing\n2. 或检查 Remove.bg API 配置作为备选\n3. 或跳过背景移除直接进行AI识别";
    actions = [
      { text: "跳过", style: "default" },
      {
        text: "了解充值",
        onPress: () => {
          Alert.alert(
            "Replicate 充值说明",
            "1. 浏览器打开: https://replicate.com/account/billing\n2. 添加信用卡并充值（建议 $5-10）\n3. 每次抠图约 $0.01-0.05\n4. 重新尝试抠图功能",
          );
        },
      },
    ];
  } else if (errorMsg.includes("需要配置 Remove.bg API 密钥作为备选")) {
    errorTitle = "⚙️ Replicate 失败，需要备选方案";
    errorMessage = "Replicate 服务不可用，需要配置 Remove.bg 作为备选";
    suggestions =
      "1. Replicate 服务当前不可用\n2. 配置 Remove.bg API 作为备选方案\n3. 访问 remove.bg/api 获取免费API密钥（每月50张）\n4. 在Project Settings → Secrets中添加 REMOVEBG_API_KEY";
    actions = [
      { text: "跳过", style: "default" },
      {
        text: "了解配置",
        onPress: () => {
          Alert.alert(
            "Remove.bg 配置说明",
            "1. 浏览器打开: https://www.remove.bg/api\n2. 注册并获取免费API密钥\n3. 在Anything平台的Project Settings → Secrets中添加:\n   密钥名: REMOVEBG_API_KEY\n   密钥值: 你的API密钥\n4. 作为 Replicate 的备选方案",
          );
        },
      },
    ];
  } else if (errorMsg.includes("所有背景移除服务都失败")) {
    errorTitle = "❌ 所有服务都失败";
    errorMessage = "Replicate 和 Remove.bg 服务都不可用";
    suggestions = "建议检查网络连接和API配置，或跳过背景移除直接进行AI识别。";
  } else if (errorMsg.includes("需要配置Remove.bg API密钥")) {
    errorTitle = "⚙️ 需要配置API密钥";
    errorMessage = "要使用专业背景移除功能，需要配置Remove.bg API密钥";
    suggestions =
      "1. 访问 remove.bg/api 注册获取免费API密钥（每月50张）\n2. 在Project Settings → Secrets中添加 REMOVEBG_API_KEY\n3. 重新尝试";
    actions = [
      { text: "跳过", style: "default" },
      {
        text: "了解配置",
        onPress: () => {
          Alert.alert(
            "配置说明",
            "1. 浏览器打开: https://www.remove.bg/api\n2. 注册并获取免费API密钥\n3. 在Anything平台的Project Settings → Secrets中添加:\n   密钥名: REMOVEBG_API_KEY\n   密钥值: 你的API密钥",
          );
        },
      },
    ];
  } else if (errorMsg.includes("Failed to fetch")) {
    errorMessage = "网络连接失败";
    suggestions = "请检查网络连接后重试，或跳过背景移除直接进行AI识别。";
  } else if (errorMsg.includes("所有背景移除服务都不可用")) {
    errorMessage = "背景移除服务暂时不可用";
    suggestions = "服务可能正在维护中，建议跳过背景移除直接进行AI识别。";
  } else {
    errorMessage = errorMsg;
  }

  Alert.alert(errorTitle, `${errorMessage}\n\n${suggestions}`, actions);
}
