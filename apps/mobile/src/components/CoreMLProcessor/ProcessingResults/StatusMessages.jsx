import React from "react";
import { View, Text } from "react-native";
import { AlertCircle } from "lucide-react-native";

export function StatusMessages() {
  return (
    <>
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-start",
          backgroundColor: "#FEF3C7",
          borderRadius: 8,
          padding: 12,
          marginBottom: 16,
        }}
      >
        <AlertCircle
          size={16}
          color="#D97706"
          style={{ marginRight: 8, marginTop: 2 }}
        />
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 13,
              color: "#92400E",
              fontWeight: "500",
              marginBottom: 4,
            }}
          >
            Background removal analysis completed.
          </Text>
          <Text
            style={{
              fontSize: 12,
              color: "#92400E",
              lineHeight: 16,
            }}
          >
            Note: This is a mock implementation - actual background removal
            requires specialized image segmentation models.
          </Text>
        </View>
      </View>

      <View
        style={{
          backgroundColor: "#EBF4FF",
          borderRadius: 8,
          padding: 12,
          marginBottom: 16,
        }}
      >
        <Text
          style={{
            fontSize: 12,
            color: "#1E40AF",
            fontWeight: "500",
            marginBottom: 4,
          }}
        >
          💡 建议
        </Text>
        <Text
          style={{
            fontSize: 12,
            color: "#1E40AF",
            lineHeight: 16,
          }}
        >
          Current processing uses edge detection and grayscale effects to
          highlight clothing items. Results show clear visual changes with red
          borders indicating processed images.
        </Text>
      </View>
    </>
  );
}
