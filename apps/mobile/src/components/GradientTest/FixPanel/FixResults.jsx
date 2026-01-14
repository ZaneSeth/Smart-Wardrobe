import React from "react";
import { View, Text } from "react-native";

export function FixResults({ fixResults }) {
  if (!fixResults) return null;

  return (
    <View
      style={{
        backgroundColor: fixResults.fixed > 0 ? "#ECFDF5" : "#FEF2F2",
        borderRadius: 8,
        padding: 12,
        marginBottom: 12,
        borderLeftWidth: 3,
        borderLeftColor: fixResults.fixed > 0 ? "#10B981" : "#EF4444",
      }}
    >
      <Text
        style={{
          fontSize: 12,
          fontWeight: "600",
          color: fixResults.fixed > 0 ? "#065F46" : "#991B1B",
          marginBottom: 4,
        }}
      >
        {fixResults.fixed > 0 ? "✅ 修复成功!" : "⚠️ 修复结果"}
      </Text>
      <Text
        style={{
          fontSize: 11,
          color: fixResults.fixed > 0 ? "#065F46" : "#991B1B",
        }}
      >
        {fixResults.message}
      </Text>
      {fixResults.results && fixResults.results.length > 0 && (
        <View style={{ marginTop: 8 }}>
          <Text
            style={{
              fontSize: 10,
              fontWeight: "500",
              color: "#374151",
              marginBottom: 4,
            }}
          >
            详细结果:
          </Text>
          {fixResults.results.slice(0, 3).map((result, index) => (
            <Text
              key={index}
              style={{
                fontSize: 9,
                color: result.success ? "#065F46" : "#991B1B",
                marginBottom: 2,
              }}
            >
              • {result.name}: {result.success ? "成功" : result.reason}
            </Text>
          ))}
          {fixResults.results.length > 3 && (
            <Text style={{ fontSize: 9, color: "#6B7280" }}>
              ...以及 {fixResults.results.length - 3} 个更多结果
            </Text>
          )}
        </View>
      )}
    </View>
  );
}
