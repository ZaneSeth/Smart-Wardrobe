import React, { useState } from "react";
import { View, Text, TouchableOpacity, Modal } from "react-native";
import { Heart, ChevronDown } from "lucide-react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

export function FavoriteSelector({
  selectedCategory,
  setSelectedCategory,
  selectedSeason,
  setSelectedSeason,
  onCancel,
  onConfirm,
  addingToFavorites,
}) {
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showSeasonPicker, setShowSeasonPicker] = useState(false);

  const categories = [
    { value: "daily", label: "📋 日常" },
    { value: "work", label: "💼 工作" },
    { value: "party", label: "🎉 聚会" },
    { value: "formal", label: "👔 正式" },
    { value: "outdoor", label: "🏃 户外" },
  ];

  const seasons = [
    { value: "spring_summer", label: "🌸 春夏季" },
    { value: "autumn_winter", label: "🍂 秋冬季" },
  ];

  const getCategoryLabel = () => {
    return categories.find((c) => c.value === selectedCategory)?.label || "";
  };

  const getSeasonLabel = () => {
    return seasons.find((s) => s.value === selectedSeason)?.label || "";
  };

  return (
    <Animated.View
      entering={FadeInDown}
      style={{
        backgroundColor: "#FFFFFF",
        margin: 20,
        borderRadius: 16,
        padding: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 5,
        borderWidth: 1,
        borderColor: "#E5E7EB",
      }}
    >
      <Text
        style={{
          fontSize: 18,
          fontWeight: "bold",
          color: "#111827",
          textAlign: "center",
          marginBottom: 16,
        }}
      >
        💖 添加到收藏
      </Text>

      <Text
        style={{
          fontSize: 14,
          color: "#6B7280",
          textAlign: "center",
          marginBottom: 20,
        }}
      >
        选择要添加到的收藏分类和季节
      </Text>

      {/* 分类选择 */}
      <View style={{ marginBottom: 16 }}>
        <Text
          style={{
            fontSize: 14,
            fontWeight: "600",
            color: "#374151",
            marginBottom: 8,
          }}
        >
          收藏分类
        </Text>
        <TouchableOpacity
          style={{
            borderWidth: 1,
            borderColor: "#D1D5DB",
            borderRadius: 8,
            backgroundColor: "#F9FAFB",
            paddingVertical: 12,
            paddingHorizontal: 16,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
          onPress={() => setShowCategoryPicker(true)}
        >
          <Text style={{ fontSize: 16, color: "#111827" }}>
            {getCategoryLabel()}
          </Text>
          <ChevronDown size={20} color="#6B7280" />
        </TouchableOpacity>
      </View>

      {/* 季节选择 */}
      <View style={{ marginBottom: 20 }}>
        <Text
          style={{
            fontSize: 14,
            fontWeight: "600",
            color: "#374151",
            marginBottom: 8,
          }}
        >
          适用季节
        </Text>
        <TouchableOpacity
          style={{
            borderWidth: 1,
            borderColor: "#D1D5DB",
            borderRadius: 8,
            backgroundColor: "#F9FAFB",
            paddingVertical: 12,
            paddingHorizontal: 16,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
          onPress={() => setShowSeasonPicker(true)}
        >
          <Text style={{ fontSize: 16, color: "#111827" }}>
            {getSeasonLabel()}
          </Text>
          <ChevronDown size={20} color="#6B7280" />
        </TouchableOpacity>
      </View>

      {/* 操作按钮 */}
      <View
        style={{
          flexDirection: "row",
          gap: 12,
        }}
      >
        <TouchableOpacity
          style={{
            flex: 1,
            backgroundColor: "#F3F4F6",
            borderRadius: 8,
            paddingVertical: 12,
            alignItems: "center",
          }}
          onPress={onCancel}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: "#374151",
            }}
          >
            取消
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            flex: 1,
            backgroundColor: addingToFavorites ? "#9CA3AF" : "#EF4444",
            borderRadius: 8,
            paddingVertical: 12,
            alignItems: "center",
            opacity: addingToFavorites ? 0.6 : 1,
          }}
          onPress={onConfirm}
          disabled={addingToFavorites}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            {addingToFavorites ? (
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  color: "#FFFFFF",
                }}
              >
                添加中...
              </Text>
            ) : (
              <>
                <Heart size={16} color="#FFFFFF" />
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "600",
                    color: "#FFFFFF",
                  }}
                >
                  确认添加
                </Text>
              </>
            )}
          </View>
        </TouchableOpacity>
      </View>

      {/* 分类选择模态框 */}
      <Modal
        visible={showCategoryPicker}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowCategoryPicker(false)}
      >
        <TouchableOpacity
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "center",
            alignItems: "center",
          }}
          activeOpacity={1}
          onPress={() => setShowCategoryPicker(false)}
        >
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              width: "80%",
              maxHeight: "60%",
            }}
          >
            {categories.map((category) => (
              <TouchableOpacity
                key={category.value}
                style={{
                  paddingVertical: 16,
                  paddingHorizontal: 20,
                  borderBottomWidth: 1,
                  borderBottomColor: "#E5E7EB",
                  backgroundColor:
                    selectedCategory === category.value ? "#FEF2F2" : "#FFFFFF",
                }}
                onPress={() => {
                  setSelectedCategory(category.value);
                  setShowCategoryPicker(false);
                }}
              >
                <Text
                  style={{
                    fontSize: 16,
                    color:
                      selectedCategory === category.value
                        ? "#EF4444"
                        : "#111827",
                    fontWeight:
                      selectedCategory === category.value ? "600" : "400",
                  }}
                >
                  {category.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* 季节选择模态框 */}
      <Modal
        visible={showSeasonPicker}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowSeasonPicker(false)}
      >
        <TouchableOpacity
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "center",
            alignItems: "center",
          }}
          activeOpacity={1}
          onPress={() => setShowSeasonPicker(false)}
        >
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              width: "80%",
            }}
          >
            {seasons.map((season) => (
              <TouchableOpacity
                key={season.value}
                style={{
                  paddingVertical: 16,
                  paddingHorizontal: 20,
                  borderBottomWidth: 1,
                  borderBottomColor: "#E5E7EB",
                  backgroundColor:
                    selectedSeason === season.value ? "#FEF2F2" : "#FFFFFF",
                }}
                onPress={() => {
                  setSelectedSeason(season.value);
                  setShowSeasonPicker(false);
                }}
              >
                <Text
                  style={{
                    fontSize: 16,
                    color:
                      selectedSeason === season.value ? "#EF4444" : "#111827",
                    fontWeight: selectedSeason === season.value ? "600" : "400",
                  }}
                >
                  {season.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </Animated.View>
  );
}
