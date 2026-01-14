import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Image } from "expo-image";
import {
  RefreshCw,
  Brain,
  Scissors,
  Sparkles,
  RotateCw,
  CheckCircle,
  Zap,
} from "lucide-react-native";
import { ParallelProcessingStatus } from "./ParallelProcessingStatus";
import { ProcessingModeSelector } from "./BatchImport/ProcessingModeSelector";

export function EditStep({
  imageUri,
  processedImageUri,
  backgroundRemovedImageUri,
  loading,
  aiAnalyzing,
  backgroundRemoving,
  backgroundRemoved,
  orientationResult,
  insets,
  onRotate,
  onProcess,
  onRemoveBackground,
  onReselect,
  parallelStatus,
  onStartParallelProcess, // 🚀 原有：假设已有AI分析
  onSmartProcess, // 🎯 新增：一键完成所有步骤
  // 🎯 新增：处理模式相关
  processingMode,
  onProcessingModeChange,
}) {
  // 🔧 修复：确保所有布尔值都是正确的类型
  const isLoading = Boolean(loading);
  const isAiAnalyzing = Boolean(aiAnalyzing);
  const isBackgroundRemoving = Boolean(backgroundRemoving);
  const isBackgroundRemoved = Boolean(backgroundRemoved);
  const hasParallelStatus = Boolean(parallelStatus);

  // 🔧 修复：确保 processingMode 是字符串
  const currentProcessingMode =
    typeof processingMode === "string" ? processingMode : "original";

  // 🎯 修复显示逻辑：优先显示背景移除后的图片，然后是处理后的图片，最后是原图
  const displayImageUri =
    backgroundRemovedImageUri || processedImageUri || imageUri;
  const isShowingBackgroundRemoved =
    backgroundRemovedImageUri && displayImageUri === backgroundRemovedImageUri;

  // 🔍 详细的图片状态日志
  React.useEffect(() => {
    console.log("🔍 EditStep 图片状态详情:", {
      原图: imageUri ? "存在" : "无",
      AI处理图: processedImageUri ? "存在" : "无",
      背景移除图: backgroundRemovedImageUri ? "存在" : "无",
      当前显示: isShowingBackgroundRemoved
        ? "背景移除图"
        : displayImageUri === processedImageUri
          ? "AI处理图"
          : "原图",
      backgroundRemoved状态: backgroundRemoved,
      backgroundRemoving状态: backgroundRemoving,
    });

    if (backgroundRemovedImageUri) {
      console.log("🎯 背景移除图片详情:", {
        URI类型: backgroundRemovedImageUri.startsWith("data:")
          ? "data URI"
          : "URL",
        URI长度: backgroundRemovedImageUri.length,
        前50字符: backgroundRemovedImageUri.substring(0, 50),
      });
    }
  }, [
    imageUri,
    processedImageUri,
    backgroundRemovedImageUri,
    backgroundRemoved,
    backgroundRemoving,
  ]);

  return (
    <View style={{ flex: 1 }}>
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#000000",
        }}
      >
        {displayImageUri && (
          <Image
            source={{ uri: displayImageUri }}
            style={{ width: "90%", height: "70%", borderRadius: 12 }}
            contentFit="contain"
            onLoad={(event) => {
              const { width, height } = event.source;
              if (isShowingBackgroundRemoved) {
                console.log("🎯 背景移除图片加载成功:", {
                  显示尺寸: `${width}x${height}`,
                  URI类型: displayImageUri.startsWith("data:")
                    ? "data URI"
                    : "URL",
                  URI长度: displayImageUri.length,
                });
              } else if (displayImageUri === processedImageUri) {
                console.log("📷 AI处理图片加载成功:", {
                  显示尺寸: `${width}x${height}`,
                });
              } else {
                console.log("📷 原图加载成功:", {
                  显示尺寸: `${width}x${height}`,
                });
              }
            }}
            onError={(error) => {
              console.error("❌ 图片加载失败:", error);
              if (isShowingBackgroundRemoved) {
                console.error("❌ 背景移除图片加载失败详情:", {
                  URI类型: displayImageUri.startsWith("data:")
                    ? "data URI"
                    : "URL",
                  URI长度: displayImageUri.length,
                  前100字符: displayImageUri.substring(0, 100),
                  错误信息: error?.message || "未知错误",
                });

                // 🎯 检测可能的重复前缀问题
                if (
                  displayImageUri.includes("data:image/png;base64,data:image/")
                ) {
                  console.error(
                    "🚨 检测到重复的data URI前缀！这是导致加载失败的原因",
                  );
                  console.error(
                    "错误的URI格式:",
                    displayImageUri.substring(0, 150),
                  );
                }

                console.log("⚡ 尝试回退显示原图...");
              }
            }}
            onLoadStart={() => {
              if (isShowingBackgroundRemoved) {
                console.log("🔄 开始加载背景移除图片...");
              }
            }}
          />
        )}

        {/* 🔄 方向调整状态提示 */}
        {orientationResult && orientationResult.adjusted && (
          <View
            style={{
              position: "absolute",
              top: 20,
              left: 20,
              backgroundColor: "rgba(59, 130, 246, 0.9)",
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 20,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <RotateCw size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
            <Text style={{ fontSize: 12, fontWeight: "600", color: "#FFFFFF" }}>
              已自动调整
            </Text>
          </View>
        )}

        {/* 🎯 修复背景移除提示：只有当显示的是背景移除图片时才显示 */}
        {isShowingBackgroundRemoved && (
          <View
            style={{
              position: "absolute",
              top: 20,
              right: 20,
              backgroundColor: "rgba(16, 185, 129, 0.9)",
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 20,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <Sparkles size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
            <Text style={{ fontSize: 12, fontWeight: "600", color: "#FFFFFF" }}>
              背景已移除
            </Text>
          </View>
        )}
      </View>

      {/* 🚀 并行处理状态显示 */}
      <ParallelProcessingStatus
        parallelStatus={parallelStatus}
        insets={insets}
      />

      <View
        style={{
          backgroundColor: "#FFFFFF",
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: insets.bottom + 20,
        }}
      >
        {/* 🎯 新增：处理模式选择器 */}
        <ProcessingModeSelector
          mode={currentProcessingMode}
          onModeChange={onProcessingModeChange}
        />

        {/* 🔄 方向检测结果信息卡片 */}
        {orientationResult && (
          <View
            style={{
              backgroundColor: orientationResult.adjusted
                ? "#EBF8FF"
                : "#F8F9FA",
              paddingHorizontal: 16,
              paddingVertical: 12,
              borderRadius: 12,
              marginBottom: 16,
              borderWidth: 1,
              borderColor: orientationResult.adjusted ? "#BFDBFE" : "#E9ECEF",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 4,
              }}
            >
              {orientationResult.adjusted ? (
                <CheckCircle
                  size={16}
                  color="#10B981"
                  style={{ marginRight: 6 }}
                />
              ) : (
                <RotateCw
                  size={16}
                  color="#6B7280"
                  style={{ marginRight: 6 }}
                />
              )}
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: orientationResult.adjusted ? "#059669" : "#374151",
                }}
              >
                {orientationResult.adjusted ? "方向已自动调整" : "方向检测完成"}
              </Text>
            </View>

            {orientationResult.detectionResult && (
              <Text
                style={{
                  fontSize: 13,
                  color: "#6B7280",
                  lineHeight: 18,
                }}
              >
                {orientationResult.detectionResult.reason ||
                  (orientationResult.adjusted
                    ? "检测到方向问题并已自动调整"
                    : "图片方向正确")}
              </Text>
            )}

            {orientationResult.detectionResult?.appliedAdjustments && (
              <Text
                style={{
                  fontSize: 12,
                  color: "#9CA3AF",
                  marginTop: 2,
                }}
              >
                应用了:{" "}
                {orientationResult.detectionResult.appliedAdjustments
                  .rotation !== 0 &&
                  `旋转${orientationResult.detectionResult.appliedAdjustments.rotation}度`}
                {orientationResult.detectionResult.appliedAdjustments.flip &&
                  ` ${orientationResult.detectionResult.appliedAdjustments.flip === "horizontal" ? "水平翻转" : "垂直翻转"}`}
              </Text>
            )}
          </View>
        )}

        {/* 旋转按钮 */}
        <TouchableOpacity
          style={{
            backgroundColor: "#F8F9FA",
            paddingVertical: 14,
            borderRadius: 12,
            marginBottom: 12,
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
            borderWidth: 1,
            borderColor: "#E9ECEF",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 2,
            elevation: 1,
            opacity: isLoading || isBackgroundRemoving ? 0.7 : 1,
          }}
          onPress={onRotate}
          disabled={isLoading || isBackgroundRemoving}
        >
          <RefreshCw size={20} color="#495057" style={{ marginRight: 8 }} />
          <Text
            style={{
              fontSize: 15,
              fontWeight: "600",
              color: "#495057",
              letterSpacing: 0.3,
            }}
          >
            手动旋转图片
          </Text>
        </TouchableOpacity>

        {/* 🎯 根据处理模式显示不同的按钮 */}
        {currentProcessingMode === "original" ? (
          /* 原图保存模式 - 直接 AI 识别 */
          <TouchableOpacity
            style={{
              backgroundColor: "#F59E0B",
              paddingVertical: 18,
              borderRadius: 12,
              marginBottom: 12,
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              shadowColor: "#F59E0B",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.3,
              shadowRadius: 6,
              elevation: 5,
              opacity: isLoading || isAiAnalyzing ? 0.7 : 1,
            }}
            onPress={onProcess}
            disabled={isLoading || isAiAnalyzing}
          >
            <Brain size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={{ fontSize: 16, fontWeight: "700", color: "#FFFFFF" }}>
              {isLoading || isAiAnalyzing ? "AI分析中..." : "🚀 AI识别衣物"}
            </Text>
          </TouchableOpacity>
        ) : (
          /* 🎯 更换背景模式 - 一键智能处理（所有步骤） */
          <TouchableOpacity
            style={{
              backgroundColor:
                isBackgroundRemoved || hasParallelStatus
                  ? "#10B981"
                  : "#8B5CF6",
              paddingVertical: 18,
              borderRadius: 12,
              marginBottom: 12,
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              shadowColor:
                isBackgroundRemoved || hasParallelStatus
                  ? "#10B981"
                  : "#8B5CF6",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.3,
              shadowRadius: 6,
              elevation: 5,
              opacity:
                isLoading || isBackgroundRemoving || hasParallelStatus
                  ? 0.7
                  : 1,
            }}
            onPress={onSmartProcess || onStartParallelProcess} // 🎯 优先使用新函数
            disabled={isLoading || isBackgroundRemoving || hasParallelStatus}
          >
            {hasParallelStatus ? (
              <>
                <Sparkles
                  size={20}
                  color="#FFFFFF"
                  style={{ marginRight: 8 }}
                />
                <Text
                  style={{ fontSize: 16, fontWeight: "700", color: "#FFFFFF" }}
                >
                  处理中...
                </Text>
              </>
            ) : isBackgroundRemoving ? (
              <>
                <Scissors
                  size={20}
                  color="#FFFFFF"
                  style={{ marginRight: 8 }}
                />
                <Text
                  style={{ fontSize: 16, fontWeight: "700", color: "#FFFFFF" }}
                >
                  抠图中...
                </Text>
              </>
            ) : isBackgroundRemoved ? (
              <>
                <Zap size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                <Text
                  style={{ fontSize: 16, fontWeight: "700", color: "#FFFFFF" }}
                >
                  重新智能处理
                </Text>
              </>
            ) : (
              <>
                <Zap size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                <Text
                  style={{ fontSize: 16, fontWeight: "700", color: "#FFFFFF" }}
                >
                  ⚡ 一键智能处理
                </Text>
              </>
            )}
          </TouchableOpacity>
        )}

        {/* 🎯 根据处理模式显示不同的提示 */}
        {currentProcessingMode === "original" ? (
          <View
            style={{
              backgroundColor: "#FEF3C7",
              paddingHorizontal: 12,
              paddingVertical: 10,
              borderRadius: 8,
              marginBottom: 16,
              borderLeftWidth: 3,
              borderLeftColor: "#F59E0B",
            }}
          >
            <Text style={{ fontSize: 12, color: "#92400E", lineHeight: 18 }}>
              📸 快速模式：AI识别并保存原图（~3秒）
            </Text>
          </View>
        ) : !hasParallelStatus && !isBackgroundRemoved ? (
          <View
            style={{
              backgroundColor: "#EFF6FF",
              paddingHorizontal: 12,
              paddingVertical: 10,
              borderRadius: 8,
              marginBottom: 16,
              borderLeftWidth: 3,
              borderLeftColor: "#3B82F6",
            }}
          >
            <Text style={{ fontSize: 12, color: "#1E40AF", lineHeight: 18 }}>
              ⚡ 智能模式：AI识别 → Replicate抠图 → Skia背景 → 自动保存（~10秒）
            </Text>
          </View>
        ) : null}

        {/* Reselect Button */}
        <TouchableOpacity
          style={{
            backgroundColor: "#F3F4F6",
            paddingVertical: 16,
            borderRadius: 12,
            alignItems: "center",
            opacity:
              isLoading || isBackgroundRemoving || hasParallelStatus ? 0.7 : 1,
          }}
          onPress={onReselect}
          disabled={isLoading || isBackgroundRemoving || hasParallelStatus}
        >
          <Text style={{ fontSize: 16, fontWeight: "600", color: "#374151" }}>
            重新选择
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
