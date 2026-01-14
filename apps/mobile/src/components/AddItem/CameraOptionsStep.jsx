import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

export function CameraOptionsStep({
  onSingleItemPress,
  onBatchItemPress,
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
            选择拍照模式
          </Text>
          <Text
            style={{
              fontSize: 16,
              color: "#6B7280",
              marginBottom: 40,
              textAlign: "center",
            }}
          >
            根据需要选择合适的录入方式
          </Text>

          <TouchableOpacity
            style={{
              backgroundColor: "#10B981",
              paddingVertical: 24,
              paddingHorizontal: 32,
              borderRadius: 16,
              alignItems: "center",
              marginBottom: 20,
              width: "100%",
              shadowColor: "#10B981",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 8,
            }}
            onPress={onSingleItemPress}
          >
            <Text style={{ fontSize: 20, fontWeight: "700", color: "#FFFFFF" }}>
              单品收纳
            </Text>
            <Text style={{ fontSize: 14, color: "#D1FAE5", marginTop: 4 }}>
              拍摄单件衣物，完善详细信息
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              backgroundColor: "#8B5CF6",
              paddingVertical: 24,
              paddingHorizontal: 32,
              borderRadius: 16,
              alignItems: "center",
              width: "100%",
              shadowColor: "#8B5CF6",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 8,
            }}
            onPress={onBatchItemPress}
          >
            <Text style={{ fontSize: 20, fontWeight: "700", color: "#FFFFFF" }}>
              批量收纳
            </Text>
            <Text style={{ fontSize: 14, color: "#E0E7FF", marginTop: 4 }}>
              连续拍照，快速录入多件
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
}
