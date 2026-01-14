import React from "react";
import { View, Text } from "react-native";

export function ItemStatus({ loadState, smartBackground, item }) {
  return (
    <View
      style={{
        backgroundColor: "#F9FAFB",
        borderRadius: 8,
        padding: 12,
        marginBottom: 8,
      }}
    >
      <Text
        style={{
          fontSize: 12,
          fontWeight: "600",
          color: "#111827",
          marginBottom: 4,
        }}
      >
        📊 图片状态分析
      </Text>

      <Text
        style={{
          fontSize: 10,
          color: "#6B7280",
          marginBottom: 2,
        }}
      >
        加载状态:{" "}
        {loadState === "loaded"
          ? "✅ 成功"
          : loadState === "error"
            ? "❌ 失败"
            : "⏳ 加载中"}
      </Text>
      <Text style={{ fontSize: 10, color: "#6B7280" }}>
        背景方案: {smartBackground.name}
      </Text>

      {/* 修复建议 */}
      {(loadState === "error" ||
        item.processed_image_url === item.image_url) && (
        <View
          style={{
            backgroundColor: "#FEF3C7",
            borderRadius: 4,
            padding: 6,
            marginTop: 6,
            borderLeftWidth: 3,
            borderLeftColor: "#F59E0B",
          }}
        >
          <Text
            style={{
              fontSize: 10,
              color: "#92400E",
              fontWeight: "500",
              marginBottom: 2,
            }}
          >
            🔧 修复建议：
          </Text>
          {item.processed_image_url === item.image_url ? (
            <Text style={{ fontSize: 9, color: "#B45309" }}>
              • 数据异常：需要重新上传或重新处理图片{"\n"}•
              原图URL丢失，建议恢复原始图片
            </Text>
          ) : (
            <Text style={{ fontSize: 9, color: "#B45309" }}>
              • 图片可能已被删除或移动{"\n"}• 检查网络连接或稍后重试
            </Text>
          )}
        </View>
      )}
    </View>
  );
}
