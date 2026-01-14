import React from "react";
import { View, Text, TouchableOpacity, Dimensions } from "react-native";
import { Image } from "expo-image";
import { Edit3 } from "lucide-react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

export function UserPhotoDisplay({ userPhoto, onChangePhoto }) {
  // Extract URI from photo object or use string directly
  const photoUri = typeof userPhoto === "string" ? userPhoto : userPhoto?.uri;

  // 计算图片容器宽度：屏幕宽度的 90%
  // 高度由 9:16 的 aspectRatio 自动计算
  const photoWidth = screenWidth * 0.9;

  return (
    <Animated.View
      entering={FadeInDown}
      style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
    >
      <View
        style={{
          width: photoWidth,
          aspectRatio: 9 / 16, // 设置 9:16 的宽高比（手机竖屏标准比例）
          backgroundColor: "#F3F4F6",
          borderRadius: 16,
          overflow: "hidden",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 4,
        }}
      >
        <Image
          source={{ uri: photoUri }}
          style={{
            width: "100%",
            height: "100%",
          }}
          contentFit="cover"
          contentPosition="center"
        />
      </View>
    </Animated.View>
  );
}

// Export the change photo button component separately
export function ChangePhotoButton({ onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F3F4F6",
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 6,
      }}
    >
      <Edit3 size={16} color="#6B7280" style={{ marginRight: 4 }} />
      <Text
        style={{
          fontSize: 13,
          color: "#6B7280",
          fontWeight: "500",
        }}
      >
        更换照片
      </Text>
    </TouchableOpacity>
  );
}
