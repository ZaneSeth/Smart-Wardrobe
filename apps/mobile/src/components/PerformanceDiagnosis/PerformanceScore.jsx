import React from "react";
import { View, Text } from "react-native";

export const PerformanceScore = ({ overallScore }) => {
  const radius = 50;
  const strokeWidth = 8;

  const getScoreColor = () => {
    if (overallScore >= 80) return "#10B981";
    if (overallScore >= 60) return "#F59E0B";
    return "#EF4444";
  };

  const getScoreText = () => {
    if (overallScore >= 80) return "优秀";
    if (overallScore >= 60) return "良好";
    return "需要优化";
  };

  return (
    <View style={{ alignItems: "center", marginVertical: 20 }}>
      <View style={{ position: "relative" }}>
        {/* SVG 圆环不支持 RN，用简化版本 */}
        <View
          style={{
            width: radius * 2,
            height: radius * 2,
            borderRadius: radius,
            borderWidth: strokeWidth,
            borderColor: "#E5E7EB",
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "#F9FAFB",
          }}
        >
          <View style={{ alignItems: "center" }}>
            <Text
              style={{
                fontSize: 24,
                fontWeight: "700",
                color: getScoreColor(),
              }}
            >
              {overallScore}
            </Text>
            <Text style={{ fontSize: 12, color: "#6B7280", marginTop: -2 }}>
              {getScoreText()}
            </Text>
          </View>
        </View>
        {/* 进度指示器 */}
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: radius * 2,
            height: radius * 2,
            borderRadius: radius,
            borderWidth: strokeWidth,
            borderColor: getScoreColor(),
            borderRightColor: "transparent",
            borderBottomColor:
              overallScore > 25 ? getScoreColor() : "transparent",
            borderLeftColor:
              overallScore > 50 ? getScoreColor() : "transparent",
            borderTopColor: overallScore > 75 ? getScoreColor() : "transparent",
            transform: [{ rotate: "-90deg" }],
          }}
        />
      </View>

      <Text
        style={{
          fontSize: 16,
          fontWeight: "600",
          marginTop: 8,
          color: "#1F2937",
        }}
      >
        整体性能评分
      </Text>
      <Text
        style={{
          fontSize: 12,
          color: "#6B7280",
          textAlign: "center",
          marginTop: 4,
        }}
      >
        基于 6 项核心性能指标评估
      </Text>
    </View>
  );
};
