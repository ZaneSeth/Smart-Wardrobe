import React from "react";
import { View, Text, ScrollView } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { getCategoryColor } from "@/utils/wardrobe/colorUtils";
import { FavoriteCard } from "./FavoriteCard";
import { EmptyFavoriteCard } from "./EmptyFavoriteCard";
import { OutfitCard } from "./OutfitCard";

export function CategoryFolder({
  category,
  index,
  favorites,
  outfits, // 新增：搭配数据
  selectedSeason,
  onFolderPress,
  onItemPress,
  onOutfitPress, // 新增：搭配点击回调
  deleteMode = false,
  selectedFavorites = [],
  onToggleSelectFavorite,
}) {
  const categoryFavorites = favorites || [];
  const categoryOutfits = outfits || [];
  const [color1, color2] = getCategoryColor(category.id, index);

  // 检查是否有任何内容（收藏或搭配）
  const hasContent = categoryFavorites.length > 0 || categoryOutfits.length > 0;

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 100)}
      style={{
        marginBottom: 32,
      }}
    >
      {/* Category Header */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 16,
          paddingHorizontal: 4,
          paddingVertical: 8,
          borderRadius: 8,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
          <Text
            style={{
              fontSize: 18,
              fontWeight: "bold",
              color: "#111827",
              flex: 1,
            }}
          >
            {category.name}
          </Text>
          {/* 显示总数统计 */}
          {hasContent && !deleteMode && (
            <Text
              style={{
                fontSize: 12,
                color: "#6B7280",
                fontWeight: "500",
              }}
            >
              {[
                categoryOutfits.length > 0
                  ? `${categoryOutfits.length}个搭配`
                  : null,
                categoryFavorites.length > 0
                  ? `${categoryFavorites.length}件收藏`
                  : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </Text>
          )}
        </View>
      </View>

      {/* Content */}
      <View
        style={{
          paddingHorizontal: 4,
        }}
      >
        {hasContent ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={{ flexDirection: "row" }}>
              {/* 显示搭配卡片（编号收藏卡片） */}
              {categoryOutfits.map((outfit, outfitIndex) => (
                <OutfitCard
                  key={`outfit-${outfit.id}`}
                  outfit={outfit}
                  color1={color1}
                  color2={color2}
                  onPress={() => onOutfitPress && onOutfitPress(outfit)}
                  index={outfitIndex}
                />
              ))}

              {/* 显示传统收藏卡片 */}
              {categoryFavorites.length > 0 && (
                <FavoriteCard
                  favorites={categoryFavorites}
                  color1={color1}
                  category={category.id}
                  onPress={onFolderPress}
                  selectedSeason={selectedSeason}
                  deleteMode={deleteMode}
                  isSelected={selectedFavorites.includes(category.id)}
                  onToggleSelect={onToggleSelectFavorite}
                />
              )}
            </View>
          </ScrollView>
        ) : (
          <EmptyFavoriteCard
            color1={color1}
            category={category.id}
            onPress={onFolderPress}
            deleteMode={deleteMode}
            isSelected={selectedFavorites.includes(category.id)}
            onToggleSelect={onToggleSelectFavorite}
          />
        )}
      </View>
    </Animated.View>
  );
}
