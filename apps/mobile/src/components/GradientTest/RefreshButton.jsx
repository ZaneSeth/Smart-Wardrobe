import React from "react";
import { TouchableOpacity, Text } from "react-native";

export function RefreshButton({ onRefresh }) {
  return (
    <TouchableOpacity
      style={{
        backgroundColor: "#3B82F6",
        borderRadius: 12,
        padding: 16,
        alignItems: "center",
        marginTop: 20,
      }}
      onPress={onRefresh}
    >
      <Text
        style={{
          fontSize: 16,
          fontWeight: "600",
          color: "#FFFFFF",
        }}
      >
        🔄 重新加载测试数据
      </Text>
    </TouchableOpacity>
  );
}
