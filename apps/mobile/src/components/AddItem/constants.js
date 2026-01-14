export const seasons = [
  { label: "春季", value: "spring" },
  { label: "夏季", value: "summer" },
  { label: "秋季", value: "autumn" },
  { label: "冬季", value: "winter" },
];

// 尺码系统选择
export const sizeTypes = {
  US: "美标",
  EU: "欧标",
};

// 🔥 服装类尺码（上装、下装、外套、套装）
// 美标服装尺码 - 扩展到XXXL
export const clothingSizesUS = [
  "XXS",
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "XXXL",
  "One Size",
];

// 欧标服装尺码
export const clothingSizesEU = [
  "32",
  "34",
  "36",
  "38",
  "40",
  "42",
  "44",
  "46",
  "48",
  "50",
  "52",
  "54",
  "56",
];

// 🔥 鞋类尺码
// 美标鞋码（男女通用范围）
export const shoeSizesUS = [
  "4",
  "4.5",
  "5",
  "5.5",
  "6",
  "6.5",
  "7",
  "7.5",
  "8",
  "8.5",
  "9",
  "9.5",
  "10",
  "10.5",
  "11",
  "11.5",
  "12",
  "12.5",
  "13",
  "13.5",
  "14",
];

// 欧标鞋码
export const shoeSizesEU = [
  "35",
  "35.5",
  "36",
  "36.5",
  "37",
  "37.5",
  "38",
  "38.5",
  "39",
  "39.5",
  "40",
  "40.5",
  "41",
  "41.5",
  "42",
  "42.5",
  "43",
  "43.5",
  "44",
  "44.5",
  "45",
  "45.5",
  "46",
  "46.5",
  "47",
  "47.5",
  "48",
];

// 🔥 包包/配饰类尺码（统一，不区分美标欧标）
export const accessorySizes = [
  "均码 (One Size)",
  "小号 (Small)",
  "中号 (Medium)",
  "大号 (Large)",
  "加大号 (X-Large)",
];

// 🔥 根据类别获取对应的尺码选项
export const getSizesByCategory = (categoryId, sizeStandard = "US") => {
  // 服装类别：上装(1)、下装(2)、外套(6)、套装(7)
  if ([1, 2, 6, 7].includes(categoryId)) {
    return sizeStandard === "US" ? clothingSizesUS : clothingSizesEU;
  }

  // 鞋类(3)
  if (categoryId === 3) {
    return sizeStandard === "US" ? shoeSizesUS : shoeSizesEU;
  }

  // 包包(4)、配饰(5) - 不区分美标欧标
  if ([4, 5].includes(categoryId)) {
    return accessorySizes;
  }

  // 默认返回服装尺码
  return sizeStandard === "US" ? clothingSizesUS : clothingSizesEU;
};

// 🔥 获取尺码标题（根据类别）
export const getSizeTitle = (categoryId, sizeStandard = "US") => {
  if ([1, 2, 6, 7].includes(categoryId)) {
    return `尺码 (${sizeStandard === "US" ? "美标" : "欧标"})`;
  }

  if (categoryId === 3) {
    return `鞋码 (${sizeStandard === "US" ? "美码" : "欧码"})`;
  }

  if ([4, 5].includes(categoryId)) {
    return "尺寸";
  }

  return `尺码 (${sizeStandard === "US" ? "美标" : "欧标"})`;
};

// 🔥 向后兼容：保留原有导出
export const sizesUS = clothingSizesUS;
export const sizesEU = clothingSizesEU;

// 默认使用美版
export const defaultSizeType = "US";

// 欧美国家居家存放位置
export const storageLocations = [
  "Walk-in Closet", // 步入式衣帽间
  "Master Bedroom Closet", // 主卧衣橱
  "Guest Bedroom Closet", // 客房衣橱
  "Hallway Closet", // 走廊衣橱
  "Laundry Room", // 洗衣房
  "Entryway", // 玄关
  "Wardrobe", // 独立衣柜
  "Dresser", // 梳妆台
  "Storage Room", // 储藏室
  "Other", // 其他
];

// 更精准的颜色描述
export const colors = [
  { name: "纯黑", value: "#000000", hex: "#000000" },
  { name: "纯白", value: "#FFFFFF", hex: "#FFFFFF" },
  { name: "象牙白", value: "#FFFFF0", hex: "#FFFFF0" },
  { name: "米白", value: "#F5F5DC", hex: "#F5F5DC" },
  { name: "灰色", value: "#808080", hex: "#808080" },
  { name: "深灰", value: "#4B5563", hex: "#4B5563" },
  { name: "浅灰", value: "#D1D5DB", hex: "#D1D5DB" },
  { name: "米色", value: "#D2B48C", hex: "#D2B48C" },
  { name: "驼色", value: "#C19A6B", hex: "#C19A6B" },
  { name: "卡其色", value: "#C3B091", hex: "#C3B091" },
  { name: "大红", value: "#DC143C", hex: "#DC143C" },
  { name: "橘红", value: "#FF4500", hex: "#FF4500" },
  { name: "砖红", value: "#B22222", hex: "#B22222" },
  { name: "酒红", value: "#8B0000", hex: "#8B0000" },
  { name: "粉红", value: "#FFB6C1", hex: "#FFB6C1" },
  { name: "玫红", value: "#E75480", hex: "#E75480" },
  { name: "橙色", value: "#FF8C00", hex: "#FF8C00" },
  { name: "姜黄", value: "#E4A853", hex: "#E4A853" },
  { name: "柠檬黄", value: "#FFF44F", hex: "#FFF44F" },
  { name: "金黄", value: "#FFD700", hex: "#FFD700" },
  { name: "草绿", value: "#7CB342", hex: "#7CB342" },
  { name: "墨绿", value: "#2E5339", hex: "#2E5339" },
  { name: "橄榄绿", value: "#808000", hex: "#808000" },
  { name: "薄荷绿", value: "#98FF98", hex: "#98FF98" },
  { name: "天蓝", value: "#87CEEB", hex: "#87CEEB" },
  { name: "深蓝", value: "#00008B", hex: "#00008B" },
  { name: "宝蓝", value: "#4169E1", hex: "#4169E1" },
  { name: "藏青", value: "#191970", hex: "#191970" },
  { name: "紫色", value: "#8B5CF6", hex: "#8B5CF6" },
  { name: "淡紫", value: "#DDA0DD", hex: "#DDA0DD" },
  { name: "深紫", value: "#4B0082", hex: "#4B0082" },
  { name: "棕色", value: "#8B4513", hex: "#8B4513" },
  { name: "咖啡色", value: "#654321", hex: "#654321" },
  { name: "巧克力色", value: "#3B2F2F", hex: "#3B2F2F" },
];
