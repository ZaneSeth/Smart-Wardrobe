import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { X, Brain, CheckCircle } from "lucide-react-native";

export function Header({ insets, onClose, hasResults, onApplyResults }) {
  return (
    <View
      style={{
        paddingTop: insets.top + 16,
        paddingHorizontal: 20,
        paddingBottom: 16,
        backgroundColor: "#FFFFFF",
        borderBottomWidth: 1,
        borderBottomColor: "#E5E7EB",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <TouchableOpacity
          onPress={onClose}
          style={{
            padding: 8,
            backgroundColor: "#F3F4F6",
            borderRadius: 8,
          }}
        >
          <X size={20} color="#374151" />
        </TouchableOpacity>

        <Text
          style={{
            fontSize: 18,
            fontWeight: "bold",
            color: "#111827",
            flex: 1,
            textAlign: "center",
            marginHorizontal: 16,
          }}
        >
          <Brain size={20} color="#8B5CF6" /> Core ML 智能处理
        </Text>

        {hasResults && (
          <TouchableOpacity
            onPress={onApplyResults}
            style={{
              padding: 8,
              backgroundColor: "#10B981",
              borderRadius: 8,
            }}
          >
            <CheckCircle size={20} color="#FFFFFF" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
