import React from "react";
import { View, Text } from "react-native";

export function TestStats({ itemCount }) {
  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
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
          fontWeight: "600",
          color: "#111827",
          marginBottom: 8,
        }}
      >
        📊 测试统计
      </Text>
      <Text style={{ fontSize: 14, color: "#6B7280", marginBottom: 4 }}>
        找到抠图衣物：{itemCount} 件
      </Text>
      <Text style={{ fontSize: 12, color: "#9CA3AF" }}>
        应该显示智能渐变背景
      </Text>
    </View>
  );
}
