import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Image } from "expo-image";
import Animated, { FadeInDown } from "react-native-reanimated";
import { getColorFromHex } from "@/utils/wardrobe/colorUtils";
import { GradientImageBackground } from "./GradientImageBackground";

export function ClothingItemListCard({
  item,
  index,
  isOutfitMode = false,
  isOrganizeMode = false,
  onItemSelect = null,
  isItemSelected = false,
  onOrganizeItemSelect = null,
  isOrganizeItemSelected = false,
  categoryId = null,
  onItemPress = null,
}) {
  // 确定当前的选中状态和颜色
  const currentIsSelected = isOrganizeMode
    ? isOrganizeItemSelected
    : isItemSelected;
  const selectionColor = isOrganizeMode ? "#8B5CF6" : "#F59E0B";
  const selectionLightColor = isOrganizeMode ? "#EDE9FE" : "#FEF3C7";

  // 🎯 优先显示背景移除后的图片
  const getDisplayImageUrl = () => {
    if (item.processed_image_url) {
      return item.processed_image_url;
    }
    if (item.background_removal?.processed_image_url) {
      return item.background_removal.processed_image_url;
    }
    if (item.image_url) {
      return item.image_url;
    }
    return null;
  };

  const displayImageUrl = getDisplayImageUrl();
  const hasProcessedImage =
    item.processed_image_url || item.background_removal?.processed_image_url;

  const handlePress = () => {
    if (isOutfitMode && onItemSelect && categoryId) {
      onItemSelect(item, categoryId);
    } else if (isOrganizeMode && onOrganizeItemSelect) {
      onOrganizeItemSelect(item);
    } else if (!isOutfitMode && !isOrganizeMode && onItemPress) {
      onItemPress(item);
    }
  };

  const isClickable =
    (isOutfitMode && onItemSelect) ||
    (isOrganizeMode && onOrganizeItemSelect) ||
    (!isOutfitMode && !isOrganizeMode && onItemPress);

  return (
    <Animated.View
      key={`list-item-${item.id}`}
      entering={FadeInDown.delay(index * 30)}
      style={{
        marginHorizontal: 16,
        marginBottom: 12,
        borderRadius: 12,
        overflow: "hidden",
      }}
    >
      <TouchableOpacity
        style={{
          backgroundColor: currentIsSelected ? selectionLightColor : "#FFFFFF",
          borderRadius: 12,
          padding: 12,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 4,
          elevation: 2,
          borderWidth: currentIsSelected ? 3 : 1,
          borderColor: currentIsSelected ? selectionColor : "#E5E7EB",
          opacity:
            (isOutfitMode || isOrganizeMode) && !currentIsSelected ? 0.7 : 1,
          transform: [{ scale: currentIsSelected ? 1.01 : 1 }],
          flexDirection: "row",
          alignItems: "center",
        }}
        onPress={handlePress}
        disabled={!isClickable}
      >
        {/* 🖼️ 图片部分 */}
        <View style={{ position: "relative" }}>
          {hasProcessedImage && (
            <View
              style={{
                position: "absolute",
                top: -4,
                right: -4,
                backgroundColor: "#10B981",
                borderRadius: 8,
                paddingHorizontal: 4,
                paddingVertical: 1,
                zIndex: 1,
              }}
            >
              <Text
                style={{ fontSize: 7, color: "#FFFFFF", fontWeight: "600" }}
              >
                抠图
              </Text>
            </View>
          )}

          <GradientImageBackground
            item={item}
            displayImageUrl={displayImageUrl}
            hasProcessedImage={hasProcessedImage}
            style={{
              width: 80,
              height: 80,
              borderRadius: 8,
              overflow: "hidden",
              borderWidth: currentIsSelected ? 2 : 0,
              borderColor: currentIsSelected ? selectionColor : "transparent",
            }}
          >
            {!displayImageUrl && (
              <View
                style={{
                  width: "100%",
                  height: "100%",
                  backgroundColor: getColorFromHex(item.color),
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <View
                  style={{
                    backgroundColor: "rgba(255,255,255,0.8)",
                    borderRadius: 12,
                    padding: 6,
                  }}
                >
                  <Text style={{ fontSize: 16, color: "#111827" }}>衣</Text>
                </View>
              </View>
            )}
          </GradientImageBackground>
        </View>

        {/* 📝 信息部分 */}
        <View style={{ flex: 1, marginLeft: 12, justifyContent: "center" }}>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: currentIsSelected ? selectionColor : "#111827",
              marginBottom: 4,
            }}
            numberOfLines={1}
          >
            {item.name || "未命名"}
          </Text>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 4,
            }}
          >
            <Text
              style={{
                fontSize: 13,
                color: currentIsSelected
                  ? isOrganizeMode
                    ? "#7C3AED"
                    : "#D97706"
                  : "#6B7280",
              }}
              numberOfLines={1}
            >
              {item.brand || "未知品牌"}
            </Text>

            {item.color && (
              <>
                <View
                  style={{
                    marginLeft: 8,
                    marginRight: 4,
                    width: 12,
                    height: 12,
                    borderRadius: 6,
                    backgroundColor: getColorFromHex(item.color),
                    borderWidth: 1,
                    borderColor: "#E5E7EB",
                  }}
                />
                <Text
                  style={{ fontSize: 11, color: "#9CA3AF" }}
                  numberOfLines={1}
                >
                  {item.color}
                </Text>
              </>
            )}
          </View>

          {/* 编号显示 - 和网格显示保持一致 */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <View
              style={{
                paddingVertical: 3,
                paddingHorizontal: 8,
                borderRadius: 8,
                backgroundColor: "#3B82F6",
                alignSelf: "flex-start",
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  color: "#FFFFFF",
                  fontWeight: "700",
                  letterSpacing: 0.5,
                }}
              >
                {item.item_number || "N/A"}
              </Text>
            </View>

            {item.season && (
              <Text
                style={{ fontSize: 11, color: "#9CA3AF", marginLeft: 8 }}
                numberOfLines={1}
              >
                {item.season === "spring_summer" && "春夏季"}
                {item.season === "autumn_winter" && "秋冬季"}
                {item.season === "all_season" && "四季通用"}
                {!["spring_summer", "autumn_winter", "all_season"].includes(
                  item.season,
                ) && item.season}
              </Text>
            )}
          </View>
        </View>

        {/* 🎯 状态指示器 */}
        <View style={{ alignItems: "center", justifyContent: "center" }}>
          {isOutfitMode && (
            <View
              style={{
                paddingVertical: 6,
                paddingHorizontal: 10,
                borderRadius: 8,
                backgroundColor: currentIsSelected ? selectionColor : "#F3F4F6",
                minWidth: 60,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  color: currentIsSelected ? "#FFFFFF" : "#9CA3AF",
                  textAlign: "center",
                  fontWeight: "600",
                }}
              >
                {currentIsSelected ? "已选择" : "点击选择"}
              </Text>
            </View>
          )}

          {isOrganizeMode && (
            <View
              style={{
                paddingVertical: 6,
                paddingHorizontal: 10,
                borderRadius: 8,
                backgroundColor: currentIsSelected ? selectionColor : "#F3F4F6",
                minWidth: 60,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  color: currentIsSelected ? "#FFFFFF" : "#9CA3AF",
                  textAlign: "center",
                  fontWeight: "600",
                }}
              >
                {currentIsSelected ? "已选中" : "选择"}
              </Text>
            </View>
          )}

          {!isOutfitMode && !isOrganizeMode && onItemPress && (
            <View
              style={{
                paddingVertical: 6,
                paddingHorizontal: 8,
                borderRadius: 8,
                backgroundColor: "#F3F4F6",
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  color: "#9CA3AF",
                  textAlign: "center",
                }}
              >
                ›
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}
