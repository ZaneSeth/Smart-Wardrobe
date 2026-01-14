import React from "react";
import { View, Text } from "react-native";

export function ColorPalette({ colors }) {
  if (!colors?.color_palette?.length) return null;

  return (
    <View style={{ marginBottom: 16 }}>
      <Text
        style={{
          fontSize: 14,
          fontWeight: "600",
          color: "#374151",
          marginBottom: 8,
        }}
      >
        颜色调色板
      </Text>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        {colors.color_palette.slice(0, 5).map((color, index) => (
          <View
            key={index}
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "#F3F4F6",
              borderRadius: 8,
              padding: 8,
            }}
          >
            <View
              style={{
                width: 16,
                height: 16,
                borderRadius: 8,
                backgroundColor: color.hex || "#808080",
                marginRight: 6,
                borderWidth: 1,
                borderColor: "#E5E7EB",
              }}
            />
            <Text
              style={{
                fontSize: 12,
                color: "#374151",
              }}
            >
              {color.name || color.hex}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
