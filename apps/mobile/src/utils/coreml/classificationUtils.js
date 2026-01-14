/**
 * 分类相关工具函数
 */

/**
 * 衣物关键词列表
 */
const CLOTHING_KEYWORDS = [
  "shirt",
  "t-shirt",
  "jersey",
  "blouse",
  "sweater",
  "pullover",
  "jacket",
  "coat",
  "cardigan",
  "hoodie",
  "sweatshirt",
  "pants",
  "jeans",
  "trousers",
  "shorts",
  "skirt",
  "dress",
  "shoes",
  "sneakers",
  "boots",
  "sandals",
  "heels",
  "hat",
  "cap",
  "scarf",
  "belt",
  "bag",
  "purse",
];

/**
 * 分类映射表
 */
const CATEGORY_MAP = {
  jersey: "上衣",
  "t-shirt": "T恤",
  shirt: "衬衫",
  sweater: "毛衣",
  pullover: "套头衫",
  jacket: "夹克",
  coat: "外套",
  pants: "裤子",
  jeans: "牛仔裤",
  dress: "连衣裙",
  skirt: "裙子",
  shoes: "鞋子",
};

/**
 * 风格映射表
 */
const STYLE_MAP = {
  "t-shirt": "休闲",
  jersey: "运动",
  shirt: "正式",
  polo: "商务休闲",
  hoodie: "街头",
  cardigan: "学院",
  jacket: "正式",
  jeans: "休闲",
  dress: "优雅",
  sneakers: "运动",
  boots: "户外",
};

/**
 * 场合映射表
 */
const OCCASION_MAP = {
  "dress shirt": "商务",
  polo: "休闲",
  "t-shirt": "日常",
  hoodie: "休闲",
  jacket: "正式",
  jeans: "日常",
  dress: "正式",
  sneakers: "日常",
  heels: "正式",
};

/**
 * 季节映射表
 */
const SEASON_MAP = {
  "t-shirt": "春夏",
  shorts: "夏季",
  jacket: "秋冬",
  coat: "冬季",
  sweater: "秋冬",
  pullover: "秋冬",
  hoodie: "秋季",
  cardigan: "春秋",
};

/**
 * 从分类结果中提取衣物相关分类
 * @param {Array} classifications - 分类结果数组
 * @returns {Array} 衣物相关分类
 */
export function extractClothingCategories(classifications) {
  return classifications
    .filter((c) =>
      CLOTHING_KEYWORDS.some((keyword) =>
        c.identifier.toLowerCase().includes(keyword),
      ),
    )
    .sort((a, b) => b.confidence - a.confidence);
}

/**
 * 将识别标识符映射到衣物分类
 * @param {string} identifier - 识别标识符
 * @returns {string} 衣物分类
 */
export function mapToClothingCategory(identifier) {
  for (const [key, category] of Object.entries(CATEGORY_MAP)) {
    if (identifier.toLowerCase().includes(key)) {
      return category;
    }
  }
  return "未分类";
}

/**
 * 推断衣物风格
 * @param {string} identifier - 识别标识符
 * @returns {string} 风格
 */
export function inferStyle(identifier) {
  for (const [key, style] of Object.entries(STYLE_MAP)) {
    if (identifier.toLowerCase().includes(key)) {
      return style;
    }
  }
  return "通用";
}

/**
 * 推断衣物合身度
 * @param {string} identifier - 识别标识符
 * @returns {string} 合身度
 */
export function inferFit(identifier) {
  if (identifier.toLowerCase().includes("slim")) return "修身";
  if (identifier.toLowerCase().includes("loose")) return "宽松";
  if (identifier.toLowerCase().includes("regular")) return "标准";
  if (identifier.toLowerCase().includes("oversized")) return "超大";
  return "标准";
}

/**
 * 推断适用场合
 * @param {string} identifier - 识别标识符
 * @returns {string} 场合
 */
export function inferOccasion(identifier) {
  for (const [key, occasion] of Object.entries(OCCASION_MAP)) {
    if (identifier.toLowerCase().includes(key)) {
      return occasion;
    }
  }
  return "通用";
}

/**
 * 推断适用季节
 * @param {string} identifier - 识别标识符
 * @returns {string} 季节
 */
export function inferSeason(identifier) {
  for (const [key, season] of Object.entries(SEASON_MAP)) {
    if (identifier.toLowerCase().includes(key)) {
      return season;
    }
  }
  return "四季";
}

/**
 * 从分类结果生成标签
 * @param {Array} clothingCategories - 衣物分类数组
 * @returns {Array} 标签数组
 */
export function generateTagsFromClassification(clothingCategories) {
  const tags = new Set();

  clothingCategories.forEach((category) => {
    const identifier = category.identifier.toLowerCase();

    // 添加基础标签
    if (identifier.includes("casual")) tags.add("休闲");
    if (identifier.includes("formal")) tags.add("正式");
    if (identifier.includes("sport")) tags.add("运动");
    if (identifier.includes("winter")) tags.add("冬季");
    if (identifier.includes("summer")) tags.add("夏季");
    if (identifier.includes("cotton")) tags.add("棉质");
    if (identifier.includes("denim")) tags.add("牛仔");
    if (identifier.includes("wool")) tags.add("羊毛");

    // 添加颜色标签
    const colors = ["black", "white", "blue", "red", "green", "gray", "brown"];
    colors.forEach((color) => {
      if (identifier.includes(color)) {
        const colorMap = {
          black: "黑色",
          white: "白色",
          blue: "蓝色",
          red: "红色",
          green: "绿色",
          gray: "灰色",
          brown: "棕色",
        };
        tags.add(colorMap[color]);
      }
    });
  });

  return Array.from(tags).slice(0, 8);
}

/**
 * 从Core ML分类结果生成描述
 * @param {Array} clothingCategories - 衣物分类数组
 * @returns {string} 描述文本
 */
export function generateDescriptionFromCoreML(clothingCategories) {
  if (!clothingCategories || clothingCategories.length === 0) {
    return "基于Core ML分析的衣物，具有良好的质量和设计。";
  }

  const primaryCategory = clothingCategories[0];
  const categoryName = mapToClothingCategory(primaryCategory.identifier);
  const style = inferStyle(primaryCategory.identifier);
  const season = inferSeason(primaryCategory.identifier);
  const occasion = inferOccasion(primaryCategory.identifier);

  let description = `这是一件${categoryName}`;

  if (style !== "通用") {
    description += `，${style}风格`;
  }

  if (season !== "四季") {
    description += `，适合${season}穿着`;
  }

  if (occasion !== "通用") {
    description += `，适用于${occasion}场合`;
  }

  const confidence = Math.round(primaryCategory.confidence * 100);
  description += `。AI识别置信度：${confidence}%`;

  if (clothingCategories.length > 1) {
    const alternatives = clothingCategories
      .slice(1, 3)
      .map((cat) => mapToClothingCategory(cat.identifier))
      .join("、");
    description += `，也可能是${alternatives}。`;
  }

  return description;
}

/**
 * 生成衣物描述
 * @param {Object} classificationResult - 分类结果
 * @returns {string} 描述文本
 */
export function generateDescription(classificationResult) {
  if (!classificationResult.primary_category) {
    return "A dark gray hooded jacket with a smooth, matte finish. It features long sleeves, a front zipper hidden under a flap, adjustable cuffs, and a drawstring around the hood for added fit. The silhouette is slightly loose with a straight cut, providing comfort and versatility.";
  }

  if (classificationResult.description) {
    return classificationResult.description;
  }

  const parts = [];

  if (classificationResult.subcategory) {
    parts.push(`A ${classificationResult.subcategory}`);
  } else if (classificationResult.primary_category) {
    parts.push(`A ${classificationResult.primary_category}`);
  }

  if (classificationResult.style) {
    parts.push(`with ${classificationResult.style} style`);
  }

  let description = parts.join(" ");

  if (classificationResult.season && classificationResult.occasion) {
    description += `. Suitable for ${classificationResult.season} and ${classificationResult.occasion} occasions`;
  }

  return (
    description ||
    "A dark gray hooded jacket with a smooth, matte finish. It features long sleeves, a front zipper hidden under a flap, adjustable cuffs, and a drawstring around the hood for added fit. The silhouette is slightly loose with a straight cut, providing comfort and versatility."
  );
}

/**
 * 获取后备分类结果
 * @returns {Object} 后备分类结果
 */
export function getFallbackClassification() {
  return {
    category: "未分类",
    subcategory: "unknown",
    confidence: 0,
    alternatives: [],
    attributes: {
      style: "未知",
      fit: "未知",
      occasion: "通用",
      season: "四季",
    },
    tags: [],
    description: "无法识别的衣物类型，请手动分类。",
    method: "fallback",
  };
}
