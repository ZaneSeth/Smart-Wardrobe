export const getColorFromHex = (hexColor) => {
  if (!hexColor) return "#F59E0B";
  if (hexColor.startsWith("#")) return hexColor;

  // 🔥 扩展中文颜色映射表
  const colorMap = {
    // 基础颜色
    红色: "#EF4444",
    蓝色: "#3B82F6",
    黑色: "#1F2937",
    白色: "#F3F4F6",
    绿色: "#10B981",
    紫色: "#8B5CF6",
    黄色: "#FBBF24",
    灰色: "#9CA3AF",
    粉色: "#EC4899",
    橙色: "#F97316",
    棕色: "#92400E",
    米色: "#D2B48C",

    // 扩展颜色
    咖啡色: "#6F4E37",
    深蓝色: "#1E40AF",
    浅蓝色: "#93C5FD",
    深灰色: "#4B5563",
    浅灰色: "#D1D5DB",
    深红色: "#991B1B",
    浅红色: "#FCA5A5",
    深绿色: "#065F46",
    浅绿色: "#A7F3D0",
    紫红色: "#BE185D",
    淡紫色: "#C4B5FD",
    橘色: "#FB923C",
    橘红色: "#EA580C",
    土黄色: "#CA8A04",
    卡其色: "#BDB76B",
    军绿色: "#4B5320",
    海军蓝: "#000080",
    天蓝色: "#87CEEB",
    玫瑰红: "#E11D48",
    酒红色: "#7F1D1D",
    藏青色: "#1E3A8A",
    浅黄色: "#FEF3C7",
    深黄色: "#CA8A04",
    浅粉色: "#FBCFE8",
    深粉色: "#DB2777",
    银色: "#C0C0C0",
    金色: "#FFD700",
  };

  return colorMap[hexColor] || "#F59E0B";
};

export const getCategoryColor = (categoryId, index) => {
  const colors = [
    ["#8B5CF6", "#A855F7"],
    ["#F59E0B", "#F97316"],
    ["#6B7280", "#374151"],
    ["#8B5CF6", "#6366F1"],
    ["#F59E0B", "#FBB042"],
  ];
  return colors[index % colors.length];
};
