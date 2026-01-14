import React from "react";
import { View, Text, TouchableOpacity } from "react-native";

export function BatchBackgroundRemovalSettings({
  enabled,
  onSetEnabled,
  options,
  onSetOptions,
  style = {},
}) {
  // 🚀 方案B：直接使用Replicate，无需检查服务状态

  return (
    <View style={[{ marginBottom: 16 }, style]}>
      <Text
        style={{
          fontSize: 16,
          fontWeight: "600",
          color: "#111827",
          marginBottom: 12,
        }}
      >
        🎨 智能背景移除
      </Text>

      {/* 功能启用状态 */}
      <View
        style={{
          backgroundColor: enabled ? "#F0F9FF" : "#F9FAFB",
          borderRadius: 12,
          padding: 16,
          borderWidth: 1,
          borderColor: enabled ? "#6366F1" : "#E5E7EB",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <Text
            style={{
              fontSize: 14,
              fontWeight: "600",
              color: enabled ? "#4F46E5" : "#374151",
            }}
          >
            ✨ Replicate AI 引擎
          </Text>

          <TouchableOpacity
            style={{
              backgroundColor: enabled ? "#6366F1" : "#9CA3AF",
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 8,
            }}
            onPress={() => onSetEnabled(!enabled)}
          >
            <Text
              style={{
                fontSize: 12,
                color: "#FFFFFF",
                fontWeight: "600",
              }}
            >
              {enabled ? "已启用" : "启用"}
            </Text>
          </TouchableOpacity>
        </View>

        <Text
          style={{
            fontSize: 12,
            color: enabled ? "#4F46E5" : "#6B7280",
            lineHeight: 16,
            marginBottom: 8,
          }}
        >
          {enabled
            ? "✅ 使用 Replicate AI 引擎自动移除背景，专为衣物优化"
            : "使用先进的 AI 技术，高质量背景移除，专门针对服装优化"}
        </Text>

        {/* 服务信息 */}
        <View
          style={{
            backgroundColor: enabled ? "#EEF2FF" : "#F3F4F6",
            borderRadius: 8,
            padding: 8,
            marginTop: 8,
          }}
        >
          <Text
            style={{
              fontSize: 10,
              color: "#6B7280",
              fontWeight: "500",
            }}
          >
            🚀 Replicate AI 引擎 - 专业衣物背景移除
          </Text>
          <Text
            style={{
              fontSize: 10,
              color: "#6B7280",
            }}
          >
            📊 使用 u2netcloth 模型，针对服装优化
          </Text>
          <Text
            style={{
              fontSize: 10,
              color: "#6B7280",
            }}
          >
            ⚡ 高质量、高效率的背景分离技术
          </Text>
        </View>

        {/* 处理选项（当启用时显示） */}
        {enabled && (
          <View style={{ marginTop: 12 }}>
            <Text
              style={{
                fontSize: 12,
                fontWeight: "600",
                color: "#4F46E5",
                marginBottom: 8,
              }}
            >
              ⚙️ 处理选项
            </Text>

            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              <TouchableOpacity
                style={{
                  backgroundColor:
                    options.processing_type === "replicate"
                      ? "#6366F1"
                      : "#E5E7EB",
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 6,
                }}
                onPress={() =>
                  onSetOptions({ ...options, processing_type: "replicate" })
                }
              >
                <Text
                  style={{
                    fontSize: 11,
                    color:
                      options.processing_type === "replicate"
                        ? "#FFFFFF"
                        : "#6B7280",
                    fontWeight: "500",
                  }}
                >
                  🚀 Replicate AI
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  backgroundColor: options.keep_original
                    ? "#10B981"
                    : "#E5E7EB",
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 6,
                }}
                onPress={() =>
                  onSetOptions({
                    ...options,
                    keep_original: !options.keep_original,
                  })
                }
              >
                <Text
                  style={{
                    fontSize: 11,
                    color: options.keep_original ? "#FFFFFF" : "#6B7280",
                    fontWeight: "500",
                  }}
                >
                  📁 保留原图
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  backgroundColor: options.add_smart_background
                    ? "#8B5CF6"
                    : "#E5E7EB",
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 6,
                }}
                onPress={() =>
                  onSetOptions({
                    ...options,
                    add_smart_background: !options.add_smart_background,
                  })
                }
              >
                <Text
                  style={{
                    fontSize: 11,
                    color: options.add_smart_background ? "#FFFFFF" : "#6B7280",
                    fontWeight: "500",
                  }}
                >
                  🎨 智能背景
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      {/* 开发者说明 */}
      <View
        style={{
          backgroundColor: "#F0F9FF",
          borderRadius: 8,
          padding: 10,
          marginTop: 8,
          borderWidth: 1,
          borderColor: "#BFDBFE",
        }}
      >
        <Text
          style={{
            fontSize: 11,
            color: "#0369A1",
            fontWeight: "500",
            marginBottom: 2,
          }}
        >
          💡 关于 Replicate
        </Text>
        <Text style={{ fontSize: 10, color: "#075985" }}>
          Replicate 使用先进的 AI
          模型进行背景移除，专门针对服装照片进行了优化，提供更精准的分割效果。
        </Text>
      </View>
    </View>
  );
}
