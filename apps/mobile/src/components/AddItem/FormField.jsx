import React from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import { ChevronDown } from "lucide-react-native";

export function FormField({
  label,
  value,
  placeholder,
  onChangeText,
  showAIBadge,
  type = "text",
  onPress,
  required = false,
}) {
  return (
    <View style={{ marginBottom: 20 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginBottom: 8,
        }}
      >
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: "#111827",
          }}
        >
          {label}
          {required && <Text style={{ color: "#EF4444" }}> *</Text>}
        </Text>
        {showAIBadge && (
          <Text style={{ fontSize: 12, color: "#10B981", marginLeft: 8 }}>
            ✨ AI识别
          </Text>
        )}
      </View>

      {type === "text" ? (
        <TextInput
          style={{
            backgroundColor: "#F9FAFB",
            borderWidth: 1,
            borderColor: required && !value ? "#FED7D7" : "#E5E7EB",
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 12,
            fontSize: 16,
            color: "#111827",
          }}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
        />
      ) : (
        <TouchableOpacity
          style={{
            backgroundColor: "#F9FAFB",
            borderWidth: 1,
            borderColor: required && !value ? "#FED7D7" : "#E5E7EB",
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 12,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
          onPress={onPress}
        >
          <Text
            style={{
              fontSize: 16,
              color: value ? "#111827" : "#9CA3AF",
            }}
          >
            {value || placeholder}
          </Text>
          <ChevronDown size={20} color="#9CA3AF" />
        </TouchableOpacity>
      )}
    </View>
  );
}
