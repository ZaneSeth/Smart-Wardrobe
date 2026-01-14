import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Image } from "expo-image";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Check } from "lucide-react-native";
import { OUTFIT_CATEGORIES } from "./constants";
import { GradientImageBackground } from "../Wardrobe/GradientImageBackground";

export function FavoriteCard({
  favorites,
  color1,
  category,
  onPress,
  selectedSeason,
  deleteMode = false,
  isSelected = false,
  onToggleSelect,
}) {
  // 添加调试日志
  console.log(`FavoriteCard for category ${category}:`, {
    favoritesCount: favorites?.length || 0,
    favorites: favorites,
    selectedSeason: selectedSeason,
  });

  // 🔥 修改：直接从收藏数据中获取编号（group_name）
  const getDisplayNumber = () => {
    if (!favorites || favorites.length === 0) return "N/A";

    // 获取第一个收藏的group_name作为显示编号
    const firstFavorite = favorites[0];
    return firstFavorite.group_name || "N/A";
  };

  // 按优先级获取要显示的收藏品图片：上装 > 下装 > 鞋子
  const getDisplayItem = () => {
    if (!favorites || favorites.length === 0) return null;

    // 定义类别优先级映射 (根据实际的category_name或category_id)
    // 先按类别名称进行优先级排序，如果没有则使用category_id
    const getCategoryPriority = (favorite) => {
      const categoryName = favorite.category_name?.toLowerCase() || "";

      // 按类别名称优先级排序
      if (
        categoryName.includes("上装") ||
        categoryName.includes("衬衫") ||
        categoryName.includes("t恤") ||
        categoryName.includes("卫衣")
      ) {
        return 1; // 上装优先级最高
      }
      if (
        categoryName.includes("下装") ||
        categoryName.includes("裤子") ||
        categoryName.includes("裙子")
      ) {
        return 2; // 下装优先级中等
      }
      if (categoryName.includes("鞋") || categoryName.includes("靴")) {
        return 3; // 鞋类优先级较低
      }
      if (categoryName.includes("包") || categoryName.includes("背包")) {
        return 4; // 包类优先级更低
      }
      if (
        categoryName.includes("配饰") ||
        categoryName.includes("帽子") ||
        categoryName.includes("围巾")
      ) {
        return 5; // 配饰优先级最低
      }

      // 如果无法通过类别名称判断，则使用默认优先级
      return favorite.category_id || 999;
    };

    // 按优先级排序，优先级数字越小越优先
    const sortedFavorites = [...favorites].sort((a, b) => {
      const aPriority = getCategoryPriority(a);
      const bPriority = getCategoryPriority(b);
      return aPriority - bPriority;
    });

    return sortedFavorites[0];
  };

  const displayItem = getDisplayItem();

  if (!displayItem) {
    return null;
  }

  // 检查是否有抠图
  const hasProcessedImage = !!(
    displayItem.processed_image_url ||
    displayItem.background_removal?.processed_image_url
  );

  // 获取显示图片URL（优先使用抠图）
  const getDisplayImageUrl = () => {
    if (displayItem.processed_image_url) {
      return displayItem.processed_image_url;
    }
    if (displayItem.background_removal?.processed_image_url) {
      return displayItem.background_removal.processed_image_url;
    }
    return displayItem.image_url;
  };

  const displayImageUrl = getDisplayImageUrl();

  // 处理卡片点击
  const handlePress = () => {
    if (deleteMode) {
      onToggleSelect(category);
    } else {
      onPress(category);
    }
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(100)}
      style={{
        width: 120,
        marginRight: 12,
      }}
    >
      <TouchableOpacity
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 12,
          padding: 8,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 6,
          elevation: 3,
          borderWidth: 2,
          borderColor: deleteMode && isSelected ? color1 : color1 + "30",
          opacity: deleteMode && !isSelected ? 0.6 : 1,
        }}
        onPress={handlePress}
      >
        {/* 删除模式选择框 */}
        {deleteMode && (
          <View
            style={{
              position: "absolute",
              top: 8,
              left: 8,
              width: 20,
              height: 20,
              zIndex: 2,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {isSelected && <Check size={16} color={color1} />}
          </View>
        )}

        {/* 收藏数量标签 */}
        {!deleteMode && (
          <View
            style={{
              position: "absolute",
              top: 6,
              right: 6,
              backgroundColor: color1,
              borderRadius: 12,
              minWidth: 36,
              height: 20,
              justifyContent: "center",
              alignItems: "center",
              zIndex: 1,
              paddingHorizontal: 6,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.2,
              shadowRadius: 2,
            }}
          >
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 10,
                fontWeight: "bold",
                letterSpacing: 0.5,
              }}
            >
              {favorites.length}件
            </Text>
          </View>
        )}

        {/* 🌈 使用渐变背景组件显示收藏品图片 */}
        <GradientImageBackground
          item={displayItem}
          displayImageUrl={displayImageUrl}
          hasProcessedImage={hasProcessedImage}
          style={{
            height: 100,
            borderRadius: 8,
            overflow: "hidden",
            marginBottom: 8,
          }}
          imageStyle={{}}
        >
          {/* 如果没有图片，显示默认图标 */}
          {!displayImageUrl && (
            <View
              style={{
                width: "100%",
                height: "100%",
                backgroundColor: color1 + "30",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <View
                style={{
                  backgroundColor: "rgba(255,255,255,0.8)",
                  borderRadius: 20,
                  padding: 12,
                }}
              >
                <Text style={{ fontSize: 20, color: "#111827" }}>👕</Text>
              </View>
            </View>
          )}
        </GradientImageBackground>

        {/* 🔥 修改：只显示编号，不显示衣物名称和品牌 */}
        <Text
          style={{
            fontSize: 12,
            fontWeight: "600",
            color: "#111827",
            textAlign: "center",
            marginBottom: 8,
          }}
          numberOfLines={1}
        >
          {getDisplayNumber()}
        </Text>

        {/* 收藏标识 */}
        {!deleteMode && (
          <View
            style={{
              alignItems: "center",
              paddingTop: 8,
              borderTopWidth: 1,
              borderTopColor: "#F3F4F6",
            }}
          >
            <Text
              style={{
                fontSize: 10,
                color: color1,
                fontWeight: "600",
              }}
            >
              💖 收藏
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}
