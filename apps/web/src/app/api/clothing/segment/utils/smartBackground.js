/**
 * 🎨 智能背景分析工具
 * 根据衣物信息智能选择最佳背景色
 */

// 🎯 智能背景色配置
const BACKGROUND_COLORS = {
  light: {
    color: "#FEFEFE", // 极淡白色
    name: "淡白色",
    description: "适用于深色衣物的淡白色背景",
  },
  dark: {
    color: "#F8F9FA", // 极淡灰色
    name: "淡灰色",
    description: "适用于浅色衣物的淡灰色背景",
  },
  neutral: {
    color: "#FCFCFC", // 中性浅色
    name: "中性浅色",
    description: "通用的中性浅色背景",
  },
};

/**
 * 🧠 智能背景分析主函数 - 统一淡灰色背景
 * @param {Object} clothingInfo - 衣物信息
 * @param {string} clothingInfo.color - 衣物颜色
 * @param {string} clothingInfo.name - 衣物名称
 * @param {string} clothingInfo.category - 衣物类别
 * @param {Array} clothingInfo.tags - 衣物标签
 * @returns {Object} 智能背景分析结果
 */
export function smartBackgroundAnalysis(clothingInfo = {}) {
  console.log("🧠 开始智能背景分析（统一淡灰色背景）:", clothingInfo);

  try {
    // 🔍 分析衣物信息
    const analysisText = [
      clothingInfo.color || "",
      clothingInfo.name || "",
      clothingInfo.category || "",
      ...(clothingInfo.tags || []),
    ]
      .join(" ")
      .toLowerCase();

    console.log("📝 分析文本:", analysisText);

    // 🎨 智能颜色分析（保留用于日志记录）
    const colorAnalysis = analyzeClothingColor(clothingInfo.color || "");
    console.log("🎨 颜色分析结果:", colorAnalysis);

    // 🎯 统一使用淡灰色背景（按用户要求）
    const selectedBackground = BACKGROUND_COLORS.dark; // #F8F9FA 淡灰色
    const reasoning = `${clothingInfo.name || "服装"}统一采用淡灰色背景，提供最佳视觉效果`;

    console.log("✅ 智能背景选择:", {
      衣物颜色: clothingInfo.color,
      统一背景: selectedBackground.name,
      背景色码: selectedBackground.color,
    });

    const analysis = {
      backgroundColor: selectedBackground.color,
      backgroundName: selectedBackground.name,
      reasoning: reasoning,
      confidence: 0.95, // 统一背景，高置信度
      analysis_details: {
        strategy: "uniform_light_gray_background",
        clothing_color: clothingInfo.color,
        clothing_detected: analysisText.trim().length > 0,
        color_analysis: colorAnalysis,
        background_selected: selectedBackground.name,
        user_requirement: "统一使用淡灰色背景",
      },
    };

    console.log("✅ 智能分析完成:", analysis);

    return analysis;
  } catch (error) {
    console.error("❌ 智能背景分析失败:", error);

    // 默认返回淡灰色背景
    return {
      backgroundColor: BACKGROUND_COLORS.dark.color, // #F8F9FA 淡灰色
      backgroundName: BACKGROUND_COLORS.dark.name,
      reasoning: "分析失败，使用默认淡灰色背景",
      confidence: 0.5,
      analysis_details: {
        error: error.message,
      },
    };
  }
}

/**
 * 🎨 获取预设背景色信息
 * @returns {Object} 背景色配置
 */
export function getBackgroundColorPresets() {
  return BACKGROUND_COLORS;
}

/**
 * 🧪 测试智能背景分析
 * @param {Array} testCases - 测试用例
 */
export function testSmartBackgroundAnalysis(testCases = []) {
  console.log("🧪 开始智能背景分析测试");

  const defaultTestCases = [
    { color: "黑色", name: "黑色T恤", expected: "light" },
    { color: "白色", name: "白色衬衫", expected: "dark" },
    { color: "深蓝色", name: "牛仔裤", expected: "light" },
    { color: "粉色", name: "粉色连衣裙", expected: "dark" },
    { color: "荧光绿", name: "运动服", expected: "neutral" },
  ];

  const casesToTest = testCases.length > 0 ? testCases : defaultTestCases;

  casesToTest.forEach((testCase, index) => {
    console.log(`\n🧪 测试 ${index + 1}:`, testCase);
    const result = smartBackgroundAnalysis(testCase);
    console.log("📊 结果:", result);
  });

  console.log("🧪 智能背景分析测试完成");
}

/**
 * 🎨 分析衣物颜色深浅
 * @param {string} colorString - 颜色字符串
 * @returns {Object} 颜色分析结果
 */
function analyzeClothingColor(colorString) {
  const normalizedColor = (colorString || "").toLowerCase();

  console.log("🎨 分析颜色:", normalizedColor);

  // 🌑 深色关键词
  const darkColors = [
    "黑",
    "深",
    "暗",
    "black",
    "dark",
    "navy",
    "brown",
    "深蓝",
    "深绿",
    "深红",
    "深紫",
    "深棕",
    "墨",
    "炭",
    "灰",
    "咖啡",
    "栗",
    "紫红",
    "深灰",
  ];

  // 🌕 浅色关键词
  const lightColors = [
    "白",
    "浅",
    "淡",
    "亮",
    "light",
    "pale",
    "bright",
    "cream",
    "beige",
    "浅蓝",
    "浅绿",
    "浅黄",
    "浅粉",
    "米色",
    "奶",
    "香槟",
    "象牙",
    "珍珠",
    "粉",
    "柠檬",
    "薄荷",
    "天空",
    "白色",
    "乳白",
    "浅灰",
  ];

  // 🔍 检查是否包含深色关键词
  const isDarkKeyword = darkColors.some((keyword) =>
    normalizedColor.includes(keyword),
  );

  // 🔍 检查是否包含浅色关键词
  const isLightKeyword = lightColors.some((keyword) =>
    normalizedColor.includes(keyword),
  );

  let isDark;
  let confidence;
  let reason;

  if (isDarkKeyword && !isLightKeyword) {
    isDark = true;
    confidence = 0.9;
    reason = "匹配深色关键词";
  } else if (isLightKeyword && !isDarkKeyword) {
    isDark = false;
    confidence = 0.9;
    reason = "匹配浅色关键词";
  } else if (isDarkKeyword && isLightKeyword) {
    // 同时匹配，使用优先级判断
    isDark = true; // 默认认为是深色
    confidence = 0.6;
    reason = "同时匹配深浅色，优先深色";
  } else {
    // 都不匹配，使用默认值
    isDark = false; // 默认浅色背景
    confidence = 0.5;
    reason = "无明确颜色信息，默认浅色";
  }

  const result = {
    isDark: isDark,
    confidence: confidence,
    reason: reason,
    matched_keywords: {
      dark: darkColors.filter((keyword) => normalizedColor.includes(keyword)),
      light: lightColors.filter((keyword) => normalizedColor.includes(keyword)),
    },
  };

  console.log("🎨 颜色分析完成:", result);

  return result;
}
