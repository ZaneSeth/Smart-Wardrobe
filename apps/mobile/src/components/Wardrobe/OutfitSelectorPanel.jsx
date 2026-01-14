import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Picker } from "@react-native-picker/picker";

export function OutfitSelectorPanel({
  selectedItems,
  selectedOutfitCategory,
  selectedSeason,
  saving,
  onCategoryChange,
  onSeasonChange,
  onSave,
}) {
  if (Object.keys(selectedItems).length < 2) {
    return null;
  }

  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#E5E7EB",
      }}
    >
      <Text
        style={{
          fontSize: 14,
          fontWeight: "600",
          color: "#111827",
          marginBottom: 8,
          textAlign: "center",
        }}
      >
        🎯 选择搭配分类和季节
      </Text>

      <View
        style={{
          flexDirection: "row",
          gap: 8,
          alignItems: "flex-end",
        }}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 12,
              fontWeight: "500",
              color: "#374151",
              marginBottom: 4,
            }}
          >
            搭配分类
          </Text>
          <View
            style={{
              borderWidth: 1,
              borderColor: "#D1D5DB",
              borderRadius: 6,
              backgroundColor: "#F9FAFB",
            }}
          >
            <Picker
              selectedValue={selectedOutfitCategory}
              onValueChange={onCategoryChange}
              style={{
                height: 40,
                color: "#111827",
              }}
            >
              <Picker.Item label="📋 日常" value="daily" />
              <Picker.Item label="💼 工作" value="work" />
              <Picker.Item label="🎉 聚会" value="party" />
              <Picker.Item label="👔 正式" value="formal" />
              <Picker.Item label="🏃 户外" value="outdoor" />
            </Picker>
          </View>
        </View>

        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 12,
              fontWeight: "500",
              color: "#374151",
              marginBottom: 4,
            }}
          >
            适用季节
          </Text>
          <View
            style={{
              borderWidth: 1,
              borderColor: "#D1D5DB",
              borderRadius: 6,
              backgroundColor: "#F9FAFB",
            }}
          >
            <Picker
              selectedValue={selectedSeason}
              onValueChange={onSeasonChange}
              style={{
                height: 40,
                color: "#111827",
              }}
            >
              <Picker.Item label="🌸 春夏季" value="spring_summer" />
              <Picker.Item label="🍂 秋冬季" value="autumn_winter" />
            </Picker>
          </View>
        </View>

        <View style={{ alignItems: "center" }}>
          <Text
            style={{
              fontSize: 10,
              color: "#6B7280",
              marginBottom: 4,
              textAlign: "center",
            }}
          >
            已选{Object.keys(selectedItems).length}件
          </Text>
          <TouchableOpacity
            style={{
              backgroundColor: saving ? "#9CA3AF" : "#10B981",
              borderRadius: 6,
              paddingVertical: 10,
              paddingHorizontal: 12,
              opacity: saving ? 0.6 : 1,
              height: 40,
              justifyContent: "center",
            }}
            onPress={onSave}
            disabled={saving}
          >
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 12,
                fontWeight: "600",
                textAlign: "center",
              }}
            >
              {saving ? "保存中" : "确认保存"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
