import React from "react";
import { View, Text, Pressable } from "react-native";
import { X, Heart, Edit3 } from "lucide-react-native";

export function ModalHeader({
  insets,
  onClose,
  itemName,
  showFavoriteButton,
  addingToFavorites,
  onAddToFavorites,
  showEditButton = false,
  onEdit,
}) {
  return (
    <View
      style={{
        paddingTop: insets.top + 16,
        paddingHorizontal: 20,
        paddingBottom: 16,
        backgroundColor: "#FFFFFF",
        borderBottomWidth: 1,
        borderBottomColor: "#E5E7EB",
        zIndex: 1000, // 🔥 确保在最上层
        elevation: 5, // 🔥 Android 阴影提升
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Pressable
          onPress={onClose}
          style={({ pressed }) => ({
            padding: 8,
            backgroundColor: pressed ? "#E5E7EB" : "#F3F4F6",
            borderRadius: 8,
            opacity: pressed ? 0.8 : 1,
          })}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <X size={20} color="#374151" />
        </Pressable>

        <Text
          style={{
            fontSize: 18,
            fontWeight: "bold",
            color: "#111827",
            flex: 1,
            textAlign: "center",
            marginHorizontal: 16,
          }}
          numberOfLines={1}
        >
          {itemName || "衣物详情"}
        </Text>

        <View style={{ flexDirection: "row", gap: 8 }}>
          {showEditButton && onEdit && (
            <Pressable
              onPress={() => {
                console.log("✏️ [MODAL HEADER] Edit button pressed");
                onEdit();
              }}
              onPressIn={() =>
                console.log("👇 [MODAL HEADER] Edit button press IN")
              }
              onPressOut={() =>
                console.log("👆 [MODAL HEADER] Edit button press OUT")
              }
              hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
              style={({ pressed }) => ({
                padding: 8,
                backgroundColor: pressed ? "#2563EB" : "#3B82F6",
                borderRadius: 8,
                opacity: pressed ? 0.9 : 1,
              })}
            >
              <Edit3 size={20} color="#FFFFFF" />
            </Pressable>
          )}

          {showFavoriteButton && (
            <Pressable
              onPress={onAddToFavorites}
              disabled={addingToFavorites}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={({ pressed }) => ({
                padding: 8,
                backgroundColor: addingToFavorites
                  ? "#F3F4F6"
                  : pressed
                    ? "#DC2626"
                    : "#EF4444",
                borderRadius: 8,
                opacity: addingToFavorites ? 0.6 : pressed ? 0.9 : 1,
              })}
            >
              <Heart size={20} color="#FFFFFF" />
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}
