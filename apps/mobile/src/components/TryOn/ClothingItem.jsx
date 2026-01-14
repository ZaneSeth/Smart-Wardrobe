import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Image } from "expo-image";
import Animated, { SlideInRight } from "react-native-reanimated";

export function ClothingItem({ item, index, isSelected, onToggle }) {
  // 🎯 优先显示背景移除后的图片
  const getDisplayImageUrl = () => {
    // 1. 首先检查 processed_image_url
    if (item.processed_image_url) {
      console.log(
        `🎯 [TryOn] Using processed image for item ${item.id}:`,
        item.processed_image_url,
      );
      return item.processed_image_url;
    }

    // 2. 检查 background_removal.processed_image_url
    if (item.background_removal?.processed_image_url) {
      console.log(
        `🎯 [TryOn] Using background_removal.processed_image_url for item ${item.id}:`,
        item.background_removal.processed_image_url,
      );
      return item.background_removal.processed_image_url;
    }

    // 3. 最后使用原图
    if (item.image_url) {
      console.log(
        `📷 [TryOn] Using original image for item ${item.id}:`,
        item.image_url,
      );
      return item.image_url;
    }

    return null;
  };

  const displayImageUrl = getDisplayImageUrl();
  const hasProcessedImage =
    item.processed_image_url || item.background_removal?.processed_image_url;

  return (
    <Animated.View
      entering={SlideInRight.delay(index * 50)}
      style={{
        width: "48%",
        marginBottom: 16,
        backgroundColor: isSelected ? "#FEF3C7" : "#FFFFFF",
        borderRadius: 12,
        overflow: "hidden",
        borderWidth: 2,
        borderColor: isSelected ? "#F59E0B" : "#E5E7EB",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
      }}
    >
      <TouchableOpacity onPress={onToggle} activeOpacity={0.7}>
        {/* 🎯 添加背景移除状态指示器 */}
        {hasProcessedImage && (
          <View
            style={{
              position: "absolute",
              top: 8,
              left: 8,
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

        {displayImageUrl ? (
          <Image
            source={{ uri: displayImageUrl }}
            style={{
              width: "100%",
              height: 140,
            }}
            contentFit="cover"
            transition={200}
            onLoad={() => {
              console.log(
                `✅ [TryOn] Image loaded successfully for item ${item.id}: ${displayImageUrl}`,
              );
              if (hasProcessedImage) {
                console.log(
                  `🎯 [TryOn] Displaying processed image with background removal`,
                );
              }
            }}
            onError={(error) => {
              console.log(
                `❌ [TryOn] Image load error for item ${item.id}:`,
                error,
              );
              console.log(`URL: ${displayImageUrl}`);
              // 如果处理后的图片加载失败，可以考虑回退到原图
              if (hasProcessedImage && displayImageUrl !== item.image_url) {
                console.log(
                  `🔄 [TryOn] Processed image failed, falling back to original: ${item.image_url}`,
                );
              }
            }}
          />
        ) : (
          <View
            style={{
              width: "100%",
              height: 140,
              backgroundColor: "#F3F4F6",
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

        {isSelected && (
          <View
            style={{
              position: "absolute",
              top: 8,
              right: 8,
              backgroundColor: "#F59E0B",
              borderRadius: 50,
              width: 28,
              height: 28,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 16,
                fontWeight: "bold",
              }}
            >
              ✓
            </Text>
          </View>
        )}

        <View style={{ padding: 12 }}>
          <Text
            style={{
              fontSize: 13,
              fontWeight: "600",
              color: "#111827",
              marginBottom: 2,
            }}
            numberOfLines={1}
          >
            {item.name || "未命名"}
          </Text>
          <Text
            style={{
              fontSize: 11,
              color: "#6B7280",
            }}
          >
            {item.category_name}
          </Text>

          {/* 🎯 背景移除状态信息 */}
          {hasProcessedImage && (
            <Text
              style={{
                fontSize: 9,
                color: "#10B981",
                marginTop: 2,
                fontWeight: "500",
              }}
            >
              🎯 已处理背景移除
            </Text>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}
