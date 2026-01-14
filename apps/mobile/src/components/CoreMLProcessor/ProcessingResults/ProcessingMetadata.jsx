import React from "react";
import { View, Text } from "react-native";

export function ProcessingMetadata({ results }) {
  return (
    <View
      style={{
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: "#E5E7EB",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <Text style={{ fontSize: 11, color: "#9CA3AF" }}>
          置信度: {Math.round((results.confidence || 0) * 100)}%
        </Text>
        <Text style={{ fontSize: 11, color: "#9CA3AF" }}>
          处理时间: {results.processingTime || 0}ms
        </Text>
      </View>
    </View>
  );
}
