import { useState } from "react";

export function useItemDetail() {
  const [selectedItem, setSelectedItem] = useState(null);
  const [itemDetailVisible, setItemDetailVisible] = useState(false);

  const handleItemPress = (item, isOutfitMode) => {
    if (isOutfitMode) return;
    setSelectedItem(item);
    setItemDetailVisible(true);
  };

  const handleCloseItemDetail = () => {
    // 🔥 修复：先关闭模态框
    setItemDetailVisible(false);

    // 🔥 延迟清空 selectedItem，等待模态框关闭动画完成（通常是 300ms）
    setTimeout(() => {
      setSelectedItem(null);
    }, 300);
  };

  return {
    selectedItem,
    itemDetailVisible,
    handleItemPress,
    handleCloseItemDetail,
  };
}
