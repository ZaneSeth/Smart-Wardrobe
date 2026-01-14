import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

export function LibraryOptionsStep({
  onSingleSelectPress,
  onMultiSelectPress,
  onBack,
  insets,
}) {
  return (
    <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      {/* Content */}
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 40,
        }}
      >
        <Animated.View entering={FadeInDown} style={{ width: "100%" }}>
          <Text
            style={{
              fontSize: 24,
              fontWeight: "bold",
              color: "#111827",
              marginBottom: 16,
              textAlign: "center",
            }}
          >
            选择相册模式
          </Text>
          <Text
            style={{
              fontSize: 16,
              color: "#6B7280",
              marginBottom: 40,
              textAlign: "center",
            }}
          >
            选择单张图片精细处理，或批量导入快速录入
          </Text>

          <TouchableOpacity
            style={{
              backgroundColor: "#3B82F6",
              paddingVertical: 24,
              paddingHorizontal: 32,
              borderRadius: 16,
              alignItems: "center",
              marginBottom: 20,
              width: "100%",
              shadowColor: "#3B82F6",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 8,
            }}
            onPress={onSingleSelectPress}
          >
            <Text style={{ fontSize: 20, fontWeight: "700", color: "#FFFFFF" }}>
              单选模式
            </Text>
            <Text style={{ fontSize: 14, color: "#DBEAFE", marginTop: 4 }}>
              选择单张图片，完善详细信息
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              backgroundColor: "#EC4899",
              paddingVertical: 24,
              paddingHorizontal: 32,
              borderRadius: 16,
              alignItems: "center",
              width: "100%",
              shadowColor: "#EC4899",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 8,
            }}
            onPress={onMultiSelectPress}
          >
            <Text style={{ fontSize: 20, fontWeight: "700", color: "#FFFFFF" }}>
              批量模式
            </Text>
            <Text style={{ fontSize: 14, color: "#FDF2F8", marginTop: 4 }}>
              选择多张图片，可稍后完善
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
}
