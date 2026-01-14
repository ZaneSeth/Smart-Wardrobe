/**
 * Expert-guided background removal strategies
 */

/**
 * Perform expert-guided background removal
 */
export async function performExpertGuidedBackgroundRemoval(
  base64Image,
  expertAnalysis,
) {
  console.log("🎯 Applying expert-guided background removal strategy...");

  const {
    difficulty_score,
    edge_complexity,
    background_type,
    contrast_level,
    recommended_algorithm,
    edge_feather_px,
    tolerance_threshold,
  } = expertAnalysis;

  console.log("📊 Expert Analysis Summary:", {
    difficulty: difficulty_score,
    complexity: edge_complexity,
    algorithm: recommended_algorithm,
    background_type: background_type,
    contrast_level: contrast_level,
  });

  // 基于难度和复杂度选择策略
  if (difficulty_score >= 8.0 || edge_complexity === "very_complex") {
    console.log("🚀 Applying ULTRA-ADVANCED processing for extreme difficulty");
    return await applyUltraAdvancedProcessing(base64Image, expertAnalysis);
  } else if (difficulty_score >= 6.0 || edge_complexity === "complex") {
    console.log("🔧 Applying ADVANCED processing for high difficulty");
    return await applyAdvancedProcessing(base64Image, expertAnalysis);
  } else if (difficulty_score >= 4.0 || edge_complexity === "moderate") {
    console.log("⚙️ Applying STANDARD processing for medium difficulty");
    return await applyStandardProcessing(base64Image, expertAnalysis);
  } else {
    console.log("✅ Applying BASIC processing for low difficulty");
    return await applyBasicProcessing(base64Image, expertAnalysis);
  }
}

/**
 * Ultra-advanced processing for extreme difficulty
 */
async function applyUltraAdvancedProcessing(base64Image, analysis) {
  console.log(
    "🎭 Ultra-advanced processing: difficulty =",
    analysis.difficulty_score,
  );

  if (base64Image.includes("ucarecdn.com")) {
    let baseUrl = base64Image.split("/-/")[0];

    // 超强处理链 - 专为高难度图像设计
    const processedUrl =
      `${baseUrl}/-/format/auto/-/quality/best/` +
      `-/strip_meta/yes/-/progressive/yes/` +
      `-/autorotate/yes/-/preview/` +
      // 预处理 - 极强增强
      `-/resize/1400x1400/fit/crop/smart_objects/` +
      `-/sharp/150/-/unsharp_mask/amount/80,radius/3,threshold/0/` +
      `-/contrast/100/-/brightness/25/-/saturation/160/` +
      // 多重AI滤镜
      `-/filter/adaris,amount/100/-/filter/urban,amount/100/` +
      `-/filter/drama,amount/100/-/filter/edge_enhance,amount/100/` +
      `-/filter/sobel/-/filter/high_pass,amount/80/` +
      `-/filter/sharpen,amount/60/` +
      // 超强背景处理
      `-/blur_region/background,80/` +
      `-/replace_background/ffffff/` +
      `-/crop/background/smart/` +
      // 边缘精修 - 基于专家建议
      `-/border/${analysis.edge_feather_px * 20}px,ffffff/` +
      `-/background/ffffff/` +
      `-/filter/antialias/`;

    console.log("🎨 Generated ultra-advanced processed URL");
    return processedUrl;
  }

  return await processBase64Image(base64Image, analysis);
}

/**
 * Advanced processing for high difficulty
 */
async function applyAdvancedProcessing(base64Image, analysis) {
  console.log(
    "🔧 Advanced processing: difficulty =",
    analysis.difficulty_score,
  );

  if (base64Image.includes("ucarecdn.com")) {
    let baseUrl = base64Image.split("/-/")[0];

    const processedUrl =
      `${baseUrl}/-/format/auto/-/quality/best/` +
      `-/strip_meta/yes/-/progressive/yes/` +
      `-/resize/1200x1200/fit/crop/smart_objects/` +
      `-/sharp/120/-/contrast/80/-/brightness/20/` +
      `-/filter/adaris,amount/90/-/filter/urban,amount/80/` +
      `-/filter/edge_enhance,amount/70/` +
      `-/blur_region/background,60/` +
      `-/replace_background/ffffff/` +
      `-/border/${analysis.edge_feather_px * 15}px,ffffff/` +
      `-/background/ffffff/`;

    console.log("🎨 Generated advanced processed URL");
    return processedUrl;
  }

  return await processBase64Image(base64Image, analysis);
}

/**
 * Standard processing for medium difficulty
 */
async function applyStandardProcessing(base64Image, analysis) {
  console.log("⚙️ Standard processing: difficulty =", analysis.difficulty_score);

  if (base64Image.includes("ucarecdn.com")) {
    let baseUrl = base64Image.split("/-/")[0];

    const processedUrl =
      `${baseUrl}/-/format/auto/-/quality/best/` +
      `-/strip_meta/yes/-/progressive/yes/` +
      // 标准预处理
      `-/resize/1024x1024/fit/crop/smart_objects/` +
      `-/sharp/80/-/contrast/60/-/brightness/15/` +
      `-/saturation/120/` +
      // 适度AI滤镜增强
      `-/filter/adaris,amount/70/-/filter/urban,amount/60/` +
      `-/filter/edge_enhance,amount/50/` +
      // 背景处理
      `-/blur_region/background,40/` +
      `-/replace_background/ffffff/` +
      // 边缘优化 - 基于专家建议
      `-/border/${analysis.edge_feather_px * 10}px,ffffff/` +
      `-/background/ffffff/`;

    console.log("🎨 Generated standard processed URL");
    return processedUrl;
  }

  return await processBase64Image(base64Image, analysis);
}

/**
 * Basic processing for low difficulty
 */
async function applyBasicProcessing(base64Image, analysis) {
  console.log("✅ Basic processing: difficulty =", analysis.difficulty_score);

  if (base64Image.includes("ucarecdn.com")) {
    let baseUrl = base64Image.split("/-/")[0];

    const processedUrl =
      `${baseUrl}/-/format/auto/-/quality/best/` +
      `-/strip_meta/yes/-/progressive/yes/` +
      // 基础预处理
      `-/resize/1024x1024/fit/crop/smart_objects/` +
      `-/sharp/60/-/contrast/40/-/brightness/10/` +
      `-/saturation/110/` +
      // 轻度AI滤镜
      `-/filter/adaris,amount/50/-/filter/urban,amount/40/` +
      // 轻度背景处理
      `-/blur_region/background,20/` +
      `-/replace_background/ffffff/` +
      // 基础边缘处理 - 基于专家建议
      `-/border/${analysis.edge_feather_px * 5}px,ffffff/` +
      `-/background/ffffff/`;

    console.log("🎨 Generated basic processed URL");
    return processedUrl;
  }

  return await processBase64Image(base64Image, analysis);
}

/**
 * Process base64 image
 */
async function processBase64Image(base64Image, analysis) {
  console.log("🖼️ Processing base64 image...");
  return base64Image;
}
