import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Brain } from "lucide-react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { PROCESSING_OPTIONS_CONFIG } from "./constants";

export function ProcessingOptions({
  processingOptions,
  onToggleOption,
  onStartProcessing,
}) {
  return (
    <Animated.View entering={FadeInDown.delay(100)}>
      <Text
        style={{
          fontSize: 18,
          fontWeight: "bold",
          color: "#111827",
          marginBottom: 16,
        }}
      >
        处理选项
      </Text>

      {PROCESSING_OPTIONS_CONFIG.map((option) => {
        const IconComponent = option.icon;
        const isEnabled = processingOptions[option.key];

        return (
          <TouchableOpacity
            key={option.key}
            onPress={() => onToggleOption(option.key)}
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              padding: 16,
              marginBottom: 12,
              flexDirection: "row",
              alignItems: "center",
              borderWidth: 1,
              borderColor: isEnabled ? "#8B5CF6" : "#E5E7EB",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 4,
              elevation: 2,
            }}
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 8,
                backgroundColor: isEnabled ? "#8B5CF6" : "#F3F4F6",
                justifyContent: "center",
                alignItems: "center",
                marginRight: 12,
              }}
            >
              <IconComponent
                size={20}
                color={isEnabled ? "#FFFFFF" : "#6B7280"}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  color: "#111827",
                  marginBottom: 4,
                }}
              >
                {option.title}
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  color: "#6B7280",
                }}
              >
                {option.description}
              </Text>
            </View>

            <View
              style={{
                width: 20,
                height: 20,
                borderRadius: 10,
                borderWidth: 2,
                borderColor: isEnabled ? "#8B5CF6" : "#D1D5DB",
                backgroundColor: isEnabled ? "#8B5CF6" : "transparent",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              {isEnabled && (
                <View
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: "#FFFFFF",
                  }}
                />
              )}
            </View>
          </TouchableOpacity>
        );
      })}

      <TouchableOpacity
        style={{
          backgroundColor: "#8B5CF6",
          borderRadius: 12,
          paddingVertical: 16,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          marginTop: 20,
        }}
        onPress={onStartProcessing}
      >
        <Brain size={20} color="#FFFFFF" />
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: "#FFFFFF",
          }}
        >
          开始 AI 处理
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}
