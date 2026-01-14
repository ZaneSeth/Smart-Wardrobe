import React from "react";
import { View, Text, ActivityIndicator } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

export function ProcessingStatus({ currentStep, processingProgress }) {
  return (
    <Animated.View
      entering={FadeInDown.delay(200)}
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 20,
        alignItems: "center",
      }}
    >
      <ActivityIndicator size="large" color="#8B5CF6" />
      <Text
        style={{
          fontSize: 16,
          fontWeight: "600",
          color: "#111827",
          marginTop: 16,
          textAlign: "center",
        }}
      >
        {currentStep}
      </Text>
      <View
        style={{
          width: "100%",
          height: 4,
          backgroundColor: "#E5E7EB",
          borderRadius: 2,
          marginTop: 16,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            width: `${processingProgress}%`,
            height: "100%",
            backgroundColor: "#8B5CF6",
            borderRadius: 2,
          }}
        />
      </View>
      <Text
        style={{
          fontSize: 12,
          color: "#6B7280",
          marginTop: 8,
        }}
      >
        {Math.round(processingProgress)}% 完成
      </Text>
    </Animated.View>
  );
}
