import React from "react";
import { View, Text } from "react-native";
import { Image } from "expo-image";
import { GradientImageBackground } from "@/components/Wardrobe/GradientImageBackground";

export function ImageComparison({
  item,
  displayUrl,
  hasProcessedImage,
  onImageLoad,
  onImageError,
}) {
  return (
    <View style={{ flexDirection: "row", marginBottom: 12 }}>
      {/* 使用渐变背景组件 */}
      <View style={{ flex: 1, marginRight: 8 }}>
        <Text
          style={{
            fontSize: 12,
            color: "#6B7280",
            marginBottom: 4,
            textAlign: "center",
          }}
        >
          渐变背景版本
        </Text>
        <GradientImageBackground
          item={item}
          displayImageUrl={displayUrl}
          hasProcessedImage={hasProcessedImage}
          style={{
            height: 120,
            borderRadius: 8,
            overflow: "hidden",
            borderWidth: 1,
            borderColor: "#E5E7EB",
          }}
          imageStyle={{}}
        />
      </View>

      {/* 普通图片显示对比 */}
      <View style={{ flex: 1, marginLeft: 8 }}>
        <Text
          style={{
            fontSize: 12,
            color: "#6B7280",
            marginBottom: 4,
            textAlign: "center",
          }}
        >
          普通显示版本
        </Text>
        <View
          style={{
            height: 120,
            borderRadius: 8,
            overflow: "hidden",
            borderWidth: 1,
            borderColor: "#E5E7EB",
            backgroundColor: "#F3F4F6",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {displayUrl ? (
            <Image
              source={{ uri: displayUrl }}
              style={{ width: "100%", height: "100%" }}
              contentFit="contain"
              transition={200}
              onLoad={onImageLoad}
              onError={onImageError}
            />
          ) : (
            <Text style={{ fontSize: 12, color: "#9CA3AF" }}>无图片</Text>
          )}
        </View>
      </View>
    </View>
  );
}
