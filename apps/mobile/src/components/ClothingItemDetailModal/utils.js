export const formatDate = (dateString) => {
  try {
    return new Date(dateString).toLocaleDateString("zh-CN");
  } catch {
    return "未知";
  }
};

export const getSeasonText = (season) => {
  switch (season) {
    case "spring":
      return "春季";
    case "summer":
      return "夏季";
    case "autumn":
      return "秋季";
    case "winter":
      return "冬季";
    // 兼容旧数据
    case "spring_summer":
      return "春夏季";
    case "autumn_winter":
      return "秋冬季";
    case "all_season":
      return "通用";
    default:
      return "四季";
  }
};

export const getDisplayImageUrl = (item) => {
  // 1. 首先检查 processed_image_url
  if (item.processed_image_url) {
    console.log(
      `🎯 [Detail] Using processed image for item ${item.id}:`,
      item.processed_image_url,
    );
    return item.processed_image_url;
  }

  // 2. 检查 background_removal.processed_image_url
  if (item.background_removal?.processed_image_url) {
    console.log(
      `🎯 [Detail] Using background_removal.processed_image_url for item ${item.id}:`,
      item.background_removal.processed_image_url,
    );
    return item.background_removal.processed_image_url;
  }

  // 3. 最后使用原图
  if (item.image_url) {
    console.log(
      `📷 [Detail] Using original image for item ${item.id}:`,
      item.image_url,
    );
    return item.image_url;
  }

  return null;
};

export const hasProcessedImage = (item) => {
  return !!(
    item.processed_image_url || item.background_removal?.processed_image_url
  );
};

export const categoryMap = {
  work: "工作",
  daily: "日常",
  party: "聚会",
  formal: "正式",
  outdoor: "户外",
};

export const seasonMap = {
  spring: "春季",
  summer: "夏季",
  autumn: "秋季",
  winter: "冬季",
  // 兼容旧数据
  spring_summer: "春夏季",
  autumn_winter: "秋冬季",
  all_season: "通用",
};
