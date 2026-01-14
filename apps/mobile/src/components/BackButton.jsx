import React from "react";
import { TouchableOpacity } from "react-native";
import { ArrowLeft } from "lucide-react-native";

// 统一的带阴影返回按钮组件
export function BackButton({ onPress, style, iconSize = 20 }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        {
          padding: 8,
          backgroundColor: "#FFFFFF",
          borderRadius: 12,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.15,
          shadowRadius: 8,
          elevation: 4,
        },
        style,
      ]}
    >
      <ArrowLeft size={iconSize} color="#374151" />
    </TouchableOpacity>
  );
}

export default BackButton;
