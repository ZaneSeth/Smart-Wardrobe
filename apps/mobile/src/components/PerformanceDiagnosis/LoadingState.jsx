import React from "react";
import { View, Text, ActivityIndicator } from "react-native";

export const LoadingState = () => {
  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        marginHorizontal: 16,
        marginTop: 16,
        borderRadius: 12,
        padding: 24,
        alignItems: "center",
      }}
    >
      <ActivityIndicator size="large" color="#8B5CF6" />
      <Text
        style={{
          fontSize: 16,
          color: "#6B7280",
          marginTop: 12,
          textAlign: "center",
        }}
      >
        正在运行深度性能诊断...
      </Text>
      <Text
        style={{
          fontSize: 12,
          color: "#9CA3AF",
          marginTop: 4,
          textAlign: "center",
        }}
      >
        这可能需要几秒钟时间
      </Text>
    </View>
  );
};
