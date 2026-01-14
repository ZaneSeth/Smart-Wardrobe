import React from "react";
import { View, Text } from "react-native";

export function AIAnalysis({ results }) {
  if (!results.classification) return null;

  return (
    <View
      style={{
        backgroundColor: "#F9FAFB",
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
      }}
    >
      <Text
        style={{
          fontSize: 14,
          fontWeight: "600",
          color: "#374151",
          marginBottom: 12,
        }}
      >
        AI 分析结果
      </Text>

      {results.classification.category && (
        <Text
          style={{
            fontSize: 13,
            color: "#6B7280",
            marginBottom: 4,
          }}
        >
          衣物类型: {results.classification.category}
        </Text>
      )}

      {results.colors?.dominant_color && (
        <Text
          style={{
            fontSize: 13,
            color: "#6B7280",
            marginBottom: 4,
          }}
        >
          主要颜色:{" "}
          {typeof results.colors.dominant_color === "object"
            ? results.colors.dominant_color.name || "未知"
            : results.colors.dominant_color}
        </Text>
      )}

      {results.classification.attributes?.style && (
        <Text
          style={{
            fontSize: 13,
            color: "#6B7280",
            marginBottom: 4,
          }}
        >
          风格: {results.classification.attributes.style}
        </Text>
      )}

      {results.classification.attributes?.season && (
        <Text
          style={{
            fontSize: 13,
            color: "#6B7280",
            marginBottom: 4,
          }}
        >
          适用季节: {results.classification.attributes.season}
        </Text>
      )}

      {results.classification.description && (
        <View style={{ marginTop: 8 }}>
          <Text
            style={{
              fontSize: 12,
              fontWeight: "500",
              color: "#374151",
              marginBottom: 4,
            }}
          >
            描述:
          </Text>
          <Text
            style={{
              fontSize: 12,
              color: "#6B7280",
              lineHeight: 16,
            }}
          >
            {results.classification.description}
          </Text>
        </View>
      )}
    </View>
  );
}
