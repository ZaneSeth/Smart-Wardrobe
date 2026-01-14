import React from "react";
import { View, Text, TouchableOpacity, Modal, ScrollView } from "react-native";
import { X } from "lucide-react-native";

export function PickerModal({
  visible,
  title,
  items,
  onSelect,
  onClose,
  insets,
  renderItem,
}) {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.5)",
          justifyContent: "flex-end",
        }}
      >
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            paddingTop: 20,
            paddingBottom: insets.bottom + 20,
            maxHeight: "50%",
          }}
        >
          {/* 🔥 Header with Title and X button */}
          <View
            style={{
              paddingHorizontal: 20,
              marginBottom: 20,
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text
              style={{ fontSize: 18, fontWeight: "bold", color: "#111827" }}
            >
              {title}
            </Text>
            {/* 🔥 Right-aligned X button */}
            <TouchableOpacity
              onPress={onClose}
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: "#F3F4F6",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <X size={18} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* Options List */}
          <ScrollView>
            {items.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={{
                  paddingHorizontal: 20,
                  paddingVertical: 16,
                  borderBottomWidth: 1,
                  borderBottomColor: "#E5E7EB",
                }}
                onPress={() => onSelect(item)}
              >
                {renderItem ? (
                  renderItem(item)
                ) : (
                  <Text style={{ fontSize: 16, color: "#111827" }}>
                    {typeof item === "object" && item.label ? item.label : item}
                  </Text>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* 🔥 底部取消按钮已删除 */}
        </View>
      </View>
    </Modal>
  );
}
