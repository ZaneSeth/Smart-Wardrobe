import React from "react";
import { View, Text } from "react-native";

export function EmptyState() {
  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 20,
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
      }}
    >
      <Text
        style={{
          fontSize: 16,
          color: "#9CA3AF",
          textAlign: "center",
        }}
      >
        没有找到抠图衣物
      </Text>
      <Text
        style={{
          fontSize: 14,
          color: "#9CA3AF",
          textAlign: "center",
          marginTop: 8,
        }}
      >
        请先上传一些衣物并进行背景移除处理
      </Text>
    </View>
  );
}
