import React from "react";
import { View, Text, TouchableOpacity, Modal } from "react-native";

export function CenteredModal({
  visible,
  onClose,
  title,
  message,
  confirmText = "确定",
  cancelText = "取消",
  onConfirm,
  confirmStyle = "destructive",
}) {
  return (
    <Modal
      transparent={true}
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 20,
        }}
      >
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            padding: 24,
            width: "100%",
            maxWidth: 320,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.25,
            shadowRadius: 12,
            elevation: 8,
          }}
        >
          {/* 标题 */}
          <Text
            style={{
              fontSize: 18,
              fontWeight: "bold",
              color: "#111827",
              textAlign: "center",
              marginBottom: 12,
            }}
          >
            {title}
          </Text>

          {/* 消息内容 */}
          <Text
            style={{
              fontSize: 14,
              color: "#6B7280",
              textAlign: "center",
              lineHeight: 20,
              marginBottom: 24,
            }}
          >
            {message}
          </Text>

          {/* 按钮组 */}
          <View
            style={{
              flexDirection: "row",
              gap: 12,
            }}
          >
            {/* 取消按钮 */}
            <TouchableOpacity
              onPress={onClose}
              style={{
                flex: 1,
                paddingVertical: 12,
                paddingHorizontal: 16,
                backgroundColor: "#F3F4F6",
                borderRadius: 8,
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  color: "#6B7280",
                }}
              >
                {cancelText}
              </Text>
            </TouchableOpacity>

            {/* 确认按钮 */}
            <TouchableOpacity
              onPress={onConfirm}
              style={{
                flex: 1,
                paddingVertical: 12,
                paddingHorizontal: 16,
                backgroundColor:
                  confirmStyle === "destructive" ? "#EF4444" : "#3B82F6",
                borderRadius: 8,
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  color: "#FFFFFF",
                }}
              >
                {confirmText}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
