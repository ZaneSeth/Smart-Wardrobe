/**
 * SVG图片合成工具 - 无Canvas依赖版本
 */

import { estimateImageDimensionsFromBase64Conservative } from "./imageAnalysis.js";

/**
 * 🎨 创建真实的SVG合成图片 - 修复版本，优先获取真实尺寸（无Canvas依赖）
 * @param {string} imageBase64 - Base64图片数据
 * @param {string} backgroundColor - 背景颜色
 * @param {Object} imageInfo - 图片尺寸信息
 * @returns {Object} {base64: string, type: 'png'|'svg', width: number, height: number}
 */
export async function createRealSVGCompositeFixed(
  imageBase64,
  backgroundColor,
  imageInfo = null,
) {
  console.log("🎨 创建真实SVG合成图片（无Canvas依赖版本）...");
  console.log("📏 输入尺寸信息:", imageInfo);

  try {
    // 按优先级获取图片尺寸（无Canvas依赖）
    let actualSize;

    // 优先级1：使用传入的尺寸信息（最准确）
    if (imageInfo && imageInfo.width && imageInfo.height) {
      actualSize = { width: imageInfo.width, height: imageInfo.height };
      console.log("✅ 使用传入的尺寸信息:", actualSize);
    } else {
      // 优先级2：尝试使用Sharp获取尺寸（如果可用）
      try {
        console.log("🔍 尝试使用Sharp获取真实尺寸...");
        const sharp = await import("sharp");
        const imageBuffer = Buffer.from(imageBase64, "base64");
        const metadata = await sharp.default(imageBuffer).metadata();
        actualSize = { width: metadata.width, height: metadata.height };
        console.log("✅ Sharp成功获取真实尺寸:", actualSize);
      } catch (sharpError) {
        console.log("⚠️ Sharp不可用，尝试解析图片头部...");

        // 优先级3：纯JavaScript解析图片头部获取尺寸
        try {
          const imageBuffer = Buffer.from(imageBase64, "base64");
          const parsedSize = getImageDimensionsFromBuffer(imageBuffer);
          if (parsedSize) {
            actualSize = { width: parsedSize.width, height: parsedSize.height };
            console.log(
              "✅ 解析图片头部获取尺寸:",
              actualSize,
              `格式: ${parsedSize.format}`,
            );
          } else {
            throw new Error("无法解析图片头部");
          }
        } catch (parseError) {
          console.log("⚠️ 解析头部失败，使用改进估算算法");

          // 优先级4：使用改进的估算算法（最后的备选）
          actualSize =
            estimateImageDimensionsFromBase64Conservative(imageBase64);
          console.log("⚠️ 使用改进的估算算法:", actualSize);
        }
      }
    }

    console.log("📏 SVG最终使用尺寸:", actualSize);

    // 清理base64数据（确保没有data URL前缀）
    let cleanImageBase64 = imageBase64;
    if (imageBase64.includes(",")) {
      cleanImageBase64 = imageBase64.split(",")[1];
    }

    // 创建data URL
    const imageDataUrl = `data:image/png;base64,${cleanImageBase64}`;

    // 创建SVG内容 - 使用真实尺寸
    const svgContent = `<svg width="${actualSize.width}" height="${actualSize.height}" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="${backgroundColor}"/>
  <image x="0" y="0" width="100%" height="100%" href="${imageDataUrl}" preserveAspectRatio="xMidYMid meet"/>
</svg>`;

    console.log("✅ SVG合成完成（无Canvas依赖）", {
      背景色: backgroundColor,
      尺寸: `${actualSize.width}x${actualSize.height}`,
      输出格式: "待定（尝试PNG转换）",
      真实尺寸保持: "✅",
      Canvas依赖: "❌ 已移除",
    });

    // 尝试将SVG转换为PNG（如果可能）
    try {
      const conversionResult = await convertSVGToPNGIfPossible(svgContent);

      if (conversionResult.success) {
        console.log("✅ SVG成功转换为PNG，尺寸保持");
        return {
          base64: conversionResult.base64,
          type: "png",
          width: actualSize.width,
          height: actualSize.height,
          canvas_dependency_removed: true,
          conversion_method: "sharp",
        };
      } else {
        console.log("⚠️ SVG转PNG失败，返回SVG格式:", conversionResult.error);
        return {
          base64: conversionResult.base64,
          type: "svg",
          width: actualSize.width,
          height: actualSize.height,
          canvas_dependency_removed: true,
          fallback_reason: conversionResult.error,
        };
      }
    } catch (conversionError) {
      console.log(
        "⚠️ SVG转PNG过程出错，返回SVG base64:",
        conversionError.message,
      );
      // 将SVG转换为base64返回
      const svgBase64 = Buffer.from(svgContent).toString("base64");
      return {
        base64: svgBase64,
        type: "svg",
        width: actualSize.width,
        height: actualSize.height,
        canvas_dependency_removed: true,
        fallback_reason: conversionError.message,
      };
    }
  } catch (error) {
    console.error("❌ SVG合成失败:", error);
    throw error;
  }
}

/**
 * 🎨 创建真实的SVG合成图片 - 标准版本（无Canvas依赖）
 * @param {string} imageBase64 - Base64图片数据
 * @param {string} backgroundColor - 背景颜色
 * @returns {Object} {base64: string, type: 'png'|'svg', width: number, height: number}
 */
export async function createRealSVGComposite(imageBase64, backgroundColor) {
  console.log("🎨 创建真实SVG合成图片（无Canvas依赖）...");

  try {
    // 按优先级获取图片尺寸（无Canvas依赖）
    let actualSize;

    // 优先级1：尝试使用Sharp获取尺寸（如果可用）
    try {
      console.log("🔍 尝试使用Sharp获取真实尺寸...");
      const sharp = await import("sharp");
      const imageBuffer = Buffer.from(imageBase64, "base64");
      const metadata = await sharp.default(imageBuffer).metadata();
      actualSize = { width: metadata.width, height: metadata.height };
      console.log("✅ Sharp成功获取真实尺寸:", actualSize);
    } catch (sharpError) {
      console.log("⚠️ Sharp不可用，尝试解析图片头部...");

      // 优先级2：纯JavaScript解析图片头部获取尺寸
      try {
        const imageBuffer = Buffer.from(imageBase64, "base64");
        const parsedSize = getImageDimensionsFromBuffer(imageBuffer);
        if (parsedSize) {
          actualSize = { width: parsedSize.width, height: parsedSize.height };
          console.log(
            "✅ 解析图片头部获取尺寸:",
            actualSize,
            `格式: ${parsedSize.format}`,
          );
        } else {
          throw new Error("无法解析图片头部");
        }
      } catch (parseError) {
        console.log("⚠️ 解析头部失败，使用改进估算算法");

        // 优先级3：使用改进的估算算法（最后的备选）
        actualSize = estimateImageDimensionsFromBase64Conservative(imageBase64);
        console.log("⚠️ 使用改进的估算算法:", actualSize);
      }
    }

    console.log("📏 使用SVG尺寸:", actualSize);

    // 清理base64数据
    let cleanImageBase64 = imageBase64;
    if (imageBase64.includes(",")) {
      cleanImageBase64 = imageBase64.split(",")[1];
    }

    // 创建data URL
    const imageDataUrl = `data:image/png;base64,${cleanImageBase64}`;

    // 创建SVG内容 - 使用真实尺寸
    const svgContent = `<svg width="${actualSize.width}" height="${actualSize.height}" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="${backgroundColor}"/>
  <image x="0" y="0" width="100%" height="100%" href="${imageDataUrl}" preserveAspectRatio="xMidYMid meet"/>
</svg>`;

    console.log("✅ SVG合成完成（无Canvas依赖）", {
      背景色: backgroundColor,
      尺寸: `${actualSize.width}x${actualSize.height}`,
      输出格式: "待定（尝试PNG转换）",
      真实尺寸保持: "✅",
      Canvas依赖: "❌ 已移除",
    });

    // 尝试将SVG转换为PNG（如果可能）
    try {
      const conversionResult = await convertSVGToPNGIfPossible(svgContent);

      if (conversionResult.success) {
        console.log("✅ SVG成功转换为PNG，尺寸保持");
        return {
          base64: conversionResult.base64,
          type: "png",
          width: actualSize.width,
          height: actualSize.height,
          canvas_dependency_removed: true,
          conversion_method: "sharp",
        };
      } else {
        console.log("⚠️ SVG转PNG失败，返回SVG格式:", conversionResult.error);
        return {
          base64: conversionResult.base64,
          type: "svg",
          width: actualSize.width,
          height: actualSize.height,
          canvas_dependency_removed: true,
          fallback_reason: conversionResult.error,
        };
      }
    } catch (conversionError) {
      console.log(
        "⚠️ SVG转PNG过程出错，返回SVG base64:",
        conversionError.message,
      );
      // 将SVG转换为base64返回
      const svgBase64 = Buffer.from(svgContent).toString("base64");
      return {
        base64: svgBase64,
        type: "svg",
        width: actualSize.width,
        height: actualSize.height,
        canvas_dependency_removed: true,
        fallback_reason: conversionError.message,
      };
    }
  } catch (error) {
    console.error("❌ SVG合成失败:", error);
    throw error;
  }
}

/**
 * 🔍 纯JavaScript解析图片头部获取尺寸（无外部依赖）
 * @param {Buffer} buffer - 图片数据Buffer
 * @returns {Object|null} 包含width、height、format的对象，或null
 */
function getImageDimensionsFromBuffer(buffer) {
  try {
    // PNG格式检测 - PNG文件头：89 50 4E 47 0D 0A 1A 0A
    if (
      buffer.length >= 24 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    ) {
      // PNG的宽高在文件头的第16-23字节（IHDR chunk）
      const width = buffer.readUInt32BE(16);
      const height = buffer.readUInt32BE(20);

      console.log("🔍 PNG头部解析结果:", { width, height });
      return { width, height, format: "PNG" };
    }

    // JPEG格式检测 - JPEG文件头：FF D8
    if (buffer.length >= 4 && buffer[0] === 0xff && buffer[1] === 0xd8) {
      // 遍历JPEG的段标记查找SOF段
      let pos = 2;
      while (pos < buffer.length - 4) {
        if (buffer[pos] === 0xff) {
          const marker = buffer[pos + 1];

          // SOF段标记（Start of Frame）- C0, C1, C2等
          if (
            (marker >= 0xc0 && marker <= 0xc3) ||
            (marker >= 0xc5 && marker <= 0xc7) ||
            (marker >= 0xc9 && marker <= 0xcb) ||
            (marker >= 0xcd && marker <= 0xcf)
          ) {
            // SOF段结构：FF Cxx [长度2字节] [精度1字节] [高度2字节] [宽度2字节] ...
            const height = buffer.readUInt16BE(pos + 5);
            const width = buffer.readUInt16BE(pos + 7);

            console.log("🔍 JPEG头部解析结果:", { width, height });
            return { width, height, format: "JPEG" };
          }

          // 跳过当前段
          const segmentLength = buffer.readUInt16BE(pos + 2);
          pos += 2 + segmentLength;
        } else {
          pos++;
        }
      }
    }

    // WebP格式检测 - WebP文件头：52 49 46 46 ... 57 45 42 50
    if (
      buffer.length >= 30 &&
      buffer[0] === 0x52 &&
      buffer[1] === 0x49 &&
      buffer[2] === 0x46 &&
      buffer[3] === 0x46 &&
      buffer[8] === 0x57 &&
      buffer[9] === 0x45 &&
      buffer[10] === 0x42 &&
      buffer[11] === 0x50
    ) {
      // VP8格式的尺寸在不同位置，简化处理
      // 这里提供基础的WebP检测，但解析比较复杂
      console.log("🔍 检测到WebP格式，但解析较复杂，建议使用其他方法");
      return null;
    }

    console.log("⚠️ 无法识别的图片格式或数据不足");
    return null;
  } catch (error) {
    console.error("❌ 解析图片头部时出错:", error);
    return null;
  }
}

/**
 * 🔧 尝试将SVG转换为PNG（优先使用Sharp）- 修复版本，添加PNG验证
 * @param {string} svgContent - SVG内容
 * @returns {Object} {success: boolean, base64: string, error?: string}
 */
export async function convertSVGToPNGIfPossible(svgContent) {
  try {
    console.log("🔧 尝试将SVG转换为PNG...");
    const sharp = await import("sharp");
    const svgBuffer = Buffer.from(svgContent);

    const pngBuffer = await sharp
      .default(svgBuffer)
      .png({
        compressionLevel: 6,
        progressive: false,
        force: true,
      })
      .toBuffer();

    // 🔍 验证转换结果确实是PNG
    if (
      pngBuffer[0] === 0x89 &&
      pngBuffer[1] === 0x50 &&
      pngBuffer[2] === 0x4e &&
      pngBuffer[3] === 0x47
    ) {
      console.log("✅ Sharp成功将SVG转换为PNG（已验证PNG头部）");
      return {
        success: true,
        base64: pngBuffer.toString("base64"),
      };
    } else {
      console.warn("⚠️ Sharp返回的不是有效的PNG格式");
      throw new Error("转换结果不是有效PNG");
    }
  } catch (sharpError) {
    console.log("⚠️ Sharp转换失败，返回原始SVG:", sharpError.message);
    return {
      success: false,
      base64: Buffer.from(svgContent).toString("base64"),
      error: sharpError.message,
    };
  }
}
