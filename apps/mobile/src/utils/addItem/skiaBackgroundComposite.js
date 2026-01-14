/**
 * 🎨 Skia背景合成工具
 * 使用 @shopify/react-native-skia 在客户端添加背景色
 * 复用现有的Skia环境和代码
 */

import { Skia, useImage } from "@shopify/react-native-skia";
import { Alert, Platform } from "react-native";

/**
 * 🎨 使用Skia为透明图片添加纯色背景
 * @param {string} transparentImageUri - 透明背景的图片URI（base64或URL）
 * @param {string} backgroundColor - 背景颜色（十六进制格式，如 "#F8F9FA"）
 * @param {Object} options - 可选配置
 * @param {number} options.paddingPercent - 边距百分比（默认0.10，即10%）
 * @param {number} options.paddingTop - 顶部边距（覆盖paddingPercent）
 * @param {number} options.paddingBottom - 底部边距（覆盖paddingPercent）
 * @param {number} options.paddingLeft - 左侧边距（覆盖paddingPercent）
 * @param {number} options.paddingRight - 右侧边距（覆盖paddingPercent）
 * @param {number} options.quality - 图片质量（默认95）
 * @returns {Promise<string>} 返回合成后的图片base64 URI
 */
export async function addBackgroundWithSkia(
  transparentImageUri,
  backgroundColor = "#F8F9FA",
  options = {},
) {
  console.log("=".repeat(80));
  console.log("🎨 [Skia核心] addBackgroundWithSkia 开始");
  console.log("=".repeat(80));
  console.log("📍 输入参数:", {
    透明图URI类型: transparentImageUri.startsWith("data:") ? "data URI" : "URL",
    透明图URI前100字符: transparentImageUri.substring(0, 100),
    透明图URI长度: transparentImageUri.length,
    背景色: backgroundColor,
    平台: Platform.OS,
    边距配置: options.paddingPercent || "默认10%",
  });
  console.log("=".repeat(80));

  try {
    // 🚨 Web环境检测
    if (Platform.OS === "web") {
      console.warn("⚠️ Skia在Web环境中功能受限，建议使用原生环境或Canvas API");
      throw new Error(
        "Skia背景合成在Web环境中不可用，请在iOS或Android设备上使用",
      );
    }

    // 🔍 数据验证
    if (!transparentImageUri) {
      throw new Error("缺少透明图片URI");
    }

    // 🔍 检查Skia可用性
    console.log("🔍 检查Skia API可用性...");
    console.log("📊 Skia API详情:", {
      Surface: !!Skia.Surface,
      "Surface.Make": typeof Skia.Surface?.Make,
      Image: !!Skia.Image,
      "Image.MakeImageFromEncoded": typeof Skia.Image?.MakeImageFromEncoded,
      Data: !!Skia.Data,
      "Data.fromURI": typeof Skia.Data?.fromURI,
      Paint: typeof Skia.Paint,
      Color: typeof Skia.Color,
      ImageFormat: !!Skia.ImageFormat,
      "ImageFormat.PNG": !!(Skia.ImageFormat && Skia.ImageFormat.PNG),
    });

    if (
      !Skia.Surface ||
      !Skia.Image ||
      !Skia.Data ||
      !Skia.Paint ||
      !Skia.Color
    ) {
      throw new Error("Skia核心API不可用");
    }

    // 🖼️ 加载透明图片
    console.log("=".repeat(80));
    console.log("📥 [加载图片] 开始加载透明图片");
    console.log("=".repeat(80));
    console.log("📍 加载的URI:", transparentImageUri.substring(0, 100));

    const imageData = await loadImageData(transparentImageUri);
    const image = Skia.Image.MakeImageFromEncoded(imageData);

    if (!image) {
      throw new Error("无法解码透明图片");
    }

    const originalWidth = image.width();
    const originalHeight = image.height();

    console.log("✅ 图片加载成功:");
    console.log("  原始尺寸:", `${originalWidth}x${originalHeight}`);
    console.log("  图片对象:", image ? "有效" : "无效");
    console.log("⚠️ 注意：此时图片的方向已经是Replicate返回的方向");
    console.log("   如果Replicate返回的图方向错误，这里也会错误");
    console.log("=".repeat(80));

    // 🆕 添加边距设置（默认10%边距，确保衣物完整显示）
    const paddingPercent =
      options.paddingPercent !== undefined ? options.paddingPercent : 0.1;
    const defaultPadding = Math.round(
      Math.max(originalWidth, originalHeight) * paddingPercent,
    );

    const paddingTop =
      options.paddingTop !== undefined ? options.paddingTop : defaultPadding;
    const paddingBottom =
      options.paddingBottom !== undefined
        ? options.paddingBottom
        : defaultPadding;
    const paddingLeft =
      options.paddingLeft !== undefined ? options.paddingLeft : defaultPadding;
    const paddingRight =
      options.paddingRight !== undefined
        ? options.paddingRight
        : defaultPadding;

    // 🆕 计算新的画布尺寸（包含边距）
    const canvasWidth = Math.round(originalWidth + paddingLeft + paddingRight);
    const canvasHeight = Math.round(
      originalHeight + paddingTop + paddingBottom,
    );

    console.log("📊 图片信息:", {
      原始尺寸: `${originalWidth}x${originalHeight}`,
      边距百分比: `${(paddingPercent * 100).toFixed(1)}%`,
      实际边距: {
        top: paddingTop,
        bottom: paddingBottom,
        left: paddingLeft,
        right: paddingRight,
      },
      画布尺寸: `${canvasWidth}x${canvasHeight}`,
      尺寸增加: `${((canvasWidth / originalWidth - 1) * 100).toFixed(1)}%`,
    });

    // 🎨 创建更大的画布（包含边距）
    console.log("🎨 创建Skia画布（含边距，确保衣物完整显示）...");
    const surface = Skia.Surface.Make(canvasWidth, canvasHeight);
    if (!surface) {
      throw new Error("无法创建Skia Surface");
    }

    const canvas = surface.getCanvas();

    // 🌈 解析背景色
    const bgColor = parseColor(backgroundColor);
    console.log("🌈 背景色解析:", bgColor);

    // 🎯 绘制背景色（填充整个画布，包括边距区域）
    canvas.clear(bgColor);
    console.log("✅ 背景色已填充（含边距区域）");

    // 🖼️ 绘制透明图片在中心位置
    const paint = Skia.Paint();
    paint.setAntiAlias(true);

    // 🆕 居中绘制衣物（添加边距偏移）
    const drawX = Math.round(paddingLeft);
    const drawY = Math.round(paddingTop);

    console.log("🖌️ 开始绘制图片到画布:");
    console.log("  绘制位置: x=" + drawX + ", y=" + drawY);
    console.log("  原始尺寸: " + originalWidth + "x" + originalHeight);

    canvas.drawImage(image, drawX, drawY, paint);

    console.log("✅ 图片已绘制到画布");
    console.log("⚠️ 绘制时未进行任何旋转操作，保持原方向");

    // 📸 导出为图片
    console.log("=".repeat(80));
    console.log("📸 [导出图片] 开始编码");
    console.log("=".repeat(80));

    const snapshot = surface.makeImageSnapshot();
    if (!snapshot) {
      throw new Error("无法创建图片快照");
    }

    // 🔧 智能编码策略 - 支持多个版本的Skia
    console.log("🔄 开始图片编码...");
    const quality = options.quality || 95;
    let finalUri = null;

    try {
      // 🎯 方法1: 使用 ImageFormat.PNG (首选)
      if (Skia.ImageFormat && Skia.ImageFormat.PNG) {
        console.log("✅ 使用 ImageFormat.PNG 编码");
        const pngBytes = snapshot.encodeToBytes(Skia.ImageFormat.PNG, quality);
        if (pngBytes) {
          const base64Data = bytesToBase64(pngBytes);
          finalUri = `data:image/png;base64,${base64Data}`;
        }
      }
    } catch (error) {
      console.warn("⚠️ ImageFormat.PNG 编码失败:", error.message);
    }

    // 🎯 方法2: 使用 encodeToBytes 无格式参数 (备选)
    if (!finalUri) {
      try {
        console.log("🔄 尝试默认格式编码...");
        const defaultBytes = snapshot.encodeToBytes();
        if (defaultBytes) {
          const base64Data = bytesToBase64(defaultBytes);
          finalUri = `data:image/png;base64,${base64Data}`;
          console.log("✅ 默认格式编码成功");
        }
      } catch (error) {
        console.warn("⚠️ 默认格式编码失败:", error.message);
      }
    }

    // 🎯 方法3: 使用 makeImageFromEncoded + re-encode (最后备选)
    if (!finalUri) {
      try {
        console.log("🔄 尝试重编码方式...");
        // 这种方法适用于某些Skia版本
        const reEncodedBytes = snapshot.encodeToBytes(85); // 质量参数
        if (reEncodedBytes) {
          const base64Data = bytesToBase64(reEncodedBytes);
          finalUri = `data:image/png;base64,${base64Data}`;
          console.log("✅ 重编码成功");
        }
      } catch (error) {
        console.warn("⚠️ 重编码失败:", error.message);
      }
    }

    if (!finalUri) {
      throw new Error("所有图片编码方法都失败了，可能是Skia版本兼容性问题");
    }

    // 📊 结果统计
    const finalSizeKB = Math.round((finalUri.length * 3) / 4 / 1024);
    console.log("=".repeat(80));
    console.log("🎉 [Skia完成] 背景合成完成");
    console.log("=".repeat(80));
    console.log("📊 处理结果:", {
      原始尺寸: `${originalWidth}x${originalHeight}`,
      最终尺寸: `${canvasWidth}x${canvasHeight}`,
      边距: `${defaultPadding}px (${(paddingPercent * 100).toFixed(1)}%)`,
      背景色: backgroundColor,
      最终大小: `${finalSizeKB}KB`,
      输出类型: finalUri.startsWith("data:") ? "data URI" : "其他",
      输出前50字符: finalUri.substring(0, 50),
    });
    console.log("⚠️ 重要：输出图片的方向与输入透明图相同");
    console.log("   如果输入的透明图方向错误，输出也会错误");
    console.log("=".repeat(80));

    // 🧹 清理资源
    image.dispose();
    surface.dispose();
    snapshot.dispose();
    paint.dispose();

    return finalUri;
  } catch (error) {
    console.error("=".repeat(80));
    console.error("❌ [Skia错误] 背景合成失败");
    console.error("=".repeat(80));
    console.error("📋 错误详情:", {
      message: error.message,
      stack: error.stack,
      platform: Platform.OS,
    });
    console.error("=".repeat(80));
    throw new Error(`Skia背景合成失败: ${error.message}`);
  }
}

/**
 * 📥 加载图片数据
 * @param {string} uri - 图片URI（支持data URI和HTTP URL）
 * @returns {Promise<Data>} 图片数据
 */
async function loadImageData(uri) {
  try {
    console.log("📥 [loadImageData] Loading image data from URI...");
    console.log("  URI前100字符:", uri.substring(0, 100));

    // 🎯 Skia.Data.fromURI 支持 data URI 和 HTTP URL
    const data = await Skia.Data.fromURI(uri);

    if (!data) {
      throw new Error("无法加载图片数据");
    }

    console.log("✅ [loadImageData] Image data loaded successfully");
    console.log("  数据大小:", data.size || "未知");

    return data;
  } catch (error) {
    console.error("❌ [loadImageData] Failed to load image data:", error);
    throw new Error(`无法加载图片数据: ${error.message}`);
  }
}

/**
 * 🔧 将字节数组转换为Base64字符串
 * @param {Uint8Array} bytes - 字节数组
 * @returns {string} Base64字符串
 */
function bytesToBase64(bytes) {
  try {
    // 🎯 方法1: 使用 Buffer (Node.js 环境)
    if (typeof Buffer !== "undefined") {
      console.log("✅ 使用 Buffer 进行 Base64 编码");
      return Buffer.from(bytes).toString("base64");
    }

    // 🎯 方法2: 手动实现 Base64 编码 (React Native 环境)
    console.log("✅ 使用手动 Base64 编码");
    const chars =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let result = "";
    let i = 0;

    while (i < bytes.length) {
      const byte1 = bytes[i++];
      const byte2 = i < bytes.length ? bytes[i++] : 0;
      const byte3 = i < bytes.length ? bytes[i++] : 0;

      const enc1 = byte1 >> 2;
      const enc2 = ((byte1 & 3) << 4) | (byte2 >> 4);
      const enc3 = ((byte2 & 15) << 2) | (byte3 >> 6);
      const enc4 = byte3 & 63;

      result += chars[enc1] + chars[enc2];
      result += i - 1 < bytes.length ? chars[enc3] : "=";
      result += i < bytes.length ? chars[enc4] : "=";
    }

    return result;
  } catch (error) {
    console.error("❌ Failed to convert bytes to base64:", error);
    throw new Error(`字节转换Base64失败: ${error.message}`);
  }
}

/**
 * 🌈 解析颜色字符串为Skia Color
 * @param {string} colorString - 颜色字符串（如 "#FF6B6B" 或 "#F8F9FA"）
 * @returns {Float32Array} Skia Color
 */
function parseColor(colorString) {
  try {
    // 移除#号
    const hex = colorString.replace("#", "");

    if (hex.length !== 6) {
      throw new Error("颜色格式应为#RRGGBB");
    }

    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);

    console.log("🎨 颜色分量:", { r, g, b });

    return Skia.Color(r, g, b, 255); // RGBA，A=255表示不透明
  } catch (error) {
    console.warn("⚠️ 颜色解析失败，使用默认颜色:", error.message);
    return Skia.Color(248, 249, 250, 255); // 默认淡灰色
  }
}

/**
 * 🎯 智能背景色选择（移植自原有逻辑）
 * @param {Object} clothingInfo - 衣物信息
 * @returns {string} 背景色十六进制字符串
 */
export function determineSmartBackgroundColor(clothingInfo = {}) {
  const color = clothingInfo.color?.toLowerCase() || "";
  const name = clothingInfo.name?.toLowerCase() || "";
  const tags = (clothingInfo.tags || []).map((t) => t.toLowerCase()).join(" ");
  const allText = `${color} ${name} ${tags}`;

  console.log("🎨 分析衣物信息选择背景色:", {
    color,
    name,
    tags: clothingInfo.tags,
  });

  // 深色衣物 → 淡白色背景
  if (
    color.includes("黑") ||
    color.includes("深") ||
    color.includes("black") ||
    color.includes("dark") ||
    allText.includes("黑色") ||
    allText.includes("深色")
  ) {
    console.log("✅ 检测到深色衣物 → 淡白色背景");
    return "#FEFEFE";
  }

  // 白色/浅色衣物 → 淡灰色背景
  if (
    color.includes("白") ||
    color.includes("浅") ||
    color.includes("淡") ||
    color.includes("white") ||
    color.includes("light") ||
    allText.includes("白色") ||
    allText.includes("浅色")
  ) {
    console.log("✅ 检测到浅色衣物 → 淡灰色背景");
    return "#F8F9FA";
  }

  // 默认：淡灰色背景（最中性）
  console.log("ℹ️ 默认背景色 → 淡灰色");
  return "#F8F9FA";
}

/**
 * 🧪 测试Skia背景合成功能
 * @returns {Promise<Object>} 测试结果详情
 */
export async function testSkiaBackgroundComposite() {
  const testResults = {
    platform: Platform.OS,
    skiaAvailable: false,
    apisAvailable: {},
    base64Available: false,
    imageFormatAvailable: false,
    testPassed: false,
    errors: [],
    warnings: [],
  };

  try {
    console.log("🧪 开始测试Skia背景合成...");
    console.log("📱 当前平台:", Platform.OS);

    // 🚨 Web环境警告
    if (Platform.OS === "web") {
      const warning = "Skia在Web环境中功能受限，建议在iOS或Android设备上测试";
      testResults.warnings.push(warning);
      console.warn("⚠️", warning);
    }

    // 🔍 检查Skia基础环境
    testResults.skiaAvailable = !!(
      Skia &&
      Skia.Surface &&
      Skia.Image &&
      Skia.Data
    );

    if (!testResults.skiaAvailable) {
      const error = "Skia环境不完整，缺少必要的API";
      testResults.errors.push(error);
      console.error("❌", error);
      return testResults;
    }

    console.log("✅ Skia基础API检查通过");

    // 🧪 检查具体API可用性
    console.log("🔍 详细API检查...");

    testResults.apisAvailable = {
      "Surface.Make": typeof Skia.Surface?.Make === "function",
      "Image.MakeImageFromEncoded":
        typeof Skia.Image?.MakeImageFromEncoded === "function",
      "Data.fromURI": typeof Skia.Data?.fromURI === "function",
      Paint: typeof Skia.Paint === "function",
      Color: typeof Skia.Color === "function",
      ImageFormat: !!Skia.ImageFormat,
      "ImageFormat.PNG": !!(Skia.ImageFormat && Skia.ImageFormat.PNG),
    };

    console.log("📊 API可用性:", testResults.apisAvailable);

    // 🔍 检查Base64编码能力
    testResults.base64Available = typeof Buffer !== "undefined";
    console.log(
      "📊 Base64编码方式:",
      testResults.base64Available ? "Buffer" : "手动实现",
    );

    // 🔍 检查ImageFormat
    testResults.imageFormatAvailable = !!(
      Skia.ImageFormat && Skia.ImageFormat.PNG
    );

    // 🔍 检查关键核心API（但不因为ImageFormat缺失而停止）
    const coreApis = [
      "Surface.Make",
      "Image.MakeImageFromEncoded",
      "Data.fromURI",
      "Paint",
      "Color",
    ];
    const missingCoreApis = coreApis.filter(
      (api) => !testResults.apisAvailable[api],
    );
    const missingOptionalApis = Object.entries(testResults.apisAvailable)
      .filter(([key, available]) => !available && !coreApis.includes(key))
      .map(([key]) => key);

    if (missingCoreApis.length > 0) {
      const error = `缺少核心API: ${missingCoreApis.join(", ")}`;
      testResults.errors.push(error);
      console.error("❌", error);

      // 核心API缺失时停止测试
      if (Platform.OS !== "web") {
        throw new Error(error);
      }
    }

    if (missingOptionalApis.length > 0) {
      const warning = `缺少可选API: ${missingOptionalApis.join(", ")} (将使用备选方法)`;
      testResults.warnings.push(warning);
      console.warn("⚠️", warning);
    }

    // 🧪 实际测试（在原生环境且核心API可用时）
    if (Platform.OS !== "web" && missingCoreApis.length === 0) {
      console.log("🧪 开始实际功能测试...");

      if (!testResults.imageFormatAvailable) {
        testResults.warnings.push("ImageFormat.PNG不可用，将测试备选编码方法");
        console.log("⚠️ ImageFormat.PNG不可用，将测试备选编码方法");
      }

      // 创建一个简单的测试图片（1x1像素的透明PNG）
      const testImageBase64 =
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
      const testUri = `data:image/png;base64,${testImageBase64}`;

      console.log("🧪 测试图片URI已准备");

      try {
        const result = await addBackgroundWithSkia(testUri, "#FF6B6B", {
          quality: 90,
          paddingPercent: 0.05, // 测试5%边距
        });

        if (result && result.startsWith("data:image/png;base64,")) {
          testResults.testPassed = true;
          console.log("✅ Skia背景合成测试通过（含边距功能）");
          console.log("📊 测试结果长度:", result.length);

          // 根据可用API推断使用的编码方法
          if (testResults.imageFormatAvailable) {
            testResults.warnings.push("使用ImageFormat.PNG编码成功");
          } else {
            testResults.warnings.push("使用备选编码方法成功");
          }
        } else {
          testResults.errors.push("结果格式错误");
          console.error("❌ Skia背景合成测试失败：结果格式错误");
          console.log(
            "📋 实际结果:",
            result ? result.substring(0, 100) + "..." : "null",
          );
        }
      } catch (testError) {
        testResults.errors.push(`背景合成测试失败: ${testError.message}`);
        console.error("❌ 背景合成测试失败:", testError);
      }
    } else {
      if (Platform.OS === "web") {
        testResults.warnings.push("Web环境跳过实际测试");
        console.log("⚠️ Web环境跳过实际测试");
      } else if (missingCoreApis.length > 0) {
        testResults.warnings.push("核心API不可用，跳过实际测试");
        console.log("⚠️ 核心API不可用，跳过实际测试");
      }
    }

    return testResults;
  } catch (error) {
    testResults.errors.push(error.message);
    console.error("❌ Skia背景合成测试失败:", error);
    console.error("📋 错误堆栈:", error.stack);
    return testResults;
  }
}
