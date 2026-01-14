export const fetchTestItems = async () => {
  try {
    const response = await fetch("/api/clothing");
    if (!response.ok) {
      throw new Error("Failed to fetch items");
    }
    const data = await response.json();

    // 🔍 更详细的数据分析
    console.log("🧪 [GradientTest] Full API Response:", {
      totalItems: data.items?.length || 0,
      sampleItem: data.items?.[0] || null,
    });

    // 过滤出有抠图的衣物
    const processedItems = data.items.filter(
      (item) =>
        item.processed_image_url ||
        item.background_removal?.processed_image_url ||
        item.background_removal_applied,
    );

    // 📊 详细分析每个衣物的图片状态
    const itemAnalysis = processedItems.slice(0, 10).map((item) => {
      const analysis = {
        id: item.id,
        name: item.name,
        hasProcessedImage: !!item.processed_image_url,
        hasBackgroundRemovalImage:
          !!item.background_removal?.processed_image_url,
        hasBackgroundRemovalApplied: !!item.background_removal_applied,
        processedImageUrl: item.processed_image_url,
        backgroundRemovalImageUrl: item.background_removal?.processed_image_url,
        originalImageUrl: item.image_url,
        displayImageUrl: getDisplayImageUrl(item),
      };
      console.log(`📊 [GradientTest] Item ${item.id} analysis:`, analysis);
      return { ...item, _analysis: analysis };
    });

    console.log(
      "🧪 [GradientTest] Found processed items:",
      processedItems.length,
    );

    return itemAnalysis;
  } catch (error) {
    console.error("❌ [GradientTest] Failed to fetch items:", error);
    throw error;
  }
};

export const getDisplayImageUrl = (item) => {
  // 🎯 增强的URL获取逻辑，添加容错机制
  console.log(`🔍 [GradientTest] Analyzing URLs for item ${item.id}:`, {
    processed_image_url: item.processed_image_url,
    image_url: item.image_url,
    background_removal_url: item.background_removal?.processed_image_url,
    urls_are_same: item.processed_image_url === item.image_url,
  });

  // 优先顺序：processed_image_url -> background_removal -> image_url
  if (item.processed_image_url) {
    // 检查是否为重复URL（问题数据的特征）
    if (item.processed_image_url === item.image_url) {
      console.log(
        `⚠️ [GradientTest] Item ${item.id} has duplicate URLs - data integrity issue`,
      );
      return item.processed_image_url; // 即使重复也尝试使用
    }
    console.log(
      `🎯 [GradientTest] Using processed_image_url for ${item.id}:`,
      item.processed_image_url,
    );
    return item.processed_image_url;
  }

  if (item.background_removal?.processed_image_url) {
    console.log(
      `🎯 [GradientTest] Using background_removal.processed_image_url for ${item.id}:`,
      item.background_removal.processed_image_url,
    );
    return item.background_removal.processed_image_url;
  }

  console.log(
    `📷 [GradientTest] Using original image_url for ${item.id}:`,
    item.image_url,
  );
  return item.image_url;
};

export const hasProcessedImage = (item) => {
  return !!(
    item.processed_image_url ||
    item.background_removal?.processed_image_url ||
    item.background_removal_applied
  );
};
