import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { ArrowLeft } from "lucide-react-native";
import { ClothingItem } from "./ClothingItem";

export function ClothingList({
  clothingItems,
  selectedClothing,
  onToggleClothing,
  loading,
  onBack,
}) {
  return (
    <View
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
      {/* Header with Back Button */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: "#111827",
          }}
        >
          从衣橱选择服装
          {selectedClothing.length > 0 && (
            <Text
              style={{
                fontSize: 14,
                color: "#F59E0B",
                fontWeight: "400",
              }}
            >
              {` (${selectedClothing.length}件已选)`}
            </Text>
          )}
        </Text>
        {onBack && (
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
            }}
          >
            <ArrowLeft size={20} color="#374151" />
          </TouchableOpacity>
        )}
      </View>

      {/* Content */}
      {loading ? (
        <View
          style={{
            alignItems: "center",
            paddingVertical: 20,
          }}
        >
          <Text style={{ color: "#6B7280" }}>加载衣物中...</Text>
        </View>
      ) : clothingItems.length === 0 ? (
        <View
          style={{
            alignItems: "center",
            paddingVertical: 20,
          }}
        >
          <Text
            style={{
              fontSize: 14,
              color: "#6B7280",
              marginBottom: 8,
            }}
          >
            衣橱还没有衣物
          </Text>
          <Text
            style={{
              fontSize: 12,
              color: "#9CA3AF",
            }}
          >
            请先到衣橱添加衣物
          </Text>
        </View>
      ) : (
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            flexWrap: "wrap",
          }}
        >
          {clothingItems.map((item, index) => (
            <ClothingItem
              key={`clothing-item-${item.id}-${index}`}
              item={item}
              index={index}
              isSelected={selectedClothing.includes(item.id)}
              onToggle={() => onToggleClothing(item.id)}
            />
          ))}
        </View>
      )}
    </View>
  );
}
