import React from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { Image } from "expo-image";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Check } from "lucide-react-native";
import { getCategoryColor, getColorFromHex } from "@/utils/wardrobe/colorUtils";

export function CategoryCard({
  category,
  index,
  itemCount,
  onPress,
  isLastOdd,
  isOutfitMode = false,
  isOrganizeMode = false,
  groupedItems = {},
  onItemSelect = null,
  isItemSelected = null,
  onOrganizeItemSelect = null,
  isOrganizeItemSelected = null,
  onItemPress = null,
}) {
  const [color1, color2] = getCategoryColor(category.id, index);
  const categoryItems = groupedItems[category.id] || [];
  const selectedItem = categoryItems.find(
    (item) => isItemSelected && isItemSelected(item, category.id),
  );

  // 搭配模式下的处理函数
  const handlePress = () => {
    if (isOutfitMode || isOrganizeMode) {
      // 在搭配模式或整理模式下，点击分类卡片仍然进入该分类
      onPress();
    } else {
      onPress();
    }
  };

  const handleItemPress = (item, event) => {
    if (isOutfitMode && onItemSelect) {
      event.stopPropagation();
      onItemSelect(item, category.id);
    } else if (isOrganizeMode && onOrganizeItemSelect) {
      // 整理模式下点击选择物品
      event.stopPropagation();
      onOrganizeItemSelect(item);
    } else if (!isOutfitMode && !isOrganizeMode && onItemPress) {
      // 非搭配模式和非整理模式下点击显示详情
      event.stopPropagation();
      onItemPress(item);
    }
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 100)}
      style={{
        width: "48%",
        marginBottom: 16,
      }}
    >
      <TouchableOpacity
        onPress={handlePress}
        style={{
          backgroundColor: selectedItem && isOutfitMode ? color1 : color1,
          borderRadius: 16,
          padding: 20,
          minHeight: 120, // 统一高度，不再区分模式
          position: "relative",
          overflow: "hidden",
          borderWidth: selectedItem && isOutfitMode ? 4 : 0,
          borderColor: selectedItem && isOutfitMode ? "#FFFFFF" : "transparent",
          transform: [{ scale: selectedItem && isOutfitMode ? 1.02 : 1 }],
        }}
      >
        <View
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            backgroundColor: selectedItem && isOutfitMode ? "#FEF3C7" : color2,
            opacity: selectedItem && isOutfitMode ? 0.8 : 0.3,
            borderRadius: 16,
          }}
        />

        {/* 普通模式的图标 */}
        {!isOutfitMode && !isOrganizeMode && (
          <>
            <View
              style={{
                position: "absolute",
                top: 16,
                right: 16,
                backgroundColor: "rgba(255,255,255,0.2)",
                width: 28,
                height: 28,
                borderRadius: 14,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  color: "white",
                  fontWeight: "600",
                  textAlign: "center",
                }}
              >
                {category.icon || "👕"}
              </Text>
            </View>

            <View
              style={{
                position: "absolute",
                top: 16,
                right: 50,
              }}
            >
              <TouchableOpacity>
                <Text
                  style={{
                    color: "white",
                    fontSize: 18,
                    fontWeight: "bold",
                  }}
                >
                  ⋯
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        <View style={{ flex: 1, justifyContent: "flex-end" }}>
          <Text
            style={{
              fontSize: 18,
              fontWeight: "bold",
              color: "white",
              marginBottom: 4,
            }}
          >
            {category.name}
          </Text>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text
              style={{
                fontSize: 14,
                color: "rgba(255,255,255,0.8)",
              }}
            >
              {itemCount} 件
            </Text>
            {isOutfitMode && selectedItem && (
              <View
                style={{
                  backgroundColor: "#F59E0B",
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderRadius: 8,
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    color: "white",
                    fontWeight: "600",
                  }}
                >
                  已选择
                </Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}
