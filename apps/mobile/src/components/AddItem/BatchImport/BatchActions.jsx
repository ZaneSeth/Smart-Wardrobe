import React from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import {
  Trash2,
  Upload,
  Check,
  Wifi,
  ImageIcon,
  Sparkles,
} from "lucide-react-native";
import { networkDiagnostics } from "../../../utils/networkDiagnostics";

export function BatchActions({
  insets,
  selectedImages,
  uploadLoading,
  onClearAll,
  onRetryFailed,
  onBatchUpload,
  onComplete,
  processingMode,
  onProcessingModeChange,
}) {
  const allCompleted = selectedImages.every((img) =>
    ["completed", "failed"].includes(img.status),
  );

  const failedImages = selectedImages.filter((img) => img.status === "failed");

  const handleClearAll = () => {
    Alert.alert("确认清空", "确定要清空所有选择的图片吗？", [
      { text: "取消", style: "cancel" },
      {
        text: "清空",
        style: "destructive",
        onPress: onClearAll,
      },
    ]);
  };

  // 网络诊断功能
  const handleNetworkDiagnostics = async () => {
    Alert.alert("网络诊断", "开始诊断上传连接问题...", [
      { text: "取消", style: "cancel" },
      {
        text: "开始诊断",
        onPress: async () => {
          console.log("🔍 Starting network diagnostics for upload issues...");

          try {
            const diagnosticsResult =
              await networkDiagnostics.testUploadConnectivity();

            // 生成诊断报告
            const { tests, summary } = diagnosticsResult;

            let reportMessage = `网络诊断完成！\n\n`;
            reportMessage += `测试结果：${summary.passedTests}/${summary.totalTests} 通过\n`;
            reportMessage += `整体状态：${
              summary.overallStatus === "healthy"
                ? "✅ 健康"
                : summary.overallStatus === "critical"
                  ? "❌ 严重问题"
                  : "⚠️ 部分问题"
            }\n\n`;

            reportMessage += `详细结果：\n`;
            tests.forEach((test, index) => {
              reportMessage += `${index + 1}. ${test.test}: ${test.success ? "✅" : "❌"}\n`;
              if (!test.success && test.error) {
                reportMessage += `   错误: ${test.error}\n`;
              }
            });

            if (summary.recommendations.length > 0) {
              reportMessage += `\n建议：\n`;
              summary.recommendations.forEach((rec, index) => {
                reportMessage += `${index + 1}. ${rec}\n`;
              });
            }

            Alert.alert("诊断报告", reportMessage, [
              { text: "确定" },
              {
                text: "重新测试上传",
                onPress: () => {
                  if (selectedImages.length > 0) {
                    onBatchUpload();
                  } else {
                    Alert.alert("提示", "请先选择图片再重试上传");
                  }
                },
              },
            ]);
          } catch (error) {
            console.error("❌ Network diagnostics failed:", error);
            Alert.alert(
              "诊断失败",
              `网络诊断过程中出现错误：${error.message}\n\n这可能是严重的网络连接问题。请检查您的网络连接后重试。`,
              [{ text: "确定" }],
            );
          }
        },
      },
    ]);
  };

  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: insets.bottom + 16,
        borderTopWidth: 1,
        borderTopColor: "#E5E7EB",
      }}
    >
      {/* 处理模式选择器 */}
      <View
        style={{
          flexDirection: "row",
          gap: 12,
          marginBottom: 12,
        }}
      >
        {/* 原图保存 */}
        <TouchableOpacity
          style={{
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor:
              processingMode === "original" ? "#3B82F6" : "#F3F4F6",
            borderRadius: 10,
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderWidth: 2,
            borderColor: processingMode === "original" ? "#3B82F6" : "#E5E7EB",
          }}
          onPress={() => onProcessingModeChange("original")}
          activeOpacity={0.7}
        >
          <ImageIcon
            size={20}
            color={processingMode === "original" ? "#FFFFFF" : "#6B7280"}
            strokeWidth={2}
          />
          <Text
            style={{
              marginLeft: 8,
              fontSize: 15,
              fontWeight: "600",
              color: processingMode === "original" ? "#FFFFFF" : "#6B7280",
            }}
          >
            原图保存
          </Text>
        </TouchableOpacity>

        {/* 更换背景 */}
        <TouchableOpacity
          style={{
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor:
              processingMode === "background" ? "#8B5CF6" : "#F3F4F6",
            borderRadius: 10,
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderWidth: 2,
            borderColor:
              processingMode === "background" ? "#8B5CF6" : "#E5E7EB",
          }}
          onPress={() => onProcessingModeChange("background")}
          activeOpacity={0.7}
        >
          <Sparkles
            size={20}
            color={processingMode === "background" ? "#FFFFFF" : "#6B7280"}
            strokeWidth={2}
          />
          <Text
            style={{
              marginLeft: 8,
              fontSize: 15,
              fontWeight: "600",
              color: processingMode === "background" ? "#FFFFFF" : "#6B7280",
            }}
          >
            更换背景
          </Text>
        </TouchableOpacity>
      </View>

      {/* 操作按钮 */}
      <View style={{ flexDirection: "row", gap: 12 }}>
        <TouchableOpacity
          style={{
            backgroundColor: "#F3F4F6",
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderRadius: 12,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
          }}
          onPress={handleClearAll}
        >
          <Trash2 size={18} color="#6B7280" />
          <Text
            style={{
              fontSize: 14,
              fontWeight: "600",
              color: "#6B7280",
            }}
          >
            清空
          </Text>
        </TouchableOpacity>

        {/* 网络诊断按钮 - 仅在有失败图片时显示 */}
        {failedImages.length > 0 && (
          <TouchableOpacity
            style={{
              backgroundColor: "#6366F1",
              paddingVertical: 12,
              paddingHorizontal: 16,
              borderRadius: 12,
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
            }}
            onPress={handleNetworkDiagnostics}
          >
            <Wifi size={18} color="#FFFFFF" />
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: "#FFFFFF",
              }}
            >
              网络诊断
            </Text>
          </TouchableOpacity>
        )}

        {failedImages.length > 0 && (
          <TouchableOpacity
            style={{
              backgroundColor: "#F59E0B",
              paddingVertical: 12,
              paddingHorizontal: 16,
              borderRadius: 12,
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
            }}
            onPress={onRetryFailed}
          >
            <Upload size={18} color="#FFFFFF" />
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: "#FFFFFF",
              }}
            >
              重试失败
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={{
            flex: 1,
            backgroundColor: allCompleted ? "#10B981" : "#8B5CF6",
            paddingVertical: 12,
            paddingHorizontal: 20,
            borderRadius: 12,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            opacity: uploadLoading ? 0.6 : 1,
          }}
          onPress={allCompleted ? onComplete : onBatchUpload}
          disabled={uploadLoading}
        >
          {allCompleted ? (
            <Check size={20} color="#FFFFFF" />
          ) : (
            <Upload size={20} color="#FFFFFF" />
          )}
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: "#FFFFFF",
            }}
          >
            {allCompleted ? "完成" : "开始批量上传"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
