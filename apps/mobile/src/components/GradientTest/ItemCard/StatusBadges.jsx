import React from "react";
import { View, Text } from "react-native";

export function StatusBadges({ item }) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "center",
        flexWrap: "wrap",
      }}
    >
      {item.processed_image_url && (
        <View
          style={{
            backgroundColor: "#10B981",
            borderRadius: 4,
            paddingHorizontal: 6,
            paddingVertical: 2,
            marginHorizontal: 2,
            marginVertical: 2,
          }}
        >
          <Text
            style={{
              fontSize: 8,
              color: "#FFFFFF",
              fontWeight: "500",
            }}
          >
            已抠图
          </Text>
        </View>
      )}
      {item.background_removal_applied && (
        <View
          style={{
            backgroundColor: "#3B82F6",
            borderRadius: 4,
            paddingHorizontal: 6,
            paddingVertical: 2,
            marginHorizontal: 2,
            marginVertical: 2,
          }}
        >
          <Text
            style={{
              fontSize: 8,
              color: "#FFFFFF",
              fontWeight: "500",
            }}
          >
            背景移除
          </Text>
        </View>
      )}
    </View>
  );
}
