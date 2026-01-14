import { View, Text } from "react-native";
import { TestTube2 } from "lucide-react-native";

export function TestHeader() {
  return (
    <View
      style={{
        padding: 20,
        backgroundColor: "#fff",
        borderBottomWidth: 1,
        borderBottomColor: "#E5E7EB",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <TestTube2 size={28} color="#F59E0B" />
        <Text style={{ fontSize: 24, fontWeight: "bold", color: "#111827" }}>
          上传诊断工具
        </Text>
      </View>
      <Text style={{ fontSize: 14, color: "#6B7280", marginTop: 4 }}>
        用于调试上传和AI分析问题
      </Text>
    </View>
  );
}
