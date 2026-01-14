import { useState } from "react";
import { Alert } from "react-native";
import { router } from "expo-router";
import favoritesEventBus from "@/utils/favoritesEventBus";

export function useOutfitMode() {
  const [isOutfitMode, setIsOutfitMode] = useState(false);
  const [selectedItems, setSelectedItems] = useState({});
  const [saving, setSaving] = useState(false);
  const [selectedOutfitCategory, setSelectedOutfitCategory] = useState("daily");
  const [selectedSeason, setSelectedSeason] = useState("spring_summer");

  const handleOutfitModeToggle = (
    setMainViewMode,
    setViewMode,
    isOrganizeMode,
    setIsOrganizeMode,
    setOrganizeSelectedItems,
  ) => {
    if (isOutfitMode) {
      setSelectedItems({});
    } else {
      setMainViewMode("row");
      setViewMode("row");
      if (isOrganizeMode) {
        setIsOrganizeMode(false);
        setOrganizeSelectedItems({});
      }
    }
    setIsOutfitMode(!isOutfitMode);
  };

  const handleItemSelect = (item, categoryId) => {
    if (!isOutfitMode) return;

    setSelectedItems((prev) => {
      const newSelected = { ...prev };
      if (newSelected[categoryId] && newSelected[categoryId].id === item.id) {
        delete newSelected[categoryId];
      } else {
        newSelected[categoryId] = item;
      }
      return newSelected;
    });
  };

  const isItemSelected = (item, categoryId) => {
    return (
      isOutfitMode &&
      selectedItems[categoryId] &&
      selectedItems[categoryId].id === item.id
    );
  };

  const handleSaveOutfit = async () => {
    const selectedItemsList = Object.values(selectedItems);
    if (selectedItemsList.length < 2) {
      Alert.alert("提示", "请至少选择2件衣物来创建收藏组合");
      return;
    }

    try {
      setSaving(true);

      const categoryMap = {
        work: { name: "工作", prefix: "W" },
        daily: { name: "日常", prefix: "D" },
        party: { name: "聚会", prefix: "P" },
        formal: { name: "正式", prefix: "F" },
        outdoor: { name: "户外", prefix: "O" },
      };

      const seasonMap = {
        spring_summer: "春夏",
        autumn_winter: "秋冬",
      };

      const category = categoryMap[selectedOutfitCategory];
      const seasonName = seasonMap[selectedSeason];

      const requestData = {
        clothing_items: selectedItemsList,
        category_type: selectedOutfitCategory,
        season: selectedSeason,
        is_group: true,
      };

      const response = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData),
      });

      let responseText;
      try {
        responseText = await response.text();
      } catch (textError) {
        console.error("Failed to read response text:", textError);
        responseText = "无法读取响应内容";
      }

      if (!response.ok) {
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;

        try {
          const errorData = JSON.parse(responseText);
          if (errorData.error) {
            errorMessage = errorData.error;
          }
        } catch (parseError) {
          errorMessage = responseText || errorMessage;
        }

        throw new Error(errorMessage);
      }

      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error("Failed to parse success response as JSON:", parseError);
        throw new Error("服务器返回了无效的响应格式");
      }

      if (!data.success || !data.group) {
        throw new Error("服务器返回了意外的响应格式");
      }

      const successMessage = `🎯 收藏组合已保存！

📋 组合编号：${data.group.group_name}
🏷️ 分类：${category.name}
🌟 季节：${seasonName}季
👕 包含：${data.group.item_count} 件衣物

✅ 已创建新的收藏卡片`;

      Alert.alert("保存成功", successMessage, [
        { text: "继续搭配", style: "cancel" },
        {
          text: "查看收藏",
          onPress: () => {
            setIsOutfitMode(false);
            setSelectedItems({});
            router.push("/(tabs)/outfits");
          },
        },
      ]);

      setSelectedItems({});
      favoritesEventBus.emit();
    } catch (error) {
      console.error("保存收藏组合失败:", error);

      let userMessage = "保存收藏组合失败";
      if (error.message) {
        userMessage += `：${error.message}`;
      }

      Alert.alert("错误", userMessage, [
        { text: "重试", onPress: () => handleSaveOutfit() },
        { text: "取消", style: "cancel" },
      ]);
    } finally {
      setSaving(false);
    }
  };

  return {
    isOutfitMode,
    selectedItems,
    saving,
    selectedOutfitCategory,
    selectedSeason,
    setSelectedOutfitCategory,
    setSelectedSeason,
    handleOutfitModeToggle,
    handleItemSelect,
    isItemSelected,
    handleSaveOutfit,
  };
}
