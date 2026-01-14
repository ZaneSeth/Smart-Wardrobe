/**
 * 为抠图透明背景提供美观的渐变背景工具
 */

// 🎨 预定义的美观渐变背景色彩方案
export const GRADIENT_BACKGROUNDS = {
  // 主要背景 - 基于衣物深浅度
  lightBackground: {
    colors: ["#FEFEFE", "#F8F9FA"],
    name: "淡白色",
    description: "适合深色衣物，提供清晰对比",
  },
  darkBackground: {
    colors: ["#F1F3F4", "#E8EAED"],
    name: "淡灰色",
    description: "适合浅色衣物，避免背景混淆",
  },

  // 中性色系 - 适合大部分衣物
  neutral: {
    colors: ["#F3F4F6", "#E5E7EB"],
    name: "优雅灰",
    description: "经典中性，适合任何衣物",
  },
  warmGray: {
    colors: ["#F7F5F3", "#E7E5E4"],
    name: "温暖灰",
    description: "温暖中性，展现质感",
  },

  // 温暖色系
  sunset: {
    colors: ["#FEF3C7", "#FED7AA"],
    name: "日落橙",
    description: "温暖活力，适合橙红色系衣物",
  },
  peach: {
    colors: ["#FECACA", "#FEE2E2"],
    name: "蜜桃粉",
    description: "柔和温暖，适合粉色系衣物",
  },

  // 清新色系
  sky: {
    colors: ["#DBEAFE", "#BFDBFE"],
    name: "天空蓝",
    description: "清新淡雅，适合蓝色系衣物",
  },
  mint: {
    colors: ["#D1FAE5", "#A7F3D0"],
    name: "薄荷绿",
    description: "自然清新，适合绿色系衣物",
  },

  // 优雅色系
  lavender: {
    colors: ["#E9D5FF", "#DDD6FE"],
    name: "淡紫色",
    description: "优雅神秘，适合紫色系衣物",
  },
  rose: {
    colors: ["#FCE7F3", "#FBCFE8"],
    name: "玫瑰粉",
    description: "浪漫优雅，适合粉红色系衣物",
  },

  // 经典色系
  cream: {
    colors: ["#FFFBEB", "#FEF3C7"],
    name: "奶油色",
    description: "温馨经典，适合黄色系衣物",
  },
  stone: {
    colors: ["#F5F5F4", "#E7E5E4"],
    name: "石头色",
    description: "低调奢华，适合深色衣物",
  },
};

// 🔍 检测衣物颜色是否为深色
function isDarkColor(colorString) {
  if (!colorString) return false;

  const color = colorString.toLowerCase().trim();

  // 明确的深色关键词
  const darkKeywords = [
    "黑",
    "black",
    "深",
    "dark",
    "墨",
    "炭",
    "charcoal",
    "棕",
    "brown",
    "咖啡",
    "coffee",
    "巧克力",
    "chocolate",
    "深蓝",
    "navy",
    "藏青",
    "midnight",
    "深绿",
    "forest",
    "墨绿",
    "emerald",
    "深紫",
    "purple",
    "紫罗兰",
    "violet",
    "深红",
    "maroon",
    "酒红",
    "burgundy",
    "wine",
    "灰",
    "grey",
    "gray",
    "银",
    "silver",
  ];

  // 明确的浅色关键词
  const lightKeywords = [
    "白",
    "white",
    "浅",
    "light",
    "淡",
    "pale",
    "粉",
    "pink",
    "嫩",
    "baby",
    "奶",
    "cream",
    "米",
    "beige",
    "杏",
    "apricot",
    "香草",
    "vanilla",
    "天蓝",
    "sky",
    "浅蓝",
    "light blue",
    "浅绿",
    "mint",
    "薄荷",
    "light green",
    "柠檬",
    "lemon",
    "鹅黄",
    "pale yellow",
  ];

  // 检查是否包含深色关键词
  const hasDarkKeyword = darkKeywords.some((keyword) =>
    color.includes(keyword),
  );
  if (hasDarkKeyword) return true;

  // 检查是否包含浅色关键词
  const hasLightKeyword = lightKeywords.some((keyword) =>
    color.includes(keyword),
  );
  if (hasLightKeyword) return false;

  // 默认情况：无明确关键词时，根据常见颜色判断
  // 这些通常是中等深度，按常见的视觉感知分类
  if (color.includes("红") || color.includes("red")) return true; // 红色通常较深
  if (color.includes("蓝") || color.includes("blue")) return true; // 蓝色通常较深
  if (color.includes("绿") || color.includes("green")) return true; // 绿色通常较深
  if (color.includes("紫") || color.includes("purple")) return true; // 紫色通常较深
  if (color.includes("橙") || color.includes("orange")) return false; // 橙色通常较亮
  if (color.includes("黄") || color.includes("yellow")) return false; // 黄色通常较亮

  // 完全无法判断时，默认为中等深度（使用淡灰色背景）
  return false;
}

// 🎯 根据衣物特征智能选择背景（简化版）
export function getSmartBackground(item) {
  const color = (item.color || "").toLowerCase();

  console.log(`🎨 [BackgroundUtils] Smart background for "${item.name}":`, {
    originalColor: item.color,
    normalizedColor: color,
    isDark: isDarkColor(color),
  });

  // 🎯 新的简化逻辑：只基于颜色深浅
  if (isDarkColor(color)) {
    console.log(`🌑 [BackgroundUtils] 深色衣物 "${item.name}" → 淡白色背景`);
    return GRADIENT_BACKGROUNDS.lightBackground;
  } else {
    console.log(`🌕 [BackgroundUtils] 浅色衣物 "${item.name}" → 淡灰色背景`);
    return GRADIENT_BACKGROUNDS.darkBackground;
  }
}

// 🌈 生成线性渐变样式
export function createGradientStyle(background, angle = 135) {
  return {
    background: `linear-gradient(${angle}deg, ${background.colors[0]}, ${background.colors[1]})`,
    // React Native 需要使用这种方式
    backgroundColor: background.colors[0], // 兜底颜色
  };
}

// 📱 React Native 渐变背景组件样式
export function getGradientBackgroundStyle(item, customBackground = null) {
  const background = customBackground || getSmartBackground(item);

  return {
    flex: 1,
    // 使用第一个颜色作为基础背景色，之后可以叠加渐变
    backgroundColor: background.colors[0],
    // 为了在React Native中实现渐变，我们可以使用多层View叠加
    position: "relative",
  };
}

// 🎨 获取渐变叠加层样式（用于模拟渐变效果）
export function getGradientOverlayStyle(item, customBackground = null) {
  const background = customBackground || getSmartBackground(item);

  return {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: background.colors[1],
    opacity: 0.3, // 通过透明度创建渐变效果
  };
}

// 🔍 检测是否应该使用渐变背景
export function shouldUseGradientBackground(item) {
  if (!item) {
    console.log(`⚠️ [BackgroundUtils] No item provided for gradient check`);
    return false;
  }

  // 检查多种可能的抠图标识
  const hasProcessedImage = !!(
    item.processed_image_url ||
    item.background_removal?.processed_image_url ||
    item.background_removal_applied
  );

  // 📊 详细的调试信息
  console.log(`🔍 [BackgroundUtils] Gradient check for item ${item.id}:`, {
    itemName: item.name,
    processedImageUrl: item.processed_image_url,
    backgroundRemovalUrl: item.background_removal?.processed_image_url,
    backgroundRemovalApplied: item.background_removal_applied,
    hasProcessedImage,
    shouldUseGradient: hasProcessedImage,
  });

  return hasProcessedImage;
}

// 📊 获取所有可用背景选项（用于用户自定义选择）
export function getAllBackgrounds() {
  return Object.entries(GRADIENT_BACKGROUNDS).map(([key, value]) => ({
    key,
    ...value,
  }));
}

// 🎯 为特定场景获取推荐背景
export function getRecommendedBackgrounds(item, count = 3) {
  const smart = getSmartBackground(item);
  const all = getAllBackgrounds();

  // 确保智能推荐的在第一个
  const recommended = [smart];

  // 添加其他推荐背景
  const others = all.filter((bg) => bg.key !== smart.name).slice(0, count - 1);

  return [...recommended, ...others];
}

// 🌟 特殊场景的背景
export const SPECIAL_BACKGROUNDS = {
  // 夜间模式
  dark: {
    colors: ["#374151", "#1F2937"],
    name: "夜间模式",
    description: "深色背景，护眼舒适",
  },

  // 展示模式
  showcase: {
    colors: ["#FFFFFF", "#F8FAFC"],
    name: "展示模式",
    description: "纯净白色，突出衣物",
  },

  // 对比模式
  contrast: {
    colors: ["#000000", "#1F2937"],
    name: "高对比",
    description: "深色背景，强烈对比",
  },
};
