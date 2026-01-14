/**
 * 🔧 试衣模块修复 - Wardrobe Selection 数据传递修复
 *
 * 问题：wardrobe-selection.jsx 只传递了衣物ID数组，但试衣按钮需要完整的衣物对象
 * 解决：过滤并传递完整的衣物对象数组
 *
 * 修复位置：/apps/mobile/src/app/wardrobe-selection.jsx
 * 函数名：handleConfirmSelection (大约第190行)
 */

// ❌ 修复前的代码：
/*
const handleConfirmSelection = () => {
  // 跳转到虚拟试衣页面并传递选择的衣物
  if (global.onClothingSelected) {
    global.onClothingSelected(selectedClothing);  // ❌ 只传递 ID 数组: [1, 2, 3]
  }

  // 跳转到虚拟试衣页面
  router.push("/(tabs)/try-on");
};
*/

// ✅ 修复后的代码：
export const fixedHandleConfirmSelection = (
  selectedClothing,
  clothingItems,
  router,
  Alert,
) => {
  // 🔥 修复：获取完整的衣物对象，而不是只传递ID
  const selectedClothingObjects = clothingItems.filter((item) =>
    selectedClothing.includes(item.id),
  );

  console.log("✅ 确认选择的衣物:", selectedClothingObjects);
  console.log("📊 选择数量:", selectedClothingObjects.length);
  console.log("🎯 第一件衣物示例:", selectedClothingObjects[0]);

  // 验证数据完整性
  if (selectedClothingObjects.length === 0) {
    Alert.alert("提示", "未找到选中的衣物数据，请重新选择");
    return;
  }

  // 验证数据字段完整性
  const hasRequiredFields = selectedClothingObjects.every(
    (item) =>
      item.id && item.name && (item.image_url || item.processed_image_url),
  );

  if (!hasRequiredFields) {
    console.error("⚠️ 衣物数据不完整:", selectedClothingObjects);
    Alert.alert("警告", "部分衣物数据不完整，可能影响试衣效果");
  }

  // 跳转到虚拟试衣页面并传递选择的衣物完整对象
  if (global.onClothingSelected) {
    global.onClothingSelected(selectedClothingObjects); // ✅ 传递完整对象数组
  } else {
    console.error("❌ global.onClothingSelected 未定义");
    Alert.alert("错误", "试衣功能初始化失败，请重新打开应用");
    return;
  }

  // 跳转到虚拟试衣页面
  router.push("/(tabs)/try-on");
};

/**
 * 修复说明：
 *
 * 1. 数据转换：从 ID 数组 [1, 2, 3] 转换为对象数组
 *    [{id: 1, name: "白色T恤", image_url: "...", ...}, ...]
 *
 * 2. 数据验证：确保数据不为空且字段完整
 *
 * 3. 调试日志：添加详细的日志输出便于排查问题
 *
 * 4. 错误处理：添加友好的错误提示
 *
 * 使用方法：
 * 在 wardrobe-selection.jsx 中导入并使用：
 *
 * import { fixedHandleConfirmSelection } from "@/utils/tryOn/fixWardrobeSelection";
 *
 * const handleConfirmSelection = () => {
 *   fixedHandleConfirmSelection(selectedClothing, clothingItems, router, Alert);
 * };
 */
