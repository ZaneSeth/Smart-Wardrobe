import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Plus } from "lucide-react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

export function EmptyState({ onPickImages }) {
  return (
    <Animated.View entering={FadeInDown}>
      <TouchableOpacity
        style={{
          borderWidth: 2,
          borderColor: "#D1D5DB",
          borderStyle: "dashed",
          borderRadius: 16,
          paddingVertical: 60,
          paddingHorizontal: 40,
          alignItems: "center",
          backgroundColor: "#FFFFFF",
        }}
        onPress={onPickImages}
      >
        <View
          style={{
            backgroundColor: "#F3F4F6",
            borderRadius: 30,
            padding: 20,
            marginBottom: 16,
          }}
        >
          <Plus size={40} color="#6B7280" />
        </View>
        <Text
          style={{
            fontSize: 18,
            fontWeight: "600",
            color: "#111827",
            marginBottom: 8,
          }}
        >
          选择多张图片
        </Text>
        <Text
          style={{
            fontSize: 14,
            color: "#6B7280",
            textAlign: "center",
            lineHeight: 20,
          }}
        >
          支持一次选择多张图片{"\n"}AI会自动识别并录入衣物信息
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}
