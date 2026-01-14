import React from "react";
import { View, Text } from "react-native";

export function DetailInfoCard({ icon: Icon, iconColor, title, children }) {
  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
        flexDirection: "row",
        alignItems: "center",
      }}
    >
      <View
        style={{
          backgroundColor: iconColor,
          borderRadius: 8,
          padding: 8,
          marginRight: 12,
        }}
      >
        <Icon size={20} color="#FFFFFF" />
      </View>
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontSize: 14,
            fontWeight: "600",
            color: "#111827",
            marginBottom: 2,
          }}
        >
          {title}
        </Text>
        {children}
      </View>
    </View>
  );
}

// 🔥 新增：单行紧凑信息卡片
export function DetailInfoRow({
  icon: Icon,
  iconColor,
  title,
  value,
  showEmpty = false,
}) {
  // 如果没有值且不强制显示，则不渲染
  if (!value && !showEmpty) {
    return null;
  }

  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 14,
        marginBottom: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 1,
        flexDirection: "row",
        alignItems: "center",
      }}
    >
      <View
        style={{
          backgroundColor: iconColor,
          borderRadius: 8,
          padding: 6,
          marginRight: 10,
        }}
      >
        <Icon size={16} color="#FFFFFF" />
      </View>
      <Text
        style={{
          fontSize: 14,
          fontWeight: "600",
          color: "#374151",
          marginRight: 8,
          minWidth: 70,
        }}
      >
        {title}
      </Text>
      <Text
        style={{
          fontSize: 14,
          color: value ? "#111827" : "#9CA3AF",
          flex: 1,
        }}
      >
        {value || "未填写"}
      </Text>
    </View>
  );
}
