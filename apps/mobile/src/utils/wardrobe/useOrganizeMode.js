import { useState } from "react";
import { Alert } from "react-native";
import { router } from "expo-router";
import favoritesEventBus from "@/utils/favoritesEventBus";

export function useOrganizeMode() {
  const [isOrganizeMode, setIsOrganizeMode] = useState(false);
  const [organizeSelectedItems, setOrganizeSelectedItems] = useState([]);
  const [organizeModalVisible, setOrganizeModalVisible] = useState(false);
  const [favoriteModalVisible, setFavoriteModalVisible] = useState(false);
  const [organizeBusy, setOrganizeBusy] = useState(false);
  const [organizeCategory, setOrganizeCategory] = useState("daily");
  const [organizeSeason, setOrganizeSeason] = useState("spring_summer");

  const [categoryAdjustModalVisible, setCategoryAdjustModalVisible] =
    useState(false);
  const [adjustingItems, setAdjustingItems] = useState([]);
  const [adjustBusy, setAdjustBusy] = useState(false);

  const handleOrganizeModeToggle = (setMainViewMode, setViewMode) => {
    if (isOrganizeMode) {
      setOrganizeSelectedItems([]);
    } else {
      setMainViewMode("row");
      setViewMode("row");
    }
    setIsOrganizeMode(!isOrganizeMode);
  };

  const handleOrganizeItemSelect = (item) => {
    if (!isOrganizeMode) return;

    setOrganizeSelectedItems((prev) => {
      if (prev.find((selectedItem) => selectedItem.id === item.id)) {
        return prev.filter((selectedItem) => selectedItem.id !== item.id);
      } else {
        return [...prev, item];
      }
    });
  };

  const isOrganizeItemSelected = (item) => {
    return (
      isOrganizeMode &&
      organizeSelectedItems.find((selectedItem) => selectedItem.id === item.id)
    );
  };

  const getOrganizeSelectedCount = () => {
    return organizeSelectedItems.length;
  };

  const handleShowOrganizeActions = () => {
    if (organizeSelectedItems.length === 0) {
      Alert.alert("提示", "请先选择要整理的衣物");
      return;
    }
    setOrganizeModalVisible(true);
  };

  const handleBatchDelete = async (fetchAllClothingItems) => {
    if (organizeSelectedItems.length === 0) {
      Alert.alert("提示", "请先选择要整理的衣物");
      return;
    }

    console.log("🗑️ Starting batch delete process...");
    console.log(
      "Selected items:",
      organizeSelectedItems.map((item) => ({ id: item.id, name: item.name })),
    );

    try {
      setOrganizeBusy(true);
      console.log("🔄 Setting organizeBusy to true");

      let successCount = 0;
      let errorCount = 0;
      const errors = [];

      for (const item of organizeSelectedItems) {
        try {
          console.log(`🗑️ Deleting item: ${item.name} (ID: ${item.id})`);

          const response = await fetch(`/api/clothing/${item.id}`, {
            method: "DELETE",
          });

          console.log(
            `📡 Delete response status for ${item.name}:`,
            response.status,
          );

          if (!response.ok) {
            const errorData = await response.json();
            console.error(`❌ Delete failed for ${item.name}:`, errorData);
            throw new Error(
              `删除 ${item.name} 失败: ${errorData.error || response.statusText}`,
            );
          }

          const result = await response.json();
          console.log(`✅ Successfully deleted ${item.name}:`, result);
          successCount++;
        } catch (itemError) {
          console.error(`❌ Error deleting ${item.name}:`, itemError);
          errorCount++;
          errors.push(`${item.name}: ${itemError.message}`);
        }
      }

      console.log(
        `📊 Delete results: ${successCount} success, ${errorCount} errors`,
      );

      if (errorCount === 0) {
        // 删除成功，直接退出整理模式，不显示确认弹窗
        setIsOrganizeMode(false);
        console.log(
          "✅ All items deleted successfully - exiting organize mode",
        );
      } else if (successCount === 0) {
        Alert.alert("删除失败", `所有衣物删除失败：\n${errors.join("\n")}`, [
          {
            text: "确定",
            onPress: () => {
              console.log(
                "❌ User acknowledged failed deletion - keeping organize mode",
              );
            },
          },
        ]);
      } else {
        Alert.alert(
          "部分删除成功",
          `成功删除 ${successCount} 件，失败 ${errorCount} 件：\n${errors.join("\n")}`,
          [
            {
              text: "继续整理",
              onPress: () => {
                console.log(
                  "⚠️ User acknowledged partial deletion - keeping organize mode",
                );
              },
            },
          ],
        );
      }

      console.log("🔄 Clearing selection and refreshing data...");
      setOrganizeSelectedItems([]);
      setOrganizeModalVisible(false);

      console.log("📱 Refreshing clothing items...");
      await fetchAllClothingItems();
      console.log("✅ Data refresh completed");
    } catch (error) {
      console.error("❌ Batch delete error:", error);
      Alert.alert(
        "删除错误",
        `删除过程中发生错误：${error.message}\n请重试或联系客服。`,
        [
          {
            text: "确定",
            onPress: () => {
              console.log(
                "❌ User acknowledged batch delete error - keeping organize mode",
              );
            },
          },
        ],
      );
    } finally {
      console.log("🔄 Setting organizeBusy to false");
      setOrganizeBusy(false);
    }
  };

  const handleBatchFavorite = () => {
    if (organizeSelectedItems.length === 0) return;
    setOrganizeModalVisible(false);
    setFavoriteModalVisible(true);
  };

  const handleConfirmBatchFavorite = async () => {
    if (organizeSelectedItems.length === 0) return;

    try {
      setOrganizeBusy(true);

      const requestData = {
        clothing_items: organizeSelectedItems,
        category_type: organizeCategory,
        season: organizeSeason,
        is_group: organizeSelectedItems.length > 1,
      };

      const response = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "收藏失败");
      }

      const data = await response.json();

      setIsOrganizeMode(false);
      setOrganizeSelectedItems([]);
      setFavoriteModalVisible(false);

      Alert.alert(
        "收藏成功",
        `已将 ${organizeSelectedItems.length} 件衣物添加到收藏`,
        [
          {
            text: "查看收藏",
            onPress: () => {
              router.push("/(tabs)/outfits");
            },
          },
          {
            text: "确定",
            style: "cancel",
          },
        ],
      );

      favoritesEventBus.emit();
    } catch (error) {
      console.error("批量收藏失败:", error);
      Alert.alert("错误", error.message || "收藏失败，请重试");
      setFavoriteModalVisible(false);
    } finally {
      setOrganizeBusy(false);
    }
  };

  const handleBatchCategoryAdjust = () => {
    if (organizeSelectedItems.length === 0) return;
    setAdjustingItems([...organizeSelectedItems]);
    setOrganizeModalVisible(false);
    setCategoryAdjustModalVisible(true);
  };

  const handleConfirmCategoryAdjust = async (
    newCategoryId,
    fetchAllClothingItems,
  ) => {
    if (adjustingItems.length === 0) return;

    try {
      setAdjustBusy(true);

      const itemIds = adjustingItems.map((item) => item.id);

      const response = await fetch("/api/clothing/batch-update-category", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          item_ids: itemIds,
          new_category_id: newCategoryId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "分类调整失败");
      }

      const result = await response.json();

      setIsOrganizeMode(false);
      setOrganizeSelectedItems([]);
      setCategoryAdjustModalVisible(false);
      setAdjustingItems([]);

      Alert.alert(
        "分类调整成功",
        `已将 ${result.updated_count} 件衣物移动到「${result.category_name}」`,
        [
          {
            text: "确定",
            onPress: () => {
              fetchAllClothingItems();
            },
          },
        ],
      );
    } catch (error) {
      console.error("批量分类调整失败:", error);
      Alert.alert("错误", error.message || "分类调整失败，请重试");
    } finally {
      setAdjustBusy(false);
    }
  };

  return {
    isOrganizeMode,
    organizeSelectedItems,
    organizeModalVisible,
    favoriteModalVisible,
    organizeBusy,
    organizeCategory,
    organizeSeason,
    categoryAdjustModalVisible,
    adjustingItems,
    adjustBusy,
    setOrganizeModalVisible,
    setFavoriteModalVisible,
    setOrganizeCategory,
    setOrganizeSeason,
    setCategoryAdjustModalVisible,
    handleOrganizeModeToggle,
    handleOrganizeItemSelect,
    isOrganizeItemSelected,
    getOrganizeSelectedCount,
    handleShowOrganizeActions,
    handleBatchDelete,
    handleBatchFavorite,
    handleConfirmBatchFavorite,
    handleBatchCategoryAdjust,
    handleConfirmCategoryAdjust,
  };
}
