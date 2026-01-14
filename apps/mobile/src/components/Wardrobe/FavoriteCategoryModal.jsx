import React from "react";
import { View, Text, TouchableOpacity, Modal } from "react-native";
import { X } from "lucide-react-native";

const FAVORITE_CATEGORIES = [
  { id: "daily", name: "📋 日常", desc: "日常穿搭搭配" },
  { id: "work", name: "💼 工作", desc: "职场商务搭配" },
  { id: "party", name: "🎉 聚会", desc: "聚会派对搭配" },
  { id: "formal", name: "👔 正式", desc: "正式场合搭配" },
  { id: "outdoor", name: "🏃 户外", desc: "运动休闲搭配" },
];

const SEASONS = [
  { id: "spring_summer", name: "🌸 春夏季" },
  { id: "autumn_winter", name: "🍂 秋冬季" },
];

export function FavoriteCategoryModal({
  visible,
  onClose,
  selectedCount,
  selectedCategory,
  selectedSeason,
  onCategoryChange,
  onSeasonChange,
  onConfirm,
  busy,
}) {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            padding: 24,
            margin: 20,
            minWidth: 300,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.25,
            shadowRadius: 8,
            elevation: 8,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 20,
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: "#111827",
              }}
            >
              选择收藏分类
            </Text>

            <TouchableOpacity
              onPress={onClose}
              style={{
                padding: 4,
              }}
            >
              <X size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <Text
            style={{
              fontSize: 14,
              color: "#6B7280",
              marginBottom: 20,
              textAlign: "center",
            }}
          >
            将 {selectedCount} 件衣物添加到收藏
          </Text>

          <View style={{ gap: 16 }}>
            {/* 分类选择 */}
            <View>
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
              <View style={{ gap: 8 }}>
                {FAVORITE_CATEGORIES.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      padding: 12,
                      borderRadius: 8,
                      backgroundColor:
                        selectedCategory === category.id
                          ? "#EDE9FE"
                          : "#F9FAFB",
                      borderWidth: 1,
                      borderColor:
                        selectedCategory === category.id
                          ? "#8B5CF6"
                          : "#E5E7EB",
                    }}
                    onPress={() => onCategoryChange(category.id)}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 14,
                          fontWeight: "600",
                          color: "#111827",
                        }}
                      >
                        {category.name}
                      </Text>
                      <Text
                        style={{
                          fontSize: 12,
                          color: "#6B7280",
                          marginTop: 2,
                        }}
                      >
                        {category.desc}
                      </Text>
                    </View>
                    {selectedCategory === category.id && (
                      <View
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 10,
                          backgroundColor: "#8B5CF6",
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        <Text style={{ color: "#FFFFFF", fontSize: 12 }}>
                          ✓
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* 季节选择 */}
            <View>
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
              <View style={{ flexDirection: "row", gap: 8 }}>
                {SEASONS.map((season) => (
                  <TouchableOpacity
                    key={season.id}
                    style={{
                      flex: 1,
                      padding: 12,
                      borderRadius: 8,
                      backgroundColor:
                        selectedSeason === season.id ? "#EDE9FE" : "#F9FAFB",
                      borderWidth: 1,
                      borderColor:
                        selectedSeason === season.id ? "#8B5CF6" : "#E5E7EB",
                      alignItems: "center",
                    }}
                    onPress={() => onSeasonChange(season.id)}
                  >
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: "600",
                        color: "#111827",
                      }}
                    >
                      {season.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* 操作按钮 */}
            <View style={{ gap: 12, marginTop: 8 }}>
              <TouchableOpacity
                style={{
                  backgroundColor: busy ? "#9CA3AF" : "#8B5CF6",
                  borderRadius: 12,
                  paddingVertical: 14,
                  paddingHorizontal: 20,
                  opacity: busy ? 0.6 : 1,
                }}
                onPress={onConfirm}
                disabled={busy}
              >
                <Text
                  style={{
                    color: "#FFFFFF",
                    fontSize: 16,
                    fontWeight: "600",
                    textAlign: "center",
                  }}
                >
                  {busy ? "添加中..." : "确认添加到收藏"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  backgroundColor: "#F3F4F6",
                  borderRadius: 12,
                  paddingVertical: 14,
                  paddingHorizontal: 20,
                }}
                onPress={onClose}
                disabled={busy}
              >
                <Text
                  style={{
                    color: "#374151",
                    fontSize: 16,
                    fontWeight: "600",
                    textAlign: "center",
                  }}
                >
                  取消
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
