import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

export function ClothingSelectionButton({
  onPress,
  selectedCount,
  disabled = false,
}) {
  // 🔥 根据选择状态决定样式
  const hasSelection = selectedCount > 0;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={{
        backgroundColor: disabled
          ? "rgba(229, 231, 235, 0.3)"
          : hasSelection
            ? "rgba(59, 130, 246, 0.15)" // 🔥 选择后使用蓝色背景
            : "rgba(255, 255, 255, 0.3)",
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 12,
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 2,
        borderColor: disabled
          ? "rgba(209, 213, 219, 0.4)"
          : hasSelection
            ? "#3B82F6" // 🔥 选择后使用实心蓝色边框
            : "rgba(255, 255, 255, 0.5)",
        borderStyle: hasSelection ? "solid" : "dashed", // 🔥 选择后改为实线
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: disabled ? 0.05 : hasSelection ? 0.15 : 0.1, // 🔥 选择后增强阴影
        shadowRadius: 4,
        elevation: disabled ? 1 : hasSelection ? 3 : 2, // 🔥 选择后提升层级
        height: 60,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <View style={{ flexDirection: "column", alignItems: "center" }}>
        <Text
          style={{
            fontSize: 14,
            fontWeight: "700",
            color: disabled
              ? "#9CA3AF"
              : hasSelection
                ? "#3B82F6" // 🔥 选择后文字变蓝色
                : "#FFFFFF",
          }}
        >
          选择服装
        </Text>
        {selectedCount > 0 && (
          <Text
            style={{
              fontSize: 11,
              color: "#3B82F6", // 🔥 数量标签蓝色
              fontWeight: "600",
              marginTop: 2,
            }}
          >
            ({selectedCount}件)
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}
