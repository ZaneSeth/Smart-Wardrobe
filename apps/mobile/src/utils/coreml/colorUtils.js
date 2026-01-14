/**
 * 颜色计算工具函数
 */

/**
 * 计算颜色亮度
 * @param {Object} color - RGB颜色对象 {r, g, b}
 * @returns {number} 亮度值 (0-1)
 */
export function calculateBrightness(color) {
  return (0.299 * color.r + 0.587 * color.g + 0.114 * color.b) / 255;
}

/**
 * 计算颜色饱和度
 * @param {Object} color - RGB颜色对象 {r, g, b}
 * @returns {number} 饱和度值 (0-1)
 */
export function calculateSaturation(color) {
  const max = Math.max(color.r, color.g, color.b) / 255;
  const min = Math.min(color.r, color.g, color.b) / 255;
  return max === 0 ? 0 : (max - min) / max;
}

/**
 * 计算颜色温度（冷暖色调）
 * @param {Object} color - RGB颜色对象 {r, g, b}
 * @returns {string} 'warm' 或 'cool'
 */
export function calculateTemperature(color) {
  const warmness = (color.r - color.b) / 255;
  return warmness > 0 ? "warm" : "cool";
}

/**
 * 计算色彩和谐度
 * @param {Array} palette - 颜色数组
 * @returns {string} 和谐类型: 'monochromatic', 'analogous', 'complementary'
 */
export function calculateColorHarmony(palette) {
  if (!palette || palette.length < 2) return "monochromatic";

  const variations = palette.map(
    (color) =>
      Math.abs(color.r - palette[0].r) +
      Math.abs(color.g - palette[0].g) +
      Math.abs(color.b - palette[0].b),
  );

  const avgVariation = variations.reduce((a, b) => a + b) / variations.length;

  if (avgVariation < 30) return "monochromatic";
  if (avgVariation < 100) return "analogous";
  return "complementary";
}

/**
 * 分析图像颜色
 * @param {string} imageUri - 图片URI
 * @returns {Promise<Object>} 颜色分析结果
 */
export async function analyzeImageColors(imageUri) {
  console.log("🎨 Analyzing image colors...");

  try {
    // 模拟颜色分析结果
    // 在实际实现中，这里会使用图像处理算法分析颜色
    const dominantColors = [
      { r: 51, g: 51, b: 51, hex: "#333333", name: "深灰色" },
      { r: 128, g: 128, b: 128, hex: "#808080", name: "灰色" },
      { r: 200, g: 200, b: 200, hex: "#C8C8C8", name: "浅灰色" },
      { r: 255, g: 255, b: 255, hex: "#FFFFFF", name: "白色" },
      { r: 25, g: 25, b: 25, hex: "#191919", name: "黑色" },
    ];

    const dominantColor = dominantColors[0];
    const brightness = calculateBrightness(dominantColor);
    const saturation = calculateSaturation(dominantColor);
    const temperature = calculateTemperature(dominantColor);

    return {
      success: true,
      dominantColor: dominantColor,
      palette: dominantColors.slice(0, 3),
      colorNames: dominantColors.slice(0, 3).map((c) => c.name),
      brightness: brightness,
      saturation: saturation,
      temperature: temperature,
      confidence: 0.8,
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * 简单的颜色检测后备方案
 * @param {string} imageUri - 图片URI
 * @returns {Promise<Object>} 颜色检测结果
 */
export async function fallbackColorDetection(imageUri) {
  return {
    dominant_color: { r: 128, g: 128, b: 128, hex: "#808080" },
    color_palette: [],
    color_names: ["灰色"],
    confidence: 0.5,
  };
}
