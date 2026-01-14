import React from "react";
import { View, TouchableOpacity, Text } from "react-native";
import { RefreshCw, Sparkles } from "lucide-react-native";

export const ActionButtons = ({ onRefresh, onOptimize, showOptimize }) => {
  return (
    <View style={{ gap: 12 }}>
      <TouchableOpacity
        style={{
          backgroundColor: "#8B5CF6",
          borderRadius: 8,
          padding: 16,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
        }}
        onPress={onRefresh}
      >
        <RefreshCw size={20} color="#FFFFFF" />
        <Text style={{ color: "#FFFFFF", fontWeight: "600", fontSize: 16 }}>
          重新诊断
        </Text>
      </TouchableOpacity>

      {showOptimize && (
        <TouchableOpacity
          style={{
            backgroundColor: "#10B981",
            borderRadius: 8,
            padding: 16,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
          onPress={onOptimize}
        >
          <Sparkles size={20} color="#FFFFFF" />
          <Text
            style={{
              color: "#FFFFFF",
              fontWeight: "600",
              fontSize: 16,
            }}
          >
            应用所有优化
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};
