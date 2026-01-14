import React from "react";
import { View, Text, ScrollView } from "react-native";
import { Image } from "expo-image";

export function ImageComparison({ imageUri, results }) {
  return (
    <View style={{ marginBottom: 24 }}>
      <Text
        style={{
          fontSize: 16,
          fontWeight: "600",
          color: "#111827",
          marginBottom: 12,
        }}
      >
        图片对比
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginBottom: 16 }}
        contentContainerStyle={{ paddingHorizontal: 4 }}
      >
        {imageUri && (
          <View style={{ marginRight: 16 }}>
            <Text
              style={{
                fontSize: 12,
                fontWeight: "500",
                color: "#6B7280",
                marginBottom: 8,
                textAlign: "center",
              }}
            >
              原始图片
            </Text>
            <View
              style={{
                width: 150,
                height: 150,
                borderRadius: 12,
                overflow: "hidden",
                backgroundColor: "#F3F4F6",
              }}
            >
              <Image
                source={{ uri: imageUri }}
                style={{ width: "100%", height: "100%" }}
                contentFit="cover"
                transition={200}
              />
            </View>
          </View>
        )}

        {results.processedImage && results.processedImage !== imageUri && (
          <View style={{ marginRight: 16 }}>
            <Text
              style={{
                fontSize: 12,
                fontWeight: "500",
                color: "#6B7280",
                marginBottom: 8,
                textAlign: "center",
              }}
            >
              处理后
            </Text>
            <View
              style={{
                width: 150,
                height: 150,
                borderRadius: 12,
                overflow: "hidden",
                backgroundColor: "#F3F4F6",
              }}
            >
              <Image
                source={{ uri: results.processedImage }}
                style={{ width: "100%", height: "100%" }}
                contentFit="cover"
                transition={200}
              />
            </View>
          </View>
        )}

        {results.segmentationMask && (
          <View style={{ marginRight: 16 }}>
            <Text
              style={{
                fontSize: 12,
                fontWeight: "500",
                color: "#6B7280",
                marginBottom: 8,
                textAlign: "center",
              }}
            >
              抠图蒙版
            </Text>
            <View
              style={{
                width: 150,
                height: 150,
                borderRadius: 12,
                overflow: "hidden",
                backgroundColor: "#F3F4F6",
              }}
            >
              <Image
                source={{ uri: results.segmentationMask }}
                style={{ width: "100%", height: "100%" }}
                contentFit="cover"
                transition={200}
              />
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
