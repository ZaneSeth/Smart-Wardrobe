import React from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import { FixResults } from "./FixResults";

export function FixPanel({
  testItems,
  duplicateUrlCount,
  fixing,
  fixResults,
  onFix,
}) {
  if (!testItems.some((item) => item.processed_image_url === item.image_url)) {
    return null;
  }

  const handleViewDetails = () => {
    const problemItems = testItems.filter(
      (item) => item.processed_image_url === item.image_url,
    );
    console.log("🔧 [GradientTest] Found problem items:", problemItems);

    // 显示问题详情
    const itemNames = problemItems
      .map((item) => `• ${item.name} (ID: ${item.id})`)
      .join("\n");
    Alert.alert(
      "数据问题详情",
      `发现以下衣物的原图和抠图URL相同：\n\n${itemNames}\n\n自动修复将尝试从处理后的URL中恢复原图URL。`,
      [
        { text: "了解", style: "default" },
        {
          text: "开始修复",
          style: "destructive",
          onPress: onFix,
        },
      ],
    );
  };

  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
        borderLeftWidth: 4,
        borderLeftColor: "#F59E0B",
      }}
    >
      <Text
        style={{
          fontSize: 16,
          fontWeight: "600",
          color: "#111827",
          marginBottom: 8,
        }}
      >
        🔧 数据修复中心
      </Text>

      <Text style={{ fontSize: 13, color: "#6B7280", marginBottom: 12 }}>
        检测到 {duplicateUrlCount}{" "}
        件衣物存在URL重复问题，这可能影响图片正常显示。
      </Text>

      <FixResults fixResults={fixResults} />

      {/* 按钮区域 */}
      <View style={{ flexDirection: "row", gap: 8 }}>
        <TouchableOpacity
          style={{
            flex: 1,
            backgroundColor: "#10B981",
            borderRadius: 8,
            padding: 12,
            alignItems: "center",
            opacity: fixing ? 0.6 : 1,
          }}
          onPress={onFix}
          disabled={fixing}
        >
          <Text
            style={{
              fontSize: 14,
              fontWeight: "600",
              color: "#FFFFFF",
            }}
          >
            {fixing ? "🔄 修复中..." : "🛠️ 自动修复"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            flex: 1,
            backgroundColor: "#F59E0B",
            borderRadius: 8,
            padding: 12,
            alignItems: "center",
          }}
          onPress={handleViewDetails}
        >
          <Text
            style={{
              fontSize: 14,
              fontWeight: "600",
              color: "#FFFFFF",
            }}
          >
            🔍 查看详情
          </Text>
        </TouchableOpacity>
      </View>

      <Text
        style={{
          fontSize: 11,
          color: "#9CA3AF",
          textAlign: "center",
          marginTop: 8,
        }}
      >
        💡 自动修复会尝试从处理后的URL中恢复原图URL
      </Text>
    </View>
  );
}
