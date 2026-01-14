import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { Image } from "expo-image";
import { ArrowLeft, Heart, Plus } from "lucide-react-native";
import { useRouter } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { getCategoryColor } from "@/utils/wardrobe/colorUtils";

export function FavoritesListView({
  selectedFolder,
  favorites,
  insets,
  onBack,
  onItemPress,
}) {
  const router = useRouter();

  if (!selectedFolder) return null;

  const categoryFavorites = favorites.filter(
    (favorite) => favorite.category_type === selectedFolder.id,
  );
  const [color1] = getCategoryColor(selectedFolder.id, 0);

  const handleGoToWardrobe = () => {
    router.push("/(tabs)/wardrobe");
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: insets.bottom + 20,
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* 返回按钮和标题 */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <TouchableOpacity
          onPress={onBack}
          style={{
            padding: 8,
            backgroundColor: "#FFFFFF",
            borderRadius: 12,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.15,
            shadowRadius: 8,
            elevation: 4,
            marginRight: 16,
          }}
        >
          <ArrowLeft size={20} color="#374151" />
        </TouchableOpacity>
        <Text
          style={{
            fontSize: 20,
            fontWeight: "bold",
            color: "#111827",
            flex: 1,
          }}
        >
          {selectedFolder.name}收藏
        </Text>
        <Text
          style={{
            fontSize: 14,
            color: "#6B7280",
          }}
        >
          {categoryFavorites.length} 件
        </Text>
      </View>

      {/* 收藏衣物列表 */}
      {categoryFavorites.length > 0 ? (
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
          }}
        >
          {categoryFavorites.map((favorite, index) => (
            <Animated.View
              key={`favorite-${favorite.id}-${favorite.clothing_item_id || favorite.id}-${index}`}
              entering={FadeInDown.delay(index * 50)}
              style={{
                width: "48%",
                marginBottom: 16,
                borderRadius: 12,
                overflow: "hidden",
              }}
            >
              <TouchableOpacity
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 12,
                  padding: 12,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.08,
                  shadowRadius: 4,
                  elevation: 2,
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                }}
                onPress={() => onItemPress(favorite)}
              >
                <View
                  style={{
                    width: "100%",
                    height: 120,
                    borderRadius: 8,
                    overflow: "hidden",
                    backgroundColor: "#F3F4F6",
                    marginBottom: 8,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  {favorite.image_url ? (
                    <Image
                      source={{ uri: favorite.image_url }}
                      style={{ width: "100%", height: "100%" }}
                      contentFit="cover"
                      transition={200}
                    />
                  ) : (
                    <View
                      style={{
                        width: "100%",
                        height: "100%",
                        backgroundColor: color1 + "30",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <View
                        style={{
                          backgroundColor: "rgba(255,255,255,0.8)",
                          borderRadius: 20,
                          padding: 8,
                        }}
                      >
                        <Text style={{ fontSize: 20, color: "#111827" }}>
                          衣
                        </Text>
                      </View>
                    </View>
                  )}
                </View>

                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "600",
                    color: "#111827",
                    textAlign: "center",
                    marginBottom: 2,
                  }}
                  numberOfLines={2}
                >
                  {favorite.name || "未命名"}
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    color: "#6B7280",
                    textAlign: "center",
                  }}
                  numberOfLines={1}
                >
                  {favorite.brand || "未知品牌"}
                </Text>

                {/* 收藏提示 */}
                <View
                  style={{
                    marginTop: 6,
                    paddingVertical: 2,
                    paddingHorizontal: 8,
                    borderRadius: 10,
                    backgroundColor: color1 + "20",
                    alignSelf: "center",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 10,
                      color: color1,
                      textAlign: "center",
                      fontWeight: "500",
                    }}
                  >
                    点击查看详情
                  </Text>
                </View>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>
      ) : (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            paddingTop: 100,
          }}
        >
          <View
            style={{
              backgroundColor: color1 + "15",
              borderRadius: 50,
              padding: 20,
              marginBottom: 16,
            }}
          >
            <Heart size={40} color={color1} />
          </View>
          <Text
            style={{
              fontSize: 18,
              fontWeight: "600",
              color: "#111827",
              marginBottom: 8,
            }}
          >
            暂无{selectedFolder.name}收藏
          </Text>
          <Text
            style={{
              fontSize: 14,
              color: "#6B7280",
              textAlign: "center",
              marginBottom: 24,
            }}
          >
            在衣橱中点击衣物详情可以添加到收藏
          </Text>

          {/* 跳转到衣橱按钮 */}
          <TouchableOpacity
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: color1,
              paddingHorizontal: 20,
              paddingVertical: 12,
              borderRadius: 25,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 3,
            }}
            onPress={handleGoToWardrobe}
          >
            <Plus size={16} color="#FFFFFF" strokeWidth={2} />
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 14,
                fontWeight: "600",
                marginLeft: 6,
              }}
            >
              去衣橱添加收藏
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}
