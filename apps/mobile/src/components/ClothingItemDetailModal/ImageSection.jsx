import React, { useState } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import { Image } from "expo-image";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Sparkles, Scissors } from "lucide-react-native";
import { getColorFromHex } from "@/utils/wardrobe/colorUtils";
import { GradientImageBackground } from "../Wardrobe/GradientImageBackground";

export function ImageSection({
  item,
  displayImageUrl,
  hasProcessedImage,
  onImageUpdated,
}) {
  const [removingBackground, setRemovingBackground] = useState(false);

  const handleRemoveBackground = async () => {
    if (!item.id || !item.image_url) {
      Alert.alert("错误", "无法处理此图片，缺少必要信息");
      return;
    }

    Alert.alert(
      "确认抠图",
      "这将使用AI移除图片背景，处理时间约30-60秒，费用约$0.001。是否继续？",
      [
        { text: "取消", style: "cancel" },
        {
          text: "开始抠图",
          onPress: async () => {
            setRemovingBackground(true);

            try {
              console.log("🎨 Starting background removal for item:", item.id);
              console.log("📷 Image URL:", item.image_url);

              const response = await fetch("/api/clothing/remove-bg", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  clothing_item_id: item.id,
                  image_url: item.image_url,
                }),
              });

              const result = await response.json();

              if (!response.ok) {
                throw new Error(
                  result.details || result.error || "Unknown error",
                );
              }

              console.log("✅ Background removal successful:", result);

              Alert.alert("抠图完成", "背景移除成功！图片已自动更新。", [
                {
                  text: "确定",
                  onPress: () => {
                    // 通知父组件更新数据
                    if (onImageUpdated) {
                      onImageUpdated({
                        ...item,
                        processed_image_url: result.processed_url,
                        background_removal_applied: true,
                      });
                    }
                  },
                },
              ]);
            } catch (error) {
              console.error("❌ Background removal failed:", error);

              let errorMessage = "抠图失败，请重试";
              if (error.message.includes("not found")) {
                errorMessage = "找不到指定的衣物项目";
              } else if (error.message.includes("REPLICATE_API_TOKEN")) {
                errorMessage = "API配置错误，请联系开发者";
              } else if (
                error.message.includes("timeout") ||
                error.message.includes("网络")
              ) {
                errorMessage = "网络超时，请检查网络连接后重试";
              }

              Alert.alert("抠图失败", errorMessage);
            } finally {
              setRemovingBackground(false);
            }
          },
        },
      ],
    );
  };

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
      {/* 🌈 使用新的渐变背景组件显示图片 */}
      <GradientImageBackground
        item={item}
        displayImageUrl={displayImageUrl}
        hasProcessedImage={hasProcessedImage}
        style={{
          width: "100%",
          height: 250,
          borderRadius: 12,
          overflow: "hidden",
          marginBottom: 16,
          position: "relative",
        }}
        imageStyle={{}}
      >
        {/* 背景移除状态指示器 */}
        {hasProcessedImage && (
          <View
            style={{
              position: "absolute",
              top: 12,
              right: 12,
              backgroundColor: "#10B981",
              borderRadius: 12,
              paddingHorizontal: 8,
              paddingVertical: 4,
              zIndex: 1,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.2,
              shadowRadius: 4,
              elevation: 4,
            }}
          >
            <Text
              style={{
                fontSize: 10,
                color: "#FFFFFF",
                fontWeight: "600",
              }}
            >
              已抠图
            </Text>
          </View>
        )}

        {/* 抠图按钮 */}
        {!hasProcessedImage && !removingBackground && displayImageUrl && (
          <TouchableOpacity
            onPress={handleRemoveBackground}
            style={{
              position: "absolute",
              top: 12,
              right: 12,
              backgroundColor: "#8B5CF6",
              borderRadius: 20,
              paddingHorizontal: 12,
              paddingVertical: 6,
              flexDirection: "row",
              alignItems: "center",
              zIndex: 1,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.2,
              shadowRadius: 4,
              elevation: 4,
            }}
          >
            <Scissors size={12} color="#FFFFFF" />
            <Text
              style={{
                fontSize: 10,
                color: "#FFFFFF",
                fontWeight: "600",
                marginLeft: 4,
              }}
            >
              抠图
            </Text>
          </TouchableOpacity>
        )}

        {/* 抠图处理中指示器 */}
        {removingBackground && (
          <View
            style={{
              position: "absolute",
              top: 12,
              right: 12,
              backgroundColor: "#F59E0B",
              borderRadius: 20,
              paddingHorizontal: 12,
              paddingVertical: 6,
              flexDirection: "row",
              alignItems: "center",
              zIndex: 1,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.2,
              shadowRadius: 4,
              elevation: 4,
            }}
          >
            <View
              style={{
                width: 12,
                height: 12,
                borderWidth: 2,
                borderColor: "#FFFFFF",
                borderTopColor: "transparent",
                borderRadius: 6,
                marginRight: 4,
              }}
            />
            <Text
              style={{
                fontSize: 10,
                color: "#FFFFFF",
                fontWeight: "600",
              }}
            >
              处理中
            </Text>
          </View>
        )}

        {/* 如果没有图片，显示颜色占位符 */}
        {!displayImageUrl && (
          <View
            style={{
              width: "100%",
              height: "100%",
              backgroundColor: getColorFromHex(item.color),
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <View
              style={{
                backgroundColor: "rgba(255,255,255,0.9)",
                borderRadius: 40,
                padding: 20,
              }}
            >
              <Text style={{ fontSize: 40, color: "#111827" }}>衣</Text>
            </View>
          </View>
        )}
      </GradientImageBackground>

      <Text
        style={{
          fontSize: 20,
          fontWeight: "bold",
          color: "#111827",
          textAlign: "center",
          marginBottom: 8,
        }}
      >
        {item.name || "未命名衣物"}
      </Text>

      <Text
        style={{
          fontSize: 16,
          color: "#6B7280",
          textAlign: "center",
        }}
      >
        {item.category_name || "未分类"}
      </Text>

      {/* 🔥 删除：抠图提示信息按钮 - 用户不需要在详情页看到这个 */}

      {/* 抠图处理中全局提示 */}
      {removingBackground && (
        <View
          style={{
            backgroundColor: "#FEF3C7",
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 8,
            alignSelf: "center",
            borderWidth: 1,
            borderColor: "#FCD34D",
            marginTop: 8,
          }}
        >
          <Text
            style={{
              fontSize: 12,
              color: "#92400E",
              textAlign: "center",
              fontWeight: "500",
            }}
          >
            ⏳ AI正在移除背景，请稍等30-60秒...
          </Text>
        </View>
      )}
    </Animated.View>
  );
}
