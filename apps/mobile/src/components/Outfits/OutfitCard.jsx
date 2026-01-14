import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Image } from "expo-image";
import Animated, { FadeInDown } from "react-native-reanimated";

export function OutfitCard({ outfit, color1, index, onPress, onDelete }) {
  // 获取搭配中的第一件衣物作为预览图
  const getPreviewImage = () => {
    if (!outfit.items || outfit.items.length === 0) {
      return null;
    }

    // 按优先级排序：上装 > 下装 > 其他
    const sortedItems = [...outfit.items].sort((a, b) => {
      // 这里可以根据实际需要调整优先级逻辑
      return a.id - b.id;
    });

    return sortedItems[0];
  };

  const previewItem = getPreviewImage();
  const itemCount = outfit.items?.length || outfit.item_count || 0;

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 50)}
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
          borderColor: color1 + "30",
        }}
        onPress={onPress}
      >
        {/* 搭配编号标签 */}
        <View
          style={{
            position: "absolute",
            top: 6,
            right: 6,
            backgroundColor: color1,
            borderRadius: 12,
            minWidth: 32,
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
            {outfit.name}
          </Text>
        </View>

        {/* 衣物数量标签 */}
        <View
          style={{
            position: "absolute",
            top: 6,
            left: 6,
            backgroundColor: "rgba(0,0,0,0.6)",
            borderRadius: 10,
            minWidth: 24,
            height: 16,
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1,
            paddingHorizontal: 4,
          }}
        >
          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 9,
              fontWeight: "600",
            }}
          >
            {itemCount}件
          </Text>
        </View>

        {/* 搭配预览图片 */}
        <View
          style={{
            height: 100,
            borderRadius: 8,
            overflow: "hidden",
            backgroundColor: "#F3F4F6",
            marginBottom: 8,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {previewItem?.image_url ? (
            <Image
              source={{ uri: previewItem.image_url }}
              style={{ width: "100%", height: "100%" }}
              contentFit="cover"
              transition={200}
            />
          ) : (
            <View
              style={{
                width: "100%",
                height: "100%",
                backgroundColor: color1 + "20",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <View
                style={{
                  backgroundColor: "rgba(255,255,255,0.9)",
                  borderRadius: 20,
                  padding: 12,
                }}
              >
                <Text style={{ fontSize: 20, color: "#111827" }}>👔</Text>
              </View>
            </View>
          )}
        </View>

        {/* 搭配编号 */}
        <Text
          style={{
            fontSize: 12,
            fontWeight: "700",
            color: "#111827",
            textAlign: "center",
            marginBottom: 4,
          }}
          numberOfLines={1}
        >
          {outfit.name}
        </Text>

        {/* 搭配描述 */}
        {outfit.description && (
          <Text
            style={{
              fontSize: 9,
              color: "#6B7280",
              textAlign: "center",
              marginBottom: 8,
            }}
            numberOfLines={2}
          >
            {outfit.description.split(" - ")[0]} {/* 只显示分类部分 */}
          </Text>
        )}

        {/* 搭配标识 */}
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
            🎯 搭配
          </Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}
