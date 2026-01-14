import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { CheckCircle } from "lucide-react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { ImageComparison } from "./ImageComparison";
import { AIAnalysis } from "./AIAnalysis";
import { StatusMessages } from "./StatusMessages";
import { ColorPalette } from "./ColorPalette";
import { ProcessingMetadata } from "./ProcessingMetadata";

export function ProcessingResults({ imageUri, results, onApplyResults }) {
  return (
    <Animated.View entering={FadeInDown.delay(200)}>
      <View
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 16,
          padding: 20,
          marginBottom: 20,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 4,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <View
            style={{
              width: 32,
              height: 32,
              backgroundColor: "#10B981",
              borderRadius: 16,
              justifyContent: "center",
              alignItems: "center",
              marginRight: 12,
            }}
          >
            <CheckCircle size={16} color="#FFFFFF" strokeWidth={3} />
          </View>
          <Text
            style={{
              fontSize: 18,
              fontWeight: "bold",
              color: "#111827",
            }}
          >
            处理结果
          </Text>
        </View>

        {(imageUri || results.processedImage) && (
          <ImageComparison imageUri={imageUri} results={results} />
        )}

        <AIAnalysis results={results} />

        <StatusMessages />

        <ColorPalette colors={results.colors} />

        <ProcessingMetadata results={results} />
      </View>

      <TouchableOpacity
        style={{
          backgroundColor: "#10B981",
          borderRadius: 12,
          paddingVertical: 16,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          marginBottom: 20,
        }}
        onPress={onApplyResults}
      >
        <CheckCircle size={20} color="#FFFFFF" />
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: "#FFFFFF",
          }}
        >
          应用处理结果
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}
