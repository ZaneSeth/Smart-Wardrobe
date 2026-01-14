import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { ArrowLeft } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";

export function SelectStep({ onCameraPress, onLibraryPress }) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#F9FAFB",
      }}
    >
      {/* 返回按钮 */}
      <View
        style={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 20,
          paddingBottom: 16,
          flexDirection: "row",
          justifyContent: "flex-start",
        }}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={{
            padding: 8,
            backgroundColor: "#FFFFFF",
            borderRadius: 12,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.15,
            shadowRadius: 8,
            elevation: 4,
          }}
        >
          <ArrowLeft size={20} color="#374151" />
        </TouchableOpacity>
      </View>

      {/* 内容区域 */}
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 40,
          marginTop: -50,
        }}
      >
        <Animated.View entering={FadeInDown} style={{ width: "100%" }}>
          <Text
            style={{
              fontSize: 28,
              fontWeight: "bold",
              color: "#111827",
              marginBottom: 16,
              textAlign: "center",
            }}
          >
            添加新衣物
          </Text>
          <Text
            style={{
              fontSize: 16,
              color: "#6B7280",
              marginBottom: 40,
              textAlign: "center",
            }}
          >
            选择录入方式，AI将自动处理图片
          </Text>

          {/* 🎯 主按钮：从相册选择（黄色） */}
          <TouchableOpacity
            style={{
              backgroundColor: "#F59E0B",
              paddingVertical: 24,
              paddingHorizontal: 32,
              borderRadius: 16,
              alignItems: "center",
              marginBottom: 20,
              width: "100%",
              shadowColor: "#F59E0B",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 8,
            }}
            onPress={onLibraryPress}
          >
            <Text style={{ fontSize: 20, fontWeight: "700", color: "#FFFFFF" }}>
              从相册选择
            </Text>
            <Text style={{ fontSize: 14, color: "#FEF3C7", marginTop: 4 }}>
              单选或批量导入
            </Text>
          </TouchableOpacity>

          {/* 次要按钮：拍照（白色） */}
          <TouchableOpacity
            style={{
              backgroundColor: "#FFFFFF",
              paddingVertical: 24,
              paddingHorizontal: 32,
              borderRadius: 16,
              alignItems: "center",
              borderWidth: 2,
              borderColor: "#E5E7EB",
              width: "100%",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 4,
            }}
            onPress={onCameraPress}
          >
            <Text style={{ fontSize: 20, fontWeight: "700", color: "#374151" }}>
              拍照
            </Text>
            <Text style={{ fontSize: 14, color: "#9CA3AF", marginTop: 4 }}>
              智能识别衣物信息
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
}
