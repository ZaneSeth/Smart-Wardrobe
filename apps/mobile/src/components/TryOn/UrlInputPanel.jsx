import React from "react";
import { View, Text, TouchableOpacity, TextInput } from "react-native";
import { Globe, ArrowLeft } from "lucide-react-native";

export function UrlInputPanel({
  urlInput,
  onChangeText,
  onImport,
  onBack,
  uploading,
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
          输入图片链接
        </Text>
        <TouchableOpacity
          onPress={onBack}
          style={{
            padding: 4,
            backgroundColor: "#F3F4F6",
            borderRadius: 6,
          }}
        >
          <ArrowLeft size={16} color="#6B7280" />
        </TouchableOpacity>
      </View>

      <TextInput
        style={{
          backgroundColor: "#F9FAFB",
          borderRadius: 12,
          padding: 16,
          fontSize: 14,
          color: "#111827",
          borderWidth: 1,
          borderColor: "#E5E7EB",
          marginBottom: 16,
        }}
        value={urlInput}
        onChangeText={onChangeText}
        placeholder="请输入图片链接 (http:// 或 https://)"
        placeholderTextColor="#9CA3AF"
        autoCapitalize="none"
        autoCorrect={false}
      />

      <TouchableOpacity
        onPress={onImport}
        style={{
          backgroundColor: uploading ? "#9CA3AF" : "#8B5CF6",
          borderRadius: 12,
          paddingVertical: 12,
          paddingHorizontal: 16,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          opacity: uploading ? 0.6 : 1,
        }}
        disabled={uploading}
      >
        <Globe size={16} color="#FFFFFF" style={{ marginRight: 8 }} />
        <Text
          style={{
            fontSize: 14,
            fontWeight: "600",
            color: "#FFFFFF",
          }}
        >
          {uploading ? "导入中..." : "导入图片"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
