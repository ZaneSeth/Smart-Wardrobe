import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import Animated, { FadeInDown } from "react-native-reanimated";
import {
  Heart,
  Menu,
  Trash2,
  X,
  Check,
  ArrowUpDown,
  ChevronDown,
  Calendar,
} from "lucide-react-native";
import SideMenu from "@/components/SideMenu";
import ClothingItemDetailModal from "@/components/ClothingItemDetailModal";
import { FavoriteGroupCard } from "@/components/Outfits/FavoriteGroupCard";
import { OUTFIT_CATEGORIES } from "@/components/Outfits/constants";
import { useOutfitsData } from "@/utils/outfits/useOutfitsData";
import { getCategoryColor } from "@/utils/wardrobe/colorUtils";
import favoritesEventBus from "@/utils/favoritesEventBus";
import RecordWearModal from "@/components/WearRecord/RecordWearModal";

export default function OutfitsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState("spring_summer");
  const [selectedItem, setSelectedItem] = useState(null);
  const [itemDetailVisible, setItemDetailVisible] = useState(false);

  // 删除模式相关状态
  const [deleteMode, setDeleteMode] = useState(false);
  const [selectedFavorites, setSelectedFavorites] = useState([]);

  // 🆕 穿搭记录相关状态
  const [recordModalVisible, setRecordModalVisible] = useState(false);
  const [selectedOutfitForRecord, setSelectedOutfitForRecord] = useState(null);

  // 新增：排序状态管理 - 为每个类别单独管理排序方式，默认改为按星级排序
  const [sortModes, setSortModes] = useState({}); // { categoryId: 'rating' | 'number' } 默认为rating

  const { favoriteGroups, loading, fetchFavorites } =
    useOutfitsData(selectedSeason);

  // 刷新收藏数据
  useFocusEffect(
    React.useCallback(() => {
      console.log("=== OutfitsScreen useFocusEffect triggered ===");
      console.log("Season:", selectedSeason);
      fetchFavorites();
    }, [selectedSeason, fetchFavorites]),
  );

  // 订阅收藏更新事件
  useEffect(() => {
    console.log("=== OutfitsScreen setting up favorites event listener ===");
    const unsubscribe = favoritesEventBus.subscribe(() => {
      console.log("=== OutfitsScreen received favorites update event ===");
      console.log("Current season:", selectedSeason);
      // 立即刷新收藏数据
      fetchFavorites();
    });
    return unsubscribe;
  }, [fetchFavorites, selectedSeason]);

  // 当季节切换时清空选择状态和排序状态
  useEffect(() => {
    if (deleteMode) {
      setSelectedFavorites([]);
    }
    // 重置排序状态
    setSortModes({});
  }, [selectedSeason, deleteMode]);

  // 切换删除模式
  const toggleDeleteMode = () => {
    setDeleteMode(!deleteMode);
    setSelectedFavorites([]); // 清空选择
  };

  // 新增：切换类别排序方式
  const toggleCategorySortMode = (categoryId) => {
    setSortModes((prev) => {
      const currentMode = prev[categoryId] || "rating"; // 默认按星级排序
      const newMode = currentMode === "rating" ? "number" : "rating";
      console.log(
        `Toggling sort mode for ${categoryId}: ${currentMode} -> ${newMode}`,
      );
      return {
        ...prev,
        [categoryId]: newMode,
      };
    });
  };

  // 处理收藏项选择 - 🔧 修复：明确区分单个收藏和组合收藏
  const toggleFavoriteSelection = (favorite) => {
    // 为单个收藏添加前缀，方便后续区分
    const favoriteId = favorite.is_individual
      ? `individual_${favorite.id}`
      : favorite.group_id;

    // 🔍 调试日志
    console.log("🔘 Toggle favorite selection:", {
      name: favorite.name || favorite.group_name,
      is_individual: favorite.is_individual,
      generated_id: favoriteId,
      original_id: favorite.id,
      group_id: favorite.group_id,
    });

    setSelectedFavorites((prev) => {
      if (prev.includes(favoriteId)) {
        const updated = prev.filter((id) => id !== favoriteId);
        console.log("✅ Removed from selection, new count:", updated.length);
        return updated;
      } else {
        const updated = [...prev, favoriteId];
        console.log("✅ Added to selection, new count:", updated.length);
        return updated;
      }
    });
  };

  // 批量删除选中的收藏 - 🔧 修复：更准确的ID解析逻辑
  const handleBatchDelete = async () => {
    if (selectedFavorites.length === 0) {
      return;
    }

    const selectedCount = selectedFavorites.length;

    // 🔍 调试：显示所有选中的ID
    console.log("📋 Selected favorites for deletion:", selectedFavorites);

    Alert.alert("确认删除", `确定要删除选中的 ${selectedCount} 个收藏吗？`, [
      {
        text: "取消",
        style: "cancel",
      },
      {
        text: "删除",
        style: "destructive",
        onPress: async () => {
          try {
            // 分离组合收藏和单个收藏 - 🔧 修复：更精确的判断逻辑
            const groupIds = [];
            const individualIds = [];

            selectedFavorites.forEach((id) => {
              if (typeof id === "string" && id.startsWith("individual_")) {
                // 单个收藏：individual_117 格式
                const actualId = id.replace("individual_", "");
                individualIds.push(parseInt(actualId));
                console.log("🔹 Individual favorite ID:", actualId);
              } else {
                // 组合收藏：D05_spring_summer_1763517294174 格式
                groupIds.push(id);
                console.log("🔸 Group favorite ID:", id);
              }
            });

            console.log("📤 Sending delete request:", {
              group_ids: groupIds,
              individual_item_ids: individualIds,
              total_groups: groupIds.length,
              total_individuals: individualIds.length,
            });

            const response = await fetch("/api/favorites/batch-delete", {
              method: "DELETE",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                group_ids: groupIds,
                individual_item_ids: individualIds,
              }),
            });

            const responseText = await response.text();
            console.log("📥 Delete response status:", response.status);
            console.log("📥 Delete response text:", responseText);

            if (!response.ok) {
              throw new Error(`删除失败: ${response.status} - ${responseText}`);
            }

            const result = JSON.parse(responseText);
            console.log("✅ Delete result:", result);

            // 刷新数据
            await fetchFavorites();

            // 退出删除模式并清空选择
            setDeleteMode(false);
            setSelectedFavorites([]);

            // 显示实际删除的收藏数量
            Alert.alert(
              "成功",
              `已删除 ${result.deleted_count || selectedCount} 条收藏记录`,
            );
          } catch (error) {
            console.error("❌ Error deleting favorites:", error);
            console.error("❌ Error details:", {
              message: error.message,
              stack: error.stack,
            });
            Alert.alert("错误", `删除收藏失败：${error.message}`);
          }
        },
      },
    ]);
  };

  // 修改：按类别获取收藏组合，支持排序
  const getFavoritesByCategory = (categoryId) => {
    const categoryFavorites = favoriteGroups.filter(
      (item) => item.category_type === categoryId,
    );

    // 获取当前类别的排序方式
    const sortMode = sortModes[categoryId] || "rating"; // 默认按星级排序

    // 添加调试日志
    console.log(`Category ${categoryId} favorites:`, categoryFavorites.length);
    console.log(`Sort mode for ${categoryId}:`, sortMode);
    console.log(
      `Sample favorites before sorting:`,
      categoryFavorites.slice(0, 3).map((item) => ({
        name: item.group_name || item.name,
        rating: item.rating,
        type: item.is_individual ? "individual" : "group",
      })),
    );

    // 根据排序方式进行排序
    const sortedFavorites = [...categoryFavorites].sort((a, b) => {
      if (sortMode === "rating") {
        // 按评价星级排序：由多到少
        const ratingA = a.rating || 0;
        const ratingB = b.rating || 0;

        console.log(
          `Comparing ratings: ${a.group_name || a.name}(${ratingA}) vs ${b.group_name || b.name}(${ratingB})`,
        );

        if (ratingA !== ratingB) {
          return ratingB - ratingA; // 降序：星级高的在前
        }
        // 星级相同时，按标号排序
        const nameA = a.group_name || a.name || "";
        const nameB = b.group_name || b.name || "";
        return nameA.localeCompare(nameB);
      } else {
        // 按标号排序：字母数字顺序
        const nameA = a.group_name || a.name || "";
        const nameB = b.group_name || b.name || "";
        return nameA.localeCompare(nameB);
      }
    });

    console.log(
      `Sorted favorites (${sortMode}):`,
      sortedFavorites.slice(0, 3).map((item) => ({
        name: item.group_name || item.name,
        rating: item.rating || 0,
        type: item.is_individual ? "individual" : "group",
      })),
    );

    return sortedFavorites;
  };

  // 处理衣物点击显示详情
  const handleItemPress = (item) => {
    // 🔥 删除模式下不允许查看详情
    if (deleteMode) {
      console.log("🚫 Cannot view item details in delete mode");
      return;
    }

    console.log("🔍 handleItemPress called with:", {
      id: item.id,
      name: item.name,
      is_individual: item.is_individual,
      category_type: item.category_type,
    });

    setSelectedItem(item);
    setItemDetailVisible(true);
  };

  // 关闭衣物详情模态
  const handleCloseItemDetail = () => {
    console.log("🔍 Closing item detail modal");
    setItemDetailVisible(false);
    setSelectedItem(null);
  };

  // 🔥 新增：处理衣物更新（抠图完成后等）
  const handleItemUpdated = (updatedItem) => {
    console.log("🔄 [OUTFITS] Item updated:", updatedItem.id);
    // 刷新收藏数据以获取最新状态
    fetchFavorites();
  };

  // 处理空状态点击跳转到衣橱
  const handleEmptyStatePress = () => {
    router.push("/(tabs)/wardrobe");
  };

  // 🆕 打开记录穿搭弹窗
  const handleOpenRecordModal = (outfit = null) => {
    setSelectedOutfitForRecord(outfit);
    setRecordModalVisible(true);
  };

  // 🆕 关闭记录穿搭弹窗
  const handleCloseRecordModal = () => {
    setRecordModalVisible(false);
    setSelectedOutfitForRecord(null);
  };

  // 🆕 记录成功后的处理
  const handleRecordSuccess = () => {
    // 导航到穿搭日记页面
    router.push("/(tabs)/wear-diary");
  };

  // 渲染空状态卡片
  const renderEmptyState = ({ categoryName, categoryColor }) => (
    <TouchableOpacity
      style={{
        width: 120,
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 8,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
        borderWidth: 2,
        borderColor: "#E5E7EB",
        borderStyle: "dashed",
        opacity: 0.8,
      }}
      onPress={handleEmptyStatePress}
    >
      {/* 空状态图标 */}
      <View
        style={{
          height: 100,
          borderRadius: 8,
          backgroundColor: categoryColor + "10",
          marginBottom: 8,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <View
          style={{
            backgroundColor: categoryColor + "20",
            borderRadius: 25,
            padding: 12,
          }}
        >
          <Heart size={20} color={categoryColor} strokeWidth={1.5} />
        </View>
      </View>

      {/* 提示文字 */}
      <Text
        style={{
          fontSize: 11,
          color: "#6B7280",
          textAlign: "center",
          lineHeight: 14,
        }}
      >
        暂无{categoryName}收藏
      </Text>
    </TouchableOpacity>
  );

  // 渲染类别区域
  const renderCategorySection = ({ item: category, index }) => {
    const categoryFavorites = getFavoritesByCategory(category.id);
    const [categoryColor] = getCategoryColor(category.id, index);
    const currentSortMode = sortModes[category.id] || "rating"; // 获取当前排序方式

    return (
      <Animated.View
        entering={FadeInDown.delay(index * 100)}
        style={{ marginBottom: 32 }}
      >
        {/* 类别标题 - 修改：添加排序按钮 */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
            paddingHorizontal: 4,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: "#111827",
                marginRight: 12,
              }}
            >
              {category.name}
            </Text>

            {/* 排序按钮 - 只在有收藏时显示，使用简单的双箭头图标 */}
            {categoryFavorites.length > 1 && (
              <TouchableOpacity
                onPress={() => toggleCategorySortMode(category.id)}
                style={{
                  padding: 6,
                  borderRadius: 6,
                  backgroundColor:
                    currentSortMode === "rating"
                      ? categoryColor + "20"
                      : "#F3F4F6",
                  borderWidth: 1,
                  borderColor:
                    currentSortMode === "rating" ? categoryColor : "#E5E7EB",
                }}
              >
                <ArrowUpDown
                  size={16}
                  color={
                    currentSortMode === "rating" ? categoryColor : "#6B7280"
                  }
                />
              </TouchableOpacity>
            )}
          </View>

          {/* 收藏数量 */}
          {categoryFavorites.length > 0 && (
            <Text
              style={{
                fontSize: 12,
                color: "#6B7280",
                fontWeight: "500",
              }}
            >
              {`${categoryFavorites.length}件收藏`}
            </Text>
          )}
        </View>

        {/* 内容区域 */}
        <View style={{ paddingHorizontal: 4 }}>
          {categoryFavorites.length > 0 ? (
            <View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                decelerationRate="fast"
                snapToInterval={132} // 120 (card width) + 12 (margin)
                snapToAlignment="start"
                bounces={true}
                scrollEventThrottle={16}
                contentContainerStyle={{
                  paddingLeft: 4, // 确保第一张卡片有左侧内边距
                  paddingRight: 24, // 确保最后一张卡片有足够的右侧内边距以便完整显示
                  minWidth: categoryFavorites.length * 132, // 确保容器宽度足够显示所有卡片
                }}
                style={{
                  flexGrow: 0, // 防止ScrollView占用过多高度
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "stretch" }}>
                  {categoryFavorites.map((item, itemIndex) => {
                    // 🔧 修复：使用与toggleFavoriteSelection相同的ID生成逻辑
                    const favoriteId = item.is_individual
                      ? `individual_${item.id}`
                      : item.group_id;
                    const isSelected = selectedFavorites.includes(favoriteId);

                    return (
                      <FavoriteGroupCard
                        key={
                          item.group_id ||
                          item.id ||
                          `${item.category_type}-${itemIndex}`
                        }
                        group={item}
                        index={itemIndex}
                        onItemPress={deleteMode ? undefined : handleItemPress}
                        selectionMode={deleteMode}
                        isSelected={isSelected}
                        onSelectionToggle={toggleFavoriteSelection}
                      />
                    );
                  })}
                </View>
              </ScrollView>

              {/* 滚动提示指示器 - 修改：显示当前排序方式 */}
              {categoryFavorites.length > 2 && (
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "center",
                    marginTop: 12,
                    opacity: 0.7,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 10,
                      color: "#9CA3AF",
                      fontWeight: "500",
                      textAlign: "center",
                    }}
                  >
                    ← 滑动查看更多 ({categoryFavorites.length}件收藏)
                    {currentSortMode === "rating"
                      ? " · ⭐ 按评价排序"
                      : " · 🔢 按标号排序"}{" "}
                    →
                  </Text>
                </View>
              )}
            </View>
          ) : (
            renderEmptyState({
              categoryName: category.name,
              categoryColor,
            })
          )}
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <StatusBar style="dark" />

      {/* Header */}
      <View
        style={{
          backgroundColor: "#FFFFFF",
          paddingTop: insets.top + 12,
          paddingHorizontal: 20,
          paddingBottom: 16,
          borderBottomWidth: 1,
          borderBottomColor: "#E5E7EB",
        }}
      >
        {/* Menu Button Row */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <TouchableOpacity
            style={{
              padding: 8,
              borderRadius: 8,
              backgroundColor: "#F3F4F6",
            }}
            onPress={() => setMenuVisible(true)}
          >
            <Menu size={20} color="#6B7280" />
          </TouchableOpacity>

          {/* 调试刷新按钮 */}
          <TouchableOpacity
            style={{
              padding: 6,
              borderRadius: 6,
              backgroundColor: "#EEF2FF",
              borderWidth: 1,
              borderColor: "#C7D2FE",
            }}
            onPress={async () => {
              console.log("=== Manual refresh triggered ===");
              await fetchFavorites();
              console.log("=== Manual refresh completed ===");
            }}
          >
            <Text style={{ fontSize: 10, color: "#4338CA", fontWeight: "600" }}>
              刷新
            </Text>
          </TouchableOpacity>
        </View>

        {/* Title Row with Delete Button */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
            marginBottom: deleteMode ? 8 : 16,
            position: "relative",
          }}
        >
          {/* 标题居中 */}
          <Text
            style={{
              fontSize: 24,
              fontWeight: "bold",
              color: "#111827",
            }}
          >
            我的收藏
          </Text>

          {/* 删除按钮或删除模式操作 - 绝对定位到右侧 */}
          <View
            style={{
              position: "absolute",
              right: 0,
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
            }}
          >
            {deleteMode ? (
              <>
                {/* 删除按钮 */}
                {selectedFavorites.length > 0 && (
                  <TouchableOpacity
                    onPress={handleBatchDelete}
                    style={{
                      paddingVertical: 6,
                      paddingHorizontal: 12,
                      backgroundColor: "#EF4444",
                      borderRadius: 8,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: "600",
                        color: "#FFFFFF",
                      }}
                    >
                      删除 ({selectedFavorites.length})
                    </Text>
                  </TouchableOpacity>
                )}

                {/* 取消按钮 */}
                <TouchableOpacity
                  onPress={toggleDeleteMode}
                  style={{
                    padding: 8,
                    backgroundColor: "#F3F4F6",
                    borderRadius: 8,
                  }}
                >
                  <X size={20} color="#374151" />
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                onPress={toggleDeleteMode}
                style={{
                  padding: 8,
                  backgroundColor: "#F3F4F6",
                  borderRadius: 8,
                }}
              >
                <Trash2 size={20} color="#374151" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* 删除模式提示 */}
        {deleteMode && (
          <Text
            style={{
              fontSize: 14,
              color: "#EF4444",
              textAlign: "center",
              marginBottom: 16,
              fontWeight: "500",
            }}
          >
            选择要删除的收藏文件夹
          </Text>
        )}

        {/* Season Selector + Record Button Row - 🔧 修改按钮功能 */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
          }}
        >
          {/* 季节下拉选择器 */}
          <TouchableOpacity
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: "#F3F4F6",
              borderRadius: 12,
              paddingVertical: 12,
              paddingHorizontal: 16,
              borderWidth: 1,
              borderColor: "#E5E7EB",
            }}
            onPress={() => {
              // 切换季节
              setSelectedSeason(
                selectedSeason === "spring_summer"
                  ? "autumn_winter"
                  : "spring_summer",
              );
              if (deleteMode) {
                setDeleteMode(false);
                setSelectedFavorites([]);
              }
            }}
          >
            <Text
              style={{
                fontSize: 15,
                fontWeight: "600",
                color: "#111827",
              }}
            >
              {selectedSeason === "spring_summer" ? "春夏季" : "秋冬季"}
            </Text>
            <ChevronDown size={18} color="#6B7280" />
          </TouchableOpacity>

          {/* 🔧 记录今日穿搭按钮 - 改为打开弹窗 */}
          <TouchableOpacity
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#10B981",
              borderRadius: 12,
              paddingVertical: 12,
              paddingHorizontal: 16,
              shadowColor: "#10B981",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.3,
              shadowRadius: 4,
              elevation: 3,
            }}
            onPress={() => handleOpenRecordModal(null)}
          >
            <Calendar size={18} color="#FFFFFF" />
            <Text
              style={{
                fontSize: 15,
                fontWeight: "600",
                color: "#FFFFFF",
                marginLeft: 8,
              }}
            >
              记录今日穿搭
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      <View style={{ flex: 1 }}>
        {loading ? (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text style={{ color: "#6B7280" }}>加载中...</Text>
          </View>
        ) : (
          <FlatList
            data={OUTFIT_CATEGORIES}
            renderItem={renderCategorySection}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 8,
              paddingBottom: insets.bottom + 20,
            }}
          />
        )}
      </View>

      {/* Side Menu */}
      <SideMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />

      {/* 衣物详情模态 */}
      <ClothingItemDetailModal
        visible={itemDetailVisible}
        onClose={handleCloseItemDetail}
        item={selectedItem}
        showFavoriteButton={false}
        onItemUpdated={handleItemUpdated}
        onRequestEdit={null} // 🔥 收藏页面不支持编辑，用户可以去衣橱编辑
        hideCategory={true} // 🔥 收藏页面隐藏分类信息
      />

      {/* 🆕 穿搭记录弹窗 */}
      <RecordWearModal
        visible={recordModalVisible}
        onClose={handleCloseRecordModal}
        initialOutfit={selectedOutfitForRecord}
        onSuccess={handleRecordSuccess}
      />
    </View>
  );
}
