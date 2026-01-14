import React from "react";
import { View, Text, TouchableOpacity } from "react-native";

export function EmptyOutfitCard({ color1, prefix = "D" }) {
  return (
    <View
      style={{
        width: 120,
        marginRight: 12,
      }}
    >
      <TouchableOpacity
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 12,
          padding: 8,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 6,
          elevation: 3,
          borderWidth: 2,
          borderColor: color1 + "30",
        }}
        disabled
      >
        {/* 数量标签 */}
        <View
          style={{
            position: "absolute",
            top: 6,
            right: 6,
            backgroundColor: "#E5E7EB",
            borderRadius: 12,
            minWidth: 36,
            height: 20,
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1,
            paddingHorizontal: 6,
          }}
        >
          <Text
            style={{
              color: "#6B7280",
              fontSize: 10,
              fontWeight: "bold",
              letterSpacing: 0.5,
            }}
          >
            0件
          </Text>
        </View>

        {/* 圆圈图案 */}
        <View
          style={{
            height: 100,
            borderRadius: 8,
            backgroundColor: "#F3F4F6",
            marginBottom: 8,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <View
            style={{
              width: 50,
              height: 50,
              borderRadius: 25,
              backgroundColor: color1 + "30",
              justifyContent: "center",
              alignItems: "center",
              borderWidth: 2,
              borderColor: color1 + "50",
            }}
          >
            <View
              style={{
                width: 20,
                height: 20,
                borderRadius: 10,
                backgroundColor: color1,
              }}
            />
          </View>
        </View>

        {/* 底部按钮区域 */}
        <View
          style={{
            alignItems: "center",
            paddingTop: 8,
            borderTopWidth: 1,
            borderTopColor: "#F3F4F6",
          }}
        >
          <View
            style={{
              backgroundColor: color1,
              borderRadius: 4,
              paddingHorizontal: 12,
              paddingVertical: 4,
            }}
          >
            <Text
              style={{
                fontSize: 10,
                color: "#FFFFFF",
                fontWeight: "600",
              }}
            >
              {prefix}01
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
}
