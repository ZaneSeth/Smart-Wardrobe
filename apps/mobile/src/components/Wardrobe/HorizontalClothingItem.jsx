import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Image } from "expo-image";
import { Check } from "lucide-react-native";
import { getColorFromHex } from "@/utils/wardrobe/colorUtils";
import { GradientImageBackground } from "./GradientImageBackground";

export function HorizontalClothingItem({
  item,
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
    // 1. 首先检查 processed_image_url
    if (item.processed_image_url) {
      console.log(
        `🎯 [Horizontal] Using processed image for item ${item.id}:`,
        item.processed_image_url,
      );
      return item.processed_image_url;
    }

    // 2. 检查 background_removal.processed_image_url
    if (item.background_removal?.processed_image_url) {
      console.log(
        `🎯 [Horizontal] Using background_removal.processed_image_url for item ${item.id}:`,
        item.background_removal.processed_image_url,
      );
      return item.background_removal.processed_image_url;
    }

    // 3. 最后使用原图
    if (item.image_url) {
      console.log(
        `📷 [Horizontal] Using original image for item ${item.id}:`,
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
      onItemSelect(item, categoryId);
    } else if (isOrganizeMode && onOrganizeItemSelect) {
      onOrganizeItemSelect(item);
    } else if (!isOutfitMode && !isOrganizeMode && onItemPress) {
      onItemPress(item);
    }
  };

  // 确定是否可以点击
  const isClickable =
    (isOutfitMode && onItemSelect) ||
    (isOrganizeMode && onOrganizeItemSelect) ||
    (!isOutfitMode && !isOrganizeMode && onItemPress);

  return (
    <View
      key={item.id}
      style={{
        width: 120,
        height: 180, // 🔥 固定卡片高度
        marginRight: 16,
      }}
    >
      <TouchableOpacity
        style={{
          flex: 1, // 🔥 填充父容器
          backgroundColor: currentIsSelected ? selectionLightColor : "#FFFFFF",
          borderRadius: 12,
          padding: 8,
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
              top: 4,
              right: 4,
              backgroundColor: "#10B981",
              borderRadius: 8,
              paddingHorizontal: 4,
              paddingVertical: 1,
              zIndex: 1,
            }}
          >
            <Text
              style={{
                fontSize: 7,
                color: "#FFFFFF",
                fontWeight: "600",
              }}
            >
              已抠图
            </Text>
          </View>
        )}

        {/* 🌈 使用渐变背景组件显示图片 */}
        <GradientImageBackground
          item={item}
          displayImageUrl={displayImageUrl}
          hasProcessedImage={hasProcessedImage}
          contentFit="contain" // 明确指定为 contain，避免裁剪
          style={{
            width: "100%",
            height: 80, // 固定图片高度
            borderRadius: 8,
            overflow: "hidden",
            marginBottom: 6, // 减少间距
            borderWidth: currentIsSelected ? 2 : 0,
            borderColor: currentIsSelected ? selectionColor : "transparent",
            position: "relative",
            opacity: isOrganizeMode && currentIsSelected ? 0.7 : 1,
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
                opacity: isOrganizeMode && currentIsSelected ? 0.7 : 1,
              }}
            >
              <View
                style={{
                  backgroundColor: "rgba(255,255,255,0.8)",
                  borderRadius: 16,
                  padding: 6,
                }}
              >
                <Text style={{ fontSize: 14, color: "#111827" }}>衣</Text>
              </View>
            </View>
          )}

          {/* 整理模式下的选中标记 */}
          {isOrganizeMode && currentIsSelected && (
            <View
              style={{
                position: "absolute",
                top: -2,
                right: -2,
                width: 20,
                height: 20,
                backgroundColor: "#8B5CF6",
                borderRadius: 10,
                borderWidth: 2,
                borderColor: "#FFFFFF",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Check size={12} color="#FFFFFF" strokeWidth={3} />
            </View>
          )}
        </GradientImageBackground>

        {/* 🔥 文字信息容器 - 固定布局 */}
        <View style={{ flex: 1, justifyContent: "space-between" }}>
          {/* 名称 - 固定高度 */}
          <Text
            style={{
              fontSize: item.name && item.name.length > 10 ? 12 : 14, // 🔥 长文字缩小字号
              fontWeight: "600",
              color: currentIsSelected ? selectionColor : "#111827",
              textAlign: "center",
              height: 34, // 🔥 固定高度
              lineHeight: 17, // 🔥 固定行高
            }}
            numberOfLines={2}
          >
            {item.name || "未命名"}
          </Text>

          {/* 品牌 - 固定高度 */}
          <Text
            style={{
              fontSize: 11, // 稍微缩小
              color: currentIsSelected
                ? isOrganizeMode
                  ? "#7C3AED"
                  : "#D97706"
                : "#6B7280",
              textAlign: "center",
              height: 14, // 🔥 固定高度
              lineHeight: 14,
            }}
            numberOfLines={1}
          >
            {item.brand || "未知品牌"}
          </Text>

          {/* 编号显示 - 和网格显示保持一致 */}
          {!isOutfitMode && !isOrganizeMode && (
            <View
              style={{
                marginTop: 4, // 减少间距
                paddingVertical: 3,
                paddingHorizontal: 8,
                borderRadius: 10,
                backgroundColor: "#3B82F6",
                alignSelf: "center",
                height: 20, // 🔥 固定高度
              }}
            >
              <Text
                style={{
                  fontSize: 10, // 稍微缩小
                  color: "#FFFFFF",
                  textAlign: "center",
                  fontWeight: "700",
                  letterSpacing: 0.5,
                  lineHeight: 14,
                }}
                numberOfLines={1}
              >
                {item.item_number || "N/A"}
              </Text>
            </View>
          )}

          {/* 搭配模式提示 */}
          {isOutfitMode && (
            <View
              style={{
                marginTop: 4,
                paddingVertical: 2,
                paddingHorizontal: 6,
                borderRadius: 8,
                backgroundColor: currentIsSelected ? selectionColor : "#F3F4F6",
                alignSelf: "center",
                height: 18, // 🔥 固定高度
              }}
            >
              <Text
                style={{
                  fontSize: 9,
                  color: currentIsSelected ? "#FFFFFF" : "#9CA3AF",
                  textAlign: "center",
                  fontWeight: "500",
                  lineHeight: 14,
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
                marginTop: 4,
                paddingVertical: 2,
                paddingHorizontal: 6,
                borderRadius: 8,
                backgroundColor: currentIsSelected ? selectionColor : "#F3F4F6",
                alignSelf: "center",
                height: 18, // 🔥 固定高度
              }}
            >
              <Text
                style={{
                  fontSize: 9,
                  color: currentIsSelected ? "#FFFFFF" : "#9CA3AF",
                  textAlign: "center",
                  fontWeight: "500",
                  lineHeight: 14,
                }}
              >
                {currentIsSelected ? "已选中" : "点击选择"}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </View>
  );
}
