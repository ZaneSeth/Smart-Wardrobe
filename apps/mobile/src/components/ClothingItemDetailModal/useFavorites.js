import { useState } from "react";
import { Alert } from "react-native";
import favoritesEventBus from "@/utils/favoritesEventBus";
import { categoryMap, seasonMap } from "./utils";

export function useFavorites(item, onAddToFavorites, onFavoritesUpdated) {
  const [addingToFavorites, setAddingToFavorites] = useState(false);
  const [showFavoriteSelector, setShowFavoriteSelector] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("daily");
  const [selectedSeason, setSelectedSeason] = useState("spring_summer");

  const handleAddToFavorites = async () => {
    if (!onAddToFavorites) {
      // 如果没有外部处理函数，显示内置的选择器
      setShowFavoriteSelector(true);
      return;
    }

    try {
      setAddingToFavorites(true);
      await onAddToFavorites(item);
    } catch (error) {
      console.error("添加收藏失败:", error);
      Alert.alert("错误", "添加收藏失败");
    } finally {
      setAddingToFavorites(false);
    }
  };

  const handleInternalAddToFavorites = async () => {
    try {
      setAddingToFavorites(true);

      const response = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clothing_item_id: item.id,
          category_type: selectedCategory,
          season: selectedSeason,
        }),
      });

      // ✅ 改进：解析响应体以获取详细错误信息
      const data = await response.json();

      if (!response.ok) {
        if (response.status === 409) {
          Alert.alert("提示", "该衣物已经在此分类的收藏中了");
          return;
        }
        if (response.status === 404) {
          Alert.alert("错误", data.error || "该衣物不存在或已被删除");
          return;
        }
        throw new Error(data.error || "添加收藏失败");
      }

      Alert.alert(
        "✅ 添加成功",
        `已添加到${categoryMap[selectedCategory]}收藏 (${seasonMap[selectedSeason]})！\n\n可在"我的收藏"中查看`,
      );
      setShowFavoriteSelector(false);

      // 调用更新回调通知父组件刷新收藏数据
      if (onFavoritesUpdated) {
        onFavoritesUpdated();
      }

      // 发送全局事件通知收藏数据更新
      favoritesEventBus.emit();
    } catch (error) {
      console.error("添加收藏失败:", error);
      Alert.alert("错误", error.message || "添加收藏失败，请重试");
    } finally {
      setAddingToFavorites(false);
    }
  };

  return {
    addingToFavorites,
    showFavoriteSelector,
    setShowFavoriteSelector,
    selectedCategory,
    setSelectedCategory,
    selectedSeason,
    setSelectedSeason,
    handleAddToFavorites,
    handleInternalAddToFavorites,
  };
}
