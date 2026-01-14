import React from "react";
import { View, Text } from "react-native";
import { Sparkles } from "lucide-react-native";

export const DiagnosisHeader = ({ insets }) => {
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
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Sparkles size={28} color="#8B5CF6" />
        <Text style={{ fontSize: 24, fontWeight: "600", color: "#1F2937" }}>
          深度性能诊断
        </Text>
      </View>
      <Text style={{ fontSize: 14, color: "#6B7280", marginTop: 4 }}>
        全面分析和优化应用性能瓶颈
      </Text>
    </View>
  );
};
