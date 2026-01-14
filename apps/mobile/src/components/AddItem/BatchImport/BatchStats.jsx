import React from "react";
import { View, Text, TouchableOpacity } from "react-native";

export function BatchStats({ selectedImages, completedCount, onAddMore }) {
  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <View>
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: "#111827",
          }}
        >
          已选择 {selectedImages.length} 张图片
        </Text>
        {completedCount > 0 && (
          <Text
            style={{
              fontSize: 14,
              color: "#10B981",
              marginTop: 2,
            }}
          >
            已完成 {completedCount} 张
          </Text>
        )}
      </View>

      <TouchableOpacity
        style={{
          backgroundColor: "#8B5CF6",
          paddingVertical: 8,
          paddingHorizontal: 16,
          borderRadius: 8,
        }}
        onPress={onAddMore}
      >
        <Text
          style={{
            color: "#FFFFFF",
            fontSize: 14,
            fontWeight: "600",
          }}
        >
          添加更多
        </Text>
      </TouchableOpacity>
    </View>
  );
}
