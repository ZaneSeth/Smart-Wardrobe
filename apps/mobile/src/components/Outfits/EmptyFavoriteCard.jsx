import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Heart } from "lucide-react-native";
import { OUTFIT_CATEGORIES } from "./constants";

export function EmptyFavoriteCard({
  color1,
  category,
  onPress,
  deleteMode = false,
  isSelected = false,
  onToggleSelect,
}) {
  // 根据分类获取名称
  const getCategoryInfo = () => {
    const categoryConfig = OUTFIT_CATEGORIES.find((cat) => cat.id === category);
    return {
      name: categoryConfig?.name || "收藏",
    };
  };

  const { name } = getCategoryInfo();

  // 处理卡片点击
  const handlePress = () => {
    if (deleteMode) {
      onToggleSelect(category);
    } else {
      onPress(category);
    }
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(100)}
      style={{
        width: 120,
        marginRight: 12,
      }}
    >
      <TouchableOpacity
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 12,
          padding: 8,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 6,
          elevation: 3,
          borderWidth: 2,
          borderColor: deleteMode && isSelected ? color1 : "#E5E7EB",
          borderStyle: "dashed",
          opacity: deleteMode && !isSelected ? 0.6 : 1,
        }}
        onPress={handlePress}
      >
        {/* 空状态图标 */}
        <View
          style={{
            height: 100,
            borderRadius: 8,
            backgroundColor: color1 + "10",
            marginBottom: 8,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <View
            style={{
              backgroundColor: color1 + "20",
              borderRadius: 25,
              padding: 12,
            }}
          >
            <Heart size={24} color={color1} strokeWidth={1.5} />
          </View>
        </View>

        {/* 提示文字 */}
        <Text
          style={{
            fontSize: 11,
            color: "#6B7280",
            textAlign: "center",
            lineHeight: 14,
          }}
        >
          暂无{name}收藏
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}
