import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { ImageIcon, Sparkles } from "lucide-react-native";

/**
 * 处理模式选择器 - 原图保存 vs 更换背景
 */
export function ProcessingModeSelector({ mode, onModeChange }) {
  // 🔧 修复：确保 mode 是字符串
  const currentMode = typeof mode === "string" ? mode : "original";

  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        borderWidth: 1,
        borderColor: "#E5E7EB",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          gap: 12,
        }}
      >
        {/* 原图保存 */}
        <TouchableOpacity
          style={{
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: currentMode === "original" ? "#3B82F6" : "#F3F4F6",
            borderRadius: 10,
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderWidth: 2,
            borderColor: currentMode === "original" ? "#3B82F6" : "#E5E7EB",
          }}
          onPress={() => onModeChange && onModeChange("original")}
          activeOpacity={0.7}
        >
          <ImageIcon
            size={20}
            color={currentMode === "original" ? "#FFFFFF" : "#6B7280"}
            strokeWidth={2}
          />
          <Text
            style={{
              marginLeft: 8,
              fontSize: 15,
              fontWeight: "600",
              color: currentMode === "original" ? "#FFFFFF" : "#6B7280",
            }}
          >
            原图保存
          </Text>
        </TouchableOpacity>

        {/* 更换背景 */}
        <TouchableOpacity
          style={{
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor:
              currentMode === "background" ? "#8B5CF6" : "#F3F4F6",
            borderRadius: 10,
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderWidth: 2,
            borderColor: currentMode === "background" ? "#8B5CF6" : "#E5E7EB",
          }}
          onPress={() => onModeChange && onModeChange("background")}
          activeOpacity={0.7}
        >
          <Sparkles
            size={20}
            color={currentMode === "background" ? "#FFFFFF" : "#6B7280"}
            strokeWidth={2}
          />
          <Text
            style={{
              marginLeft: 8,
              fontSize: 15,
              fontWeight: "600",
              color: currentMode === "background" ? "#FFFFFF" : "#6B7280",
            }}
          >
            更换背景
          </Text>
        </TouchableOpacity>
      </View>

      {/* 模式说明 */}
      <View
        style={{
          marginTop: 12,
          paddingTop: 12,
          borderTopWidth: 1,
          borderTopColor: "#E5E7EB",
        }}
      >
        {currentMode === "original" ? (
          <Text
            style={{
              fontSize: 13,
              color: "#6B7280",
              lineHeight: 18,
            }}
          >
            📸 直接保存原图，快速识别衣物信息
          </Text>
        ) : (
          <Text
            style={{
              fontSize: 13,
              color: "#6B7280",
              lineHeight: 18,
            }}
          >
            ✨ AI 智能抠图并更换纯色背景（需要更多时间）
          </Text>
        )}
      </View>
    </View>
  );
}
