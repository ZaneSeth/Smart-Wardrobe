import React from "react";
import { View, Text } from "react-native";

export const PerformanceMetrics = ({ performanceMetrics }) => {
  if (!performanceMetrics) return null;

  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
      }}
    >
      <Text
        style={{
          fontSize: 16,
          fontWeight: "600",
          color: "#1F2937",
          marginBottom: 12,
        }}
      >
        🔍 诊断性能指标
      </Text>
      <Text style={{ fontSize: 12, color: "#6B7280", marginBottom: 8 }}>
        总诊断时间: {performanceMetrics.totalTime}ms
      </Text>
      {Object.entries(performanceMetrics.stages).map(([stage, time]) => (
        <Text
          key={stage}
          style={{
            fontSize: 12,
            color: "#6B7280",
            marginBottom: 4,
          }}
        >
          {stage}: {time}ms
        </Text>
      ))}
    </View>
  );
};
