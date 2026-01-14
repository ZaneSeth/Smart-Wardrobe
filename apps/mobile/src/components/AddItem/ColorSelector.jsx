import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Check } from "lucide-react-native";
import { colors } from "./constants";

export function ColorSelector({ selectedColor, onColorSelect, showAIBadge }) {
  // 如果有AI识别的颜色，只显示该颜色
  const displayColors =
    showAIBadge && selectedColor
      ? colors.filter((color) => color.name === selectedColor)
      : colors;

  return (
    <View style={{ marginBottom: 20 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginBottom: 8,
        }}
      >
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: "#111827",
          }}
        >
          颜色
        </Text>
        {showAIBadge && (
          <Text style={{ fontSize: 12, color: "#10B981", marginLeft: 8 }}>
            ✨ AI识别
          </Text>
        )}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {displayColors.map((color) => (
          <TouchableOpacity
            key={color.name}
            style={{
              width: 50,
              height: 50,
              borderRadius: 25,
              backgroundColor: color.value,
              borderWidth: selectedColor === color.name ? 3 : 1,
              borderColor: selectedColor === color.name ? "#F59E0B" : "#E5E7EB",
              justifyContent: "center",
              alignItems: "center",
            }}
            onPress={() => onColorSelect(color.name)}
          >
            {selectedColor === color.name && (
              <Check
                size={20}
                color={color.name === "白色" ? "#374151" : "#FFFFFF"}
              />
            )}
          </TouchableOpacity>
        ))}
      </View>
      {showAIBadge && selectedColor && (
        <Text style={{ fontSize: 14, color: "#6B7280", marginTop: 8 }}>
          AI识别颜色：{selectedColor}
        </Text>
      )}
    </View>
  );
}
