import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { AlertCircle } from "lucide-react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

export function ProcessingError({ error, onRetry }) {
  return (
    <Animated.View
      entering={FadeInDown.delay(100)}
      style={{
        backgroundColor: "#FEF2F2",
        borderRadius: 12,
        padding: 16,
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
        borderWidth: 1,
        borderColor: "#FECACA",
      }}
    >
      <AlertCircle size={20} color="#DC2626" />
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: "#DC2626",
            marginBottom: 4,
          }}
        >
          处理失败
        </Text>
        <Text
          style={{
            fontSize: 14,
            color: "#991B1B",
          }}
        >
          {error}
        </Text>

        <TouchableOpacity
          onPress={onRetry}
          style={{
            backgroundColor: "#DC2626",
            borderRadius: 8,
            paddingVertical: 8,
            paddingHorizontal: 12,
            alignSelf: "flex-start",
            marginTop: 12,
          }}
        >
          <Text
            style={{
              fontSize: 14,
              fontWeight: "600",
              color: "#FFFFFF",
            }}
          >
            重试
          </Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}
