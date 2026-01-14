import React from "react";
import { View, Text, TouchableOpacity, Modal } from "react-native";
import { Trash2, Heart, Folder } from "lucide-react-native";

export function OrganizeActionsModal({
  visible,
  onClose,
  selectedCount,
  onCategoryAdjust,
  onFavorite,
  onDelete,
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
            minWidth: 280,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.25,
            shadowRadius: 8,
            elevation: 8,
          }}
        >
          <Text
            style={{
              fontSize: 18,
              fontWeight: "bold",
              color: "#111827",
              textAlign: "center",
              marginBottom: 8,
            }}
          >
            整理衣物
          </Text>

          <Text
            style={{
              fontSize: 14,
              color: "#6B7280",
              textAlign: "center",
              marginBottom: 24,
            }}
          >
            已选择 {selectedCount} 件衣物
          </Text>

          <View style={{ gap: 12 }}>
            <TouchableOpacity
              style={{
                backgroundColor: "#10B981",
                borderRadius: 12,
                paddingVertical: 14,
                paddingHorizontal: 20,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
              onPress={onCategoryAdjust}
              disabled={busy}
            >
              <Folder size={20} color="#FFFFFF" />
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 16,
                  fontWeight: "600",
                }}
              >
                调整分类
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                backgroundColor: "#8B5CF6",
                borderRadius: 12,
                paddingVertical: 14,
                paddingHorizontal: 20,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
              onPress={onFavorite}
              disabled={busy}
            >
              <Heart size={20} color="#FFFFFF" />
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 16,
                  fontWeight: "600",
                }}
              >
                添加到收藏
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                backgroundColor: busy ? "#9CA3AF" : "#EF4444",
                borderRadius: 12,
                paddingVertical: 14,
                paddingHorizontal: 20,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                opacity: busy ? 0.6 : 1,
              }}
              onPress={onDelete}
              disabled={busy}
            >
              <Trash2 size={20} color="#FFFFFF" />
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 16,
                  fontWeight: "600",
                }}
              >
                {busy ? "删除中..." : "删除衣物"}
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
    </Modal>
  );
}
