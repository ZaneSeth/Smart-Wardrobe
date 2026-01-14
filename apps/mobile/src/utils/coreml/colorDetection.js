import {
  analyzeImageColors,
  calculateColorHarmony,
  fallbackColorDetection,
} from "./colorUtils";

/**
 * 颜色检测模块
 */

/**
 * Core Graphics颜色检测 - 使用图像处理算法提取主要颜色
 * @param {string} imageUri - 图片URI
 * @returns {Promise<Object>} 颜色检测结果
 */
export async function coreGraphicsColorDetection(imageUri) {
  console.log("🎨 Core Graphics detecting colors...");

  try {
    const colorAnalysisResult = await analyzeImageColors(imageUri);

    if (colorAnalysisResult.success) {
      return {
        dominant_color: colorAnalysisResult.dominantColor,
        color_palette: colorAnalysisResult.palette,
        color_names: colorAnalysisResult.colorNames,
        color_harmony: calculateColorHarmony(colorAnalysisResult.palette),
        brightness: colorAnalysisResult.brightness,
        saturation: colorAnalysisResult.saturation,
        temperature: colorAnalysisResult.temperature,
        confidence: colorAnalysisResult.confidence,
        method: "core_graphics_analysis",
      };
    } else {
      throw new Error("Color analysis failed");
    }
  } catch (error) {
    console.warn("⚠️ Core Graphics color detection failed:", error);
    return await fallbackColorDetection(imageUri);
  }
}

/**
 * 颜色识别 - 提取主要颜色和色彩特征（API版本）
 * @param {string} imageUri - 图片URI
 * @returns {Promise<Object>} 颜色检测结果
 */
export async function detectColors(imageUri) {
  console.log("🎨 Detecting clothing colors...");

  try {
    const response = await fetch("/api/coreml/colors", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image_uri: imageUri,
        algorithm: "kmeans_dominant",
        max_colors: 5,
        exclude_background: true,
      }),
    });

    if (response.ok) {
      const result = await response.json();
      return {
        dominant_color: result.dominant_color,
        color_palette: result.color_palette,
        color_names: result.color_names,
        color_harmony: result.color_harmony,
        brightness: result.brightness,
        saturation: result.saturation,
        temperature: result.temperature,
      };
    }
  } catch (error) {
    console.warn("⚠️ Color detection failed:", error);
  }

  return await fallbackColorDetection(imageUri);
}
