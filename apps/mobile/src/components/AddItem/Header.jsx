import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { ArrowLeft } from "lucide-react-native";

export function Header({ step, insets, onBack }) {
  const getTitle = () => {
    switch (step) {
      case "select":
        return ""; // 删除重复标题，内容区已有"添加新衣物"
      case "library-options":
        return ""; // 删除重复标题，内容区已有"选择相册模式"
      case "edit":
        return "编辑图片";
      case "form":
        return "填写信息";
      case "batch":
        return "批量导入";
      default:
        return "";
    }
  };

  // 在select步骤时完全隐藏header，避免重复的返回按钮
  if (step === "select") {
    return null;
  }

  return (
    <View
      style={{
        paddingTop: insets.top + 16,
        paddingHorizontal: 20,
        paddingBottom: 16,
        backgroundColor: "#FFFFFF",
        borderBottomWidth: 1,
        borderBottomColor: "#E5E7EB",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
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

      <Text style={{ fontSize: 20, fontWeight: "bold", color: "#111827" }}>
        {getTitle()}
      </Text>

      <View style={{ width: 36 }} />
    </View>
  );
}
