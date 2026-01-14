import React from "react";
import { View, Text, TouchableOpacity, Modal } from "react-native";
import { X, Folder } from "lucide-react-native";

export function CategoryAdjustModal({
  visible,
  onClose,
  selectedCount,
  categories,
  onCategorySelect,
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
              调整分类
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
            将 {selectedCount} 件衣物移动到新的分类
          </Text>

          <View style={{ gap: 12 }}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  padding: 16,
                  borderRadius: 12,
                  backgroundColor: "#F9FAFB",
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                }}
                onPress={() => onCategorySelect(category.id)}
                disabled={busy}
              >
                <Text
                  style={{
                    fontSize: 24,
                    marginRight: 12,
                  }}
                >
                  {category.icon}
                </Text>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "600",
                      color: "#111827",
                    }}
                  >
                    {category.name}
                  </Text>
                </View>
                <Folder size={20} color="#6B7280" />
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={{
              backgroundColor: "#F3F4F6",
              borderRadius: 12,
              paddingVertical: 14,
              paddingHorizontal: 20,
              marginTop: 16,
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
    </Modal>
  );
}
