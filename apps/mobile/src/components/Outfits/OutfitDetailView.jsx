import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { Image } from "expo-image";
import { ArrowLeft, Eye } from "lucide-react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { getCategoryColor } from "@/utils/wardrobe/colorUtils";
import { OUTFIT_CATEGORIES } from "./constants";

export function OutfitDetailView({ outfit, insets, onBack, onItemPress }) {
  if (!outfit) return null;

  const category = OUTFIT_CATEGORIES.find(
    (cat) => outfit.name && outfit.name.startsWith(cat.prefix),
  );
  const [color1] = getCategoryColor(category?.id || "daily", 0);

  // 处理衣物点击
  const handleItemPress = (item) => {
    console.log("🔍 OutfitDetailView: Item clicked", {
      id: item.id,
      name: item.name,
    });

    if (onItemPress) {
      onItemPress(item);
    }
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
          搭配详情 - {outfit.name}
        </Text>
      </View>

      {/* 搭配信息卡片 */}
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
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <View
            style={{
              backgroundColor: color1,
              borderRadius: 12,
              padding: 12,
              marginRight: 16,
            }}
          >
            <Eye size={24} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: "#111827",
                marginBottom: 4,
              }}
            >
              {outfit.name}
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: "#6B7280",
              }}
            >
              {(category?.name || "未分类") +
                " · " +
                (outfit.season === "spring_summer" ? "春夏季" : "秋冬季")}
            </Text>
          </View>
        </View>

        {outfit.description && (
          <View
            style={{
              backgroundColor: "#F9FAFB",
              borderRadius: 8,
              padding: 12,
              marginBottom: 16,
            }}
          >
            <Text
              style={{
                fontSize: 14,
                color: "#374151",
                lineHeight: 20,
              }}
            >
              {outfit.description}
            </Text>
          </View>
        )}

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontSize: 14,
              color: "#6B7280",
            }}
          >
            {`包含 ${outfit.items?.length || 0} 件衣物`}
          </Text>
          <Text
            style={{
              fontSize: 12,
              color: "#9CA3AF",
            }}
          >
            创建于 {new Date(outfit.created_at).toLocaleDateString()}
          </Text>
        </View>
      </Animated.View>

      {/* 衣物列表 */}
      {outfit.items && outfit.items.length > 0 && (
        <Animated.View entering={FadeInDown.delay(100)}>
          <Text
            style={{
              fontSize: 18,
              fontWeight: "bold",
              color: "#111827",
              marginBottom: 16,
            }}
          >
            搭配衣物
          </Text>
          {outfit.items.map((item, index) => (
            <TouchableOpacity
              key={item.id}
              onPress={() => handleItemPress(item)}
              activeOpacity={0.7}
            >
              <Animated.View
                entering={FadeInDown.delay(200 + index * 50)}
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 12,
                  padding: 16,
                  marginBottom: 12,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                  elevation: 2,
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                {/* 衣物图片占位 */}
                <View
                  style={{
                    width: 60,
                    height: 60,
                    backgroundColor: color1 + "20",
                    borderRadius: 8,
                    marginRight: 16,
                    borderWidth: 1,
                    borderColor: color1 + "40",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  {item.image_url ? (
                    <Image
                      source={{ uri: item.image_url }}
                      style={{
                        width: 58,
                        height: 58,
                        borderRadius: 7,
                      }}
                      contentFit="cover"
                    />
                  ) : (
                    <View
                      style={{
                        width: 30,
                        height: 30,
                        backgroundColor: color1,
                        borderRadius: 6,
                      }}
                    />
                  )}
                </View>

                {/* 衣物信息 */}
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "600",
                      color: "#111827",
                      marginBottom: 4,
                    }}
                  >
                    {item.name || "未命名衣物"}
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      color: "#6B7280",
                      marginBottom: 2,
                    }}
                  >
                    {item.category_name || "未分类"}
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                    }}
                  >
                    {item.color && (
                      <Text
                        style={{
                          fontSize: 12,
                          color: "#9CA3AF",
                          marginRight: 12,
                        }}
                      >
                        {item.color}
                      </Text>
                    )}
                    {item.brand && (
                      <Text
                        style={{
                          fontSize: 12,
                          color: "#9CA3AF",
                        }}
                      >
                        {item.brand}
                      </Text>
                    )}
                  </View>
                </View>
              </Animated.View>
            </TouchableOpacity>
          ))}
        </Animated.View>
      )}
    </ScrollView>
  );
}
