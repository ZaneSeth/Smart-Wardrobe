import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Link } from "expo-router";

export function NavigationButtons() {
  return (
    <View>
      {/* 批量上传测试入口 */}
      <Link href="/batch-upload-test" asChild>
        <TouchableOpacity
          style={{
            backgroundColor: "#8B5CF6",
            borderRadius: 12,
            padding: 16,
            marginBottom: 12,
            alignItems: "center",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 2,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: "#FFFFFF",
            }}
          >
            🧪 进入批量上传测试页
          </Text>
          <Text
            style={{
              fontSize: 12,
              color: "#E9D5FF",
              marginTop: 4,
            }}
          >
            诊断批量上传功能问题
          </Text>
        </TouchableOpacity>
      </Link>

      {/* 压缩测试入口 */}
      <Link href="/compression-test" asChild>
        <TouchableOpacity
          style={{
            backgroundColor: "#10B981",
            borderRadius: 12,
            padding: 16,
            marginBottom: 20,
            alignItems: "center",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 2,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: "#FFFFFF",
            }}
          >
            🎯 压缩测试中心
          </Text>
          <Text
            style={{
              fontSize: 12,
              color: "#D1FAE5",
              marginTop: 4,
            }}
          >
            测试不同压缩配置的上传效果
          </Text>
        </TouchableOpacity>
      </Link>
    </View>
  );
}
