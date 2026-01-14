/**
 * Canvas图片处理工具
 */

/**
 * 🎨 Canvas背景处理 - 修复版本，优先获取真实尺寸
 * @param {string} base64Image - Base64图片数据
 * @param {string} backgroundColor - 背景颜色
 * @param {Object} imageInfo - 图片尺寸信息
 * @returns {string} 处理后的base64数据
 */
export async function tryCanvasBackgroundAdditionFixed(
  base64Image,
  backgroundColor,
  imageInfo = null,
) {
  console.log("🎨 Canvas背景处理（修复版本）...");
  console.log("📏 输入尺寸信息:", imageInfo);

  try {
    const { createCanvas, loadImage } = await import("canvas");

    // 清理base64数据
    let cleanImageData = base64Image;
    if (base64Image.includes(",")) {
      cleanImageData = base64Image.split(",")[1];
    }

    // 创建图片buffer
    const imageBuffer = Buffer.from(cleanImageData, "base64");

    // 加载原始透明图片
    const image = await loadImage(imageBuffer);

    // 记录真实尺寸信息
    const actualSize = { width: image.width, height: image.height };
    console.log("✅ Canvas获取真实尺寸:", actualSize);

    // 对比输入的尺寸信息（如果有）
    if (imageInfo) {
      const sizeMatch =
        actualSize.width === imageInfo.width &&
        actualSize.height === imageInfo.height;
      console.log("📊 尺寸信息对比:", {
        输入尺寸: imageInfo,
        实际尺寸: actualSize,
        匹配: sizeMatch ? "✅" : "⚠️",
      });
    }

    // 创建Canvas画布 - 使用图片真实尺寸
    const canvas = createCanvas(actualSize.width, actualSize.height);
    const ctx = canvas.getContext("2d");

    // 绘制背景色
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, actualSize.width, actualSize.height);

    // 绘制透明图片到背景上
    ctx.drawImage(image, 0, 0);

    // 输出为base64
    const resultBase64 = canvas.toDataURL("image/png").split(",")[1];

    console.log("✅ Canvas背景处理成功（尺寸保持）", {
      背景色: backgroundColor,
      尺寸: `${actualSize.width}x${actualSize.height}`,
      输出大小: `${(resultBase64.length / 1024).toFixed(1)}KB`,
      真实尺寸保持: `原${actualSize.width}x${actualSize.height} → 输出${actualSize.width}x${actualSize.height}`,
    });

    return resultBase64;
  } catch (error) {
    console.error("❌ Canvas降级失败:", error);
    throw error;
  }
}

/**
 * 🎨 使用内置方法创建带背景的图片
 * @param {string} imageBase64 - Base64图片数据
 * @param {string} backgroundColor - 背景颜色
 * @returns {string} 处理后的base64数据
 */
export async function createBackgroundWithBuiltinMethods(
  imageBase64,
  backgroundColor,
) {
  console.log("🎨 使用内置方法创建背景...");

  try {
    // 清理base64数据
    let cleanImageData = imageBase64;
    if (imageBase64.includes(",")) {
      cleanImageData = imageBase64.split(",")[1];
    }

    console.log("🖼️ 使用Canvas进行真实背景合成...");

    try {
      const { createCanvas, loadImage } = await import("canvas");

      // 创建图片buffer
      const imageBuffer = Buffer.from(cleanImageData, "base64");

      // 加载原始透明图片
      const image = await loadImage(imageBuffer);

      // 创建Canvas画布
      const canvas = createCanvas(image.width, image.height);
      const ctx = canvas.getContext("2d");

      // 绘制背景色
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, image.width, image.height);

      // 绘制透明图片到背景上
      ctx.drawImage(image, 0, 0);

      // 输出为base64
      const resultBase64 = canvas.toDataURL("image/png").split(",")[1];

      console.log("✅ Canvas内置背景合成成功", {
        背景色: backgroundColor,
        尺寸: `${image.width}x${image.height}`,
        输出大小: `${(resultBase64.length / 1024).toFixed(1)}KB`,
      });

      return resultBase64;
    } catch (canvasError) {
      console.error("❌ Canvas内置处理失败:", canvasError.message);
      throw canvasError;
    }
  } catch (error) {
    console.error("❌ 内置方法失败:", error);
    throw error;
  }
}
