import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Image } from "expo-image";
import Animated, { FadeInDown } from "react-native-reanimated";
import { getColorFromHex } from "@/utils/wardrobe/colorUtils";
import { GradientImageBackground } from "./GradientImageBackground";

export function ClothingItemCard({
  item,
  index,
  isOutfitMode = false,
  isOrganizeMode = false,
  onItemSelect = null,
  isItemSelected = false,
  onOrganizeItemSelect = null,
  isOrganizeItemSelected = false,
  categoryId = null,
  onItemPress = null, // 新增：点击显示详情的回调
}) {
  // 确定当前的选中状态和颜色
  const currentIsSelected = isOrganizeMode
    ? isOrganizeItemSelected
    : isItemSelected;
  const selectionColor = isOrganizeMode ? "#8B5CF6" : "#F59E0B";
  const selectionLightColor = isOrganizeMode ? "#EDE9FE" : "#FEF3C7";

  // 🎯 优先显示背景移除后的图片
  const getDisplayImageUrl = () => {
    // 1. 首先检查 processed_image_url
    if (item.processed_image_url) {
      console.log(
        `🎯 Using processed image for item ${item.id}:`,
        item.processed_image_url,
      );
      return item.processed_image_url;
    }

    // 2. 检查 background_removal.processed_image_url
    if (item.background_removal?.processed_image_url) {
      console.log(
        `🎯 Using background_removal.processed_image_url for item ${item.id}:`,
        item.background_removal.processed_image_url,
      );
      return item.background_removal.processed_image_url;
    }

    // 3. 最后使用原图
    if (item.image_url) {
      console.log(
        `📷 Using original image for item ${item.id}:`,
        item.image_url,
      );
      return item.image_url;
    }

    return null;
  };

  const displayImageUrl = getDisplayImageUrl();
  const hasProcessedImage =
    item.processed_image_url || item.background_removal?.processed_image_url;

  const handlePress = () => {
    if (isOutfitMode && onItemSelect && categoryId) {
      // 搭配模式：每个类别只能选一件
      onItemSelect(item, categoryId);
    } else if (isOrganizeMode && onOrganizeItemSelect) {
      // 整理模式：支持多选，不需要categoryId
      onOrganizeItemSelect(item);
    } else if (!isOutfitMode && !isOrganizeMode && onItemPress) {
      // 正常模式：点击显示详情
      onItemPress(item);
    }
  };

  // 确定是否可以点击
  const isClickable =
    (isOutfitMode && onItemSelect) ||
    (isOrganizeMode && onOrganizeItemSelect) ||
    (!isOutfitMode && !isOrganizeMode && onItemPress);

  return (
    <Animated.View
      key={item.id}
      entering={FadeInDown.delay(index * 50)}
      style={{
        width: "48%",
        marginBottom: 16,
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
          transform: [{ scale: currentIsSelected ? 1.02 : 1 }],
        }}
        onPress={handlePress}
        disabled={!isClickable}
      >
        {/* 🎯 添加背景移除状态指示器 */}
        {hasProcessedImage && (
          <View
            style={{
              position: "absolute",
              top: 8,
              right: 8,
              backgroundColor: "#10B981",
              borderRadius: 10,
              paddingHorizontal: 6,
              paddingVertical: 2,
              zIndex: 1,
            }}
          >
            <Text
              style={{
                fontSize: 8,
                color: "#FFFFFF",
                fontWeight: "600",
              }}
            >
              已抠图
            </Text>
          </View>
        )}

        {/* 🌈 使用新的渐变背景组件显示图片 */}
        <GradientImageBackground
          item={item}
          displayImageUrl={displayImageUrl}
          hasProcessedImage={hasProcessedImage}
          style={{
            width: "100%",
            height: 120,
            borderRadius: 8,
            overflow: "hidden",
            marginBottom: 8,
            borderWidth: currentIsSelected ? 2 : 0,
            borderColor: currentIsSelected ? selectionColor : "transparent",
          }}
          imageStyle={{}}
        >
          {/* 如果没有图片，显示颜色占位符 */}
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
                  borderRadius: 20,
                  padding: 8,
                }}
              >
                <Text style={{ fontSize: 20, color: "#111827" }}>衣</Text>
              </View>
            </View>
          )}
        </GradientImageBackground>

        <Text
          style={{
            fontSize: 14,
            fontWeight: "600",
            color: currentIsSelected ? selectionColor : "#111827",
            textAlign: "center",
            marginBottom: 2,
          }}
          numberOfLines={2}
        >
          {item.name || "未命名"}
        </Text>
        <Text
          style={{
            fontSize: 12,
            color: currentIsSelected
              ? isOrganizeMode
                ? "#7C3AED"
                : "#D97706"
              : "#6B7280",
            textAlign: "center",
          }}
          numberOfLines={1}
        >
          {item.brand || "未知品牌"}
        </Text>

        {/* 搭配模式提示 */}
        {isOutfitMode && (
          <View
            style={{
              marginTop: 6,
              paddingVertical: 2,
              paddingHorizontal: 8,
              borderRadius: 10,
              backgroundColor: currentIsSelected ? selectionColor : "#F3F4F6",
              alignSelf: "center",
            }}
          >
            <Text
              style={{
                fontSize: 10,
                color: currentIsSelected ? "#FFFFFF" : "#9CA3AF",
                textAlign: "center",
                fontWeight: "500",
              }}
            >
              {currentIsSelected ? "已选择" : "点击选择"}
            </Text>
          </View>
        )}

        {/* 整理模式提示 */}
        {isOrganizeMode && (
          <View
            style={{
              marginTop: 6,
              paddingVertical: 2,
              paddingHorizontal: 8,
              borderRadius: 10,
              backgroundColor: currentIsSelected ? selectionColor : "#F3F4F6",
              alignSelf: "center",
            }}
          >
            <Text
              style={{
                fontSize: 10,
                color: currentIsSelected ? "#FFFFFF" : "#9CA3AF",
                textAlign: "center",
                fontWeight: "500",
              }}
            >
              {currentIsSelected ? "已选中" : "点击选择"}
            </Text>
          </View>
        )}

        {/* 正常模式提示 */}
        {!isOutfitMode && !isOrganizeMode && onItemPress && (
          <View
            style={{
              marginTop: 6,
              paddingVertical: 4,
              paddingHorizontal: 8,
              borderRadius: 10,
              backgroundColor: "#3B82F6",
              alignSelf: "center",
            }}
          >
            <Text
              style={{
                fontSize: 11,
                color: "#FFFFFF",
                textAlign: "center",
                fontWeight: "700",
                letterSpacing: 0.5,
              }}
            >
              {item.item_number || "N/A"}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}
