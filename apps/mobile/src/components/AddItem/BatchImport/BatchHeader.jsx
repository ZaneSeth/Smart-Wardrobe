import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { ArrowLeft } from "lucide-react-native";

export function BatchHeader({
  insets,
  onBack,
  selectedCount,
  concurrency,
  onConcurrencyChange,
}) {
  return (
    <View style={{ backgroundColor: "#FFFFFF" }}>
      {/* 原有头部 */}
      <View
        style={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 20,
          paddingBottom: 16,
          borderBottomWidth: 1,
          borderBottomColor: "#E5E7EB",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <TouchableOpacity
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
          onPress={onBack}
        >
          <ArrowLeft size={20} color="#374151" />
        </TouchableOpacity>

        <View style={{ alignItems: "center" }}>
          <Text
            style={{
              fontSize: 18,
              fontWeight: "bold",
              color: "#111827",
            }}
          >
            批量录入衣物
          </Text>
          {selectedCount > 0 && (
            <Text style={{ fontSize: 13, color: "#6B7280", marginTop: 2 }}>
              已选择 {selectedCount} 张
            </Text>
          )}
        </View>

        <View style={{ width: 40 }} />
      </View>

      {/* 🎯 新增：并发控制器 */}
      {selectedCount > 1 && concurrency && onConcurrencyChange && (
        <View
          style={{
            paddingHorizontal: 20,
            paddingVertical: 16,
            borderBottomWidth: 1,
            borderBottomColor: "#E5E7EB",
            backgroundColor: "#F9FAFB",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 12,
            }}
          >
            <Text style={{ fontSize: 14, fontWeight: "600", color: "#374151" }}>
              并发处理速度
            </Text>
            <View
              style={{
                paddingHorizontal: 12,
                paddingVertical: 4,
                backgroundColor: "#007AFF",
                borderRadius: 12,
              }}
            >
              <Text style={{ fontSize: 13, fontWeight: "600", color: "#fff" }}>
                {concurrency} 张/批
              </Text>
            </View>
          </View>

          {/* 滑块控制 */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 8,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                color: "#9CA3AF",
                marginRight: 8,
                width: 24,
              }}
            >
              慢
            </Text>
            <View
              style={{
                flex: 1,
                flexDirection: "row",
                height: 44,
                alignItems: "center",
                gap: 4,
              }}
            >
              {[1, 2, 3, 4, 5].map((value) => (
                <TouchableOpacity
                  key={value}
                  onPress={() => onConcurrencyChange(value)}
                  style={{
                    flex: 1,
                    height: 44,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <View
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      backgroundColor:
                        concurrency === value ? "#007AFF" : "#E5E7EB",
                      alignItems: "center",
                      justifyContent: "center",
                      borderWidth: concurrency === value ? 0 : 1,
                      borderColor: "#D1D5DB",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: concurrency === value ? "700" : "600",
                        color: concurrency === value ? "#fff" : "#6B7280",
                      }}
                    >
                      {value}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
            <Text
              style={{
                fontSize: 11,
                color: "#9CA3AF",
                marginLeft: 8,
                width: 24,
                textAlign: "right",
              }}
            >
              快
            </Text>
          </View>

          {/* 描述文本 */}
          <View
            style={{
              paddingHorizontal: 12,
              paddingVertical: 8,
              backgroundColor: "#fff",
              borderRadius: 8,
              borderWidth: 1,
              borderColor: "#E5E7EB",
            }}
          >
            <Text style={{ fontSize: 12, color: "#6B7280", lineHeight: 16 }}>
              {concurrency === 1 && "🐢 逐张处理，最稳定但速度较慢"}
              {concurrency === 2 && "🚶 2张并发，平衡速度和稳定性"}
              {concurrency === 3 && "⚡ 3张并发，推荐设置（最佳平衡）"}
              {concurrency === 4 && "🏃 4张并发，速度较快"}
              {concurrency === 5 && "🚀 5张并发，最快但网络要求高"}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}
