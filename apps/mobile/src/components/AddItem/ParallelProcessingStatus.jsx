/**
 * 🚀 并行处理状态显示组件
 *
 * 支持两种模式：
 * - 新模式：AI分析 → Replicate抠图 → Skia背景
 * - 旧模式：Skia背景 + GPT分析（并行）
 */

import React from "react";
import { View, Text, ActivityIndicator } from "react-native";
import {
  CheckCircle,
  AlertCircle,
  Loader,
  Brain,
  Scissors,
  Sparkles,
} from "lucide-react-native";

export function ParallelProcessingStatus({ parallelStatus, insets }) {
  // 🔧 修复：确保 parallelStatus 存在且是对象
  if (!parallelStatus || typeof parallelStatus !== "object") return null;

  // 🎯 检测是新模式还是旧模式
  const isNewMode = "ai" in parallelStatus || "replicate" in parallelStatus;

  if (isNewMode) {
    return <NewModeStatus parallelStatus={parallelStatus} insets={insets} />;
  } else {
    return <OldModeStatus parallelStatus={parallelStatus} insets={insets} />;
  }
}

/**
 * 🎯 新模式：AI → Replicate → Skia（三步顺序）
 */
function NewModeStatus({ parallelStatus, insets }) {
  const { ai, replicate, skia } = parallelStatus;

  return (
    <View
      style={{
        position: "absolute",
        bottom: insets.bottom + 100,
        left: 20,
        right: 20,
        backgroundColor: "rgba(0, 0, 0, 0.85)",
        borderRadius: 16,
        padding: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
      }}
    >
      {/* 标题 */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <Loader size={20} color="#8B5CF6" style={{ marginRight: 8 }} />
        <Text
          style={{
            fontSize: 16,
            fontWeight: "bold",
            color: "#FFFFFF",
          }}
        >
          ⚡ 一键智能处理中...
        </Text>
      </View>

      {/* AI 分析状态 */}
      {ai && (
        <StatusItem
          icon={<Brain size={18} color="#F59E0B" />}
          title="步骤1: AI分析"
          status={ai.status}
          message={ai.message}
          statusColor="#F59E0B"
        />
      )}

      {/* Replicate 抠图状态 */}
      {replicate && (
        <StatusItem
          icon={<Scissors size={18} color="#10B981" />}
          title="步骤2: Replicate抠图"
          status={replicate.status}
          message={replicate.message}
          statusColor="#10B981"
        />
      )}

      {/* Skia 背景状态 */}
      {skia && (
        <StatusItem
          icon={<Sparkles size={18} color="#3B82F6" />}
          title="步骤3: Skia添加背景"
          status={skia.status}
          message={skia.message}
          statusColor="#3B82F6"
          isLast={true}
        />
      )}

      {/* 进度提示 */}
      {(ai?.status === "processing" ||
        replicate?.status === "processing" ||
        skia?.status === "processing") && (
        <View
          style={{
            marginTop: 16,
            paddingTop: 16,
            borderTopWidth: 1,
            borderTopColor: "rgba(255, 255, 255, 0.1)",
          }}
        >
          <Text
            style={{
              fontSize: 12,
              color: "#9CA3AF",
              textAlign: "center",
            }}
          >
            💡 智能处理中，请稍候...
          </Text>
        </View>
      )}

      {/* 成功提示 */}
      {ai?.status === "success" &&
        replicate?.status === "success" &&
        skia?.status === "success" && (
          <View
            style={{
              marginTop: 16,
              paddingTop: 16,
              borderTopWidth: 1,
              borderTopColor: "rgba(255, 255, 255, 0.1)",
            }}
          >
            <Text
              style={{
                fontSize: 12,
                color: "#86EFAC",
                textAlign: "center",
                fontWeight: "600",
              }}
            >
              ✅ 处理完成！即将跳转...
            </Text>
          </View>
        )}
    </View>
  );
}

/**
 * 🔄 旧模式：Skia + GPT（并行）- 保持向后兼容
 */
function OldModeStatus({ parallelStatus, insets }) {
  const { skia, gpt } = parallelStatus;

  return (
    <View
      style={{
        position: "absolute",
        bottom: insets.bottom + 100,
        left: 20,
        right: 20,
        backgroundColor: "rgba(0, 0, 0, 0.85)",
        borderRadius: 16,
        padding: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
      }}
    >
      {/* 标题 */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <Loader size={20} color="#10B981" style={{ marginRight: 8 }} />
        <Text
          style={{
            fontSize: 16,
            fontWeight: "bold",
            color: "#FFFFFF",
          }}
        >
          🚀 智能并行处理中...
        </Text>
      </View>

      {/* Skia 状态 */}
      <StatusItem
        icon={<Sparkles size={18} color="#10B981" />}
        title="步骤1: Skia添加背景"
        status={skia.status}
        message={skia.message}
        statusColor="#10B981"
      />

      {/* GPT 状态 */}
      <StatusItem
        icon={<Brain size={18} color="#3B82F6" />}
        title="步骤2: GPT AI分析"
        status={gpt.status}
        message={gpt.message}
        statusColor="#3B82F6"
        isLast={true}
      />

      {/* 进度提示 */}
      {(skia.status === "processing" || gpt.status === "processing") && (
        <View
          style={{
            marginTop: 16,
            paddingTop: 16,
            borderTopWidth: 1,
            borderTopColor: "rgba(255, 255, 255, 0.1)",
          }}
        >
          <Text
            style={{
              fontSize: 12,
              color: "#9CA3AF",
              textAlign: "center",
            }}
          >
            💡 并行处理中，请稍候...
          </Text>
        </View>
      )}

      {/* 成功提示 */}
      {skia.status === "success" && gpt.status === "success" && (
        <View
          style={{
            marginTop: 16,
            paddingTop: 16,
            borderTopWidth: 1,
            borderTopColor: "rgba(255, 255, 255, 0.1)",
          }}
        >
          <Text
            style={{
              fontSize: 12,
              color: "#86EFAC",
              textAlign: "center",
              fontWeight: "600",
            }}
          >
            ✅ 处理完成！即将跳转...
          </Text>
        </View>
      )}
    </View>
  );
}

/**
 * 通用状态项组件
 */
function StatusItem({
  icon,
  title,
  status,
  message,
  statusColor,
  isLast = false,
}) {
  return (
    <View style={{ marginBottom: isLast ? 0 : 12 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginBottom: 6,
        }}
      >
        {status === "processing" && (
          <ActivityIndicator
            size="small"
            color={statusColor}
            style={{ marginRight: 8 }}
          />
        )}
        {status === "waiting" && (
          <View style={{ width: 18, height: 18, marginRight: 8 }} />
        )}
        {(status === "success" || status === "reusing") && (
          <CheckCircle
            size={18}
            color={statusColor}
            style={{ marginRight: 8 }}
          />
        )}
        {status === "warning" && (
          <AlertCircle size={18} color="#F59E0B" style={{ marginRight: 8 }} />
        )}
        {status === "error" && (
          <AlertCircle size={18} color="#EF4444" style={{ marginRight: 8 }} />
        )}
        <Text
          style={{
            fontSize: 14,
            fontWeight: "600",
            color: "#FFFFFF",
          }}
        >
          {title}
        </Text>
      </View>
      <Text
        style={{
          fontSize: 13,
          color:
            status === "error"
              ? "#FCA5A5"
              : status === "success" || status === "reusing"
                ? "#86EFAC"
                : status === "warning"
                  ? "#FCD34D"
                  : "#D1D5DB",
          marginLeft: 26,
        }}
      >
        {message}
      </Text>
    </View>
  );
}
