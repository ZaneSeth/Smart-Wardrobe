import React from "react";
import { View, Text } from "react-native";

export function TestHeader() {
  return (
    <View
      style={{
        padding: 20,
        backgroundColor: "#FFFFFF",
        borderBottomWidth: 1,
        borderBottomColor: "#E5E7EB",
      }}
    >
      <Text
        style={{
          fontSize: 24,
          fontWeight: "bold",
          color: "#111827",
          textAlign: "center",
        }}
      >
        🌈 渐变背景测试
      </Text>
      <Text
        style={{
          fontSize: 14,
          color: "#6B7280",
          textAlign: "center",
          marginTop: 4,
        }}
      >
        测试抠图衣物的渐变背景效果
      </Text>
    </View>
  );
}
