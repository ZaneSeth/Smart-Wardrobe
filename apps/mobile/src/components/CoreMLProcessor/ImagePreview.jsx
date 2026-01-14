import React from "react";
import { View, Text } from "react-native";
import { Image } from "expo-image";
import Animated, { FadeInDown } from "react-native-reanimated";

export function ImagePreview({ imageUri }) {
  return (
    <Animated.View
      entering={FadeInDown}
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
      }}
    >
      <Text
        style={{
          fontSize: 16,
          fontWeight: "600",
          color: "#111827",
          marginBottom: 12,
        }}
      >
        原始图片
      </Text>
      <View
        style={{
          width: "100%",
          height: 200,
          borderRadius: 12,
          overflow: "hidden",
          backgroundColor: "#F3F4F6",
        }}
      >
        {imageUri && (
          <Image
            source={{ uri: imageUri }}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
            transition={200}
          />
        )}
      </View>
    </Animated.View>
  );
}
