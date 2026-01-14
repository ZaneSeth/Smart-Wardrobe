import React, { useState } from "react";
import {
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { TryOnResultViewer } from "./TryOnResultViewer";

// 🔥 添加 onClearSelection prop
export function TryOnButton({
  userPhoto,
  selectedClothing,
  insets,
  onClearSelection,
}) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [tryOnResults, setTryOnResults] = useState([]);
  const [showResultModal, setShowResultModal] = useState(false);
  const [error, setError] = useState(null);
  const [currentTaskId, setCurrentTaskId] = useState(null);

  // 🔥 新增：关闭Modal时清空所有数据
  const handleCloseResultModal = () => {
    console.log("🧹 [TryOnButton] Closing result modal and clearing data");
    setShowResultModal(false);
    setTryOnResults([]);
    setIsProcessing(false);
    setProgress(0);
    setError(null);
    setCurrentTaskId(null);
    if (typeof onClearSelection === "function") {
      onClearSelection();
      console.log("✅ [TryOnButton] Cleared selected clothing via callback");
    } else {
      console.warn("⚠️ [TryOnButton] onClearSelection is not a function");
    }
  };

  // 🔥 安全获取选中衣物信息
  const selectedClothingArray = Array.isArray(selectedClothing)
    ? selectedClothing
    : [];
  const selectedClothingCount = selectedClothingArray.length;
  const hasSelectedClothing = selectedClothingCount > 0;

  // 添加调试日志
  console.log("🔍 [TryOnButton] Render state:", {
    hasUserPhoto: !!userPhoto,
    userPhotoType: typeof userPhoto,
    selectedClothingCount,
    selectedClothingIds: selectedClothingArray.map((c) => c.id),
    willShowButton: !!userPhoto,
  });

  // 获取API基础URL
  const getApiBaseUrl = () => {
    const baseUrl =
      process.env.EXPO_PUBLIC_BASE_URL ||
      process.env.EXPO_PUBLIC_PROXY_BASE_URL;
    console.log("🌐 API Base URL:", baseUrl);
    return baseUrl;
  };

  const pollTaskStatus = async (taskId) => {
    try {
      const baseUrl = getApiBaseUrl();
      const apiUrl = `${baseUrl}/api/try-on?task_id=${taskId}`;

      const response = await fetch(apiUrl);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.details || data.error || "查询任务状态失败");
      }

      const task = data.task;
      console.log(`🔍 Task ${taskId} status:`, task.status);

      if (task.status === "completed" && task.result_photo_url) {
        // 任务完成
        setTryOnResults((prev) => {
          const newResults = [...prev];
          const existingIndex = newResults.findIndex(
            (r) => r.taskId === taskId,
          );
          if (existingIndex >= 0) {
            newResults[existingIndex] = {
              ...newResults[existingIndex],
              status: "completed",
              resultUrl: task.result_photo_url,
              processingTime: task.processing_time_seconds,
            };
          }
          return newResults;
        });

        // 检查是否所有任务都完成
        const allCompleted = tryOnResults.every(
          (result) =>
            result.status === "completed" || result.status === "failed",
        );

        if (allCompleted) {
          setIsProcessing(false);
          setProgress(100);
          Alert.alert("✨ 试衣完成！", "您的虚拟试衣已生成，点击查看效果吧！", [
            {
              text: "查看结果",
              onPress: () => setShowResultModal(true),
            },
          ]);
        }

        return true;
      } else if (task.status === "failed") {
        setTryOnResults((prev) => {
          const newResults = [...prev];
          const existingIndex = newResults.findIndex(
            (r) => r.taskId === taskId,
          );
          if (existingIndex >= 0) {
            newResults[existingIndex].status = "failed";
            newResults[existingIndex].error = task.error_message;
          }
          return newResults;
        });

        throw new Error(task.error_message || "试衣处理失败");
      } else {
        // 继续轮询
        const progressPercent = task.status === "processing" ? 50 : 25;
        setProgress(progressPercent);
        setTimeout(() => pollTaskStatus(taskId), 3000);
        return false;
      }
    } catch (error) {
      console.error("轮询任务状态错误:", error);
      setIsProcessing(false);
      setError(error.message);
      return false;
    }
  };

  const startTryOn = async () => {
    if (!userPhoto) {
      Alert.alert("提示", "请先上传人物照片");
      return;
    }

    if (!hasSelectedClothing) {
      Alert.alert("提示", "请选择至少一件衣物进行试衣");
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setTryOnResults([]);
    setError(null);

    try {
      // 提取用户照片URL
      let userPhotoUrl;
      if (typeof userPhoto === "string") {
        userPhotoUrl = userPhoto;
      } else if (userPhoto && typeof userPhoto === "object") {
        userPhotoUrl =
          userPhoto.publicUrl ||
          userPhoto.url ||
          userPhoto.uri ||
          userPhoto.downloadUrl;
      } else {
        throw new Error(`用户照片格式无效: ${typeof userPhoto}`);
      }

      if (!userPhotoUrl || typeof userPhotoUrl !== "string") {
        throw new Error("无法获取有效的用户照片URL，请重新上传照片");
      }

      // 验证URL
      if (
        userPhotoUrl.startsWith("file://") ||
        userPhotoUrl.startsWith("blob:")
      ) {
        throw new Error("检测到本地图片URL，请确保照片已成功上传到服务器");
      }

      try {
        new URL(userPhotoUrl);
      } catch (urlError) {
        throw new Error(`图片URL格式无效: ${userPhotoUrl}`);
      }

      console.log("🎯 开始批量试衣:", {
        userPhotoUrl: userPhotoUrl.substring(0, 50) + "...",
        clothingCount: selectedClothingCount,
      });

      // 为每个选中的衣物创建试衣任务
      const taskPromises = selectedClothingArray.map(async (clothing) => {
        const baseUrl = getApiBaseUrl();
        const apiUrl = `${baseUrl}/api/try-on`;

        const requestBody = {
          user_photo_url: userPhotoUrl,
          clothing_item_id: clothing.id,
        };

        console.log(`📤 创建试衣任务 for ${clothing.name}...`);

        const response = await fetch(apiUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.details || data.error || "试衣任务创建失败");
        }

        // 添加到结果列表
        const taskResult = {
          taskId: data.task_id,
          clothingName: clothing.name,
          clothingImage: clothing.processed_image_url || clothing.image_url,
          userPhoto: userPhotoUrl,
          status: "processing",
          resultUrl: null,
          error: null,
        };

        setTryOnResults((prev) => [...prev, taskResult]);

        // 开始轮询这个任务的状态
        setTimeout(() => pollTaskStatus(data.task_id), 2000);

        return taskResult;
      });

      await Promise.all(taskPromises);

      console.log("✅ 所有试衣任务已创建，开始处理...");
      setProgress(25);
    } catch (error) {
      console.error("试衣处理错误:", error);
      setIsProcessing(false);
      setError(error.message);
      Alert.alert(
        "试衣失败",
        `抱歉，试衣遇到问题:\n\n${error.message}\n\n请检查网络连接或稍后重试。`,
        [
          {
            text: "重试",
            onPress: () => {
              setError(null);
              setTimeout(() => startTryOn(), 1000);
            },
          },
          {
            text: "取消",
            style: "cancel",
          },
        ],
      );
    }
  };

  const handleTryOnButtonPress = () => {
    console.log("🔘 [TryOnButton] Button pressed");
    if (tryOnResults.length > 0) {
      setShowResultModal(true);
    } else {
      startTryOn();
    }
  };

  // 判断按钮是否应该禁用
  const isDisabled = !userPhoto || isProcessing || !hasSelectedClothing;

  console.log(
    "✅ [TryOnButton] Will render button. Has photo:",
    !!userPhoto,
    "Has clothing:",
    hasSelectedClothing,
    "Count:",
    selectedClothingCount,
    "Disabled:",
    isDisabled,
  );

  // 🔥 根据状态决定按钮颜色
  const getButtonColor = () => {
    if (isProcessing) return "#9CA3AF";
    if (error) return "#EF4444";
    if (tryOnResults.length > 0) return "#10B981";
    if (isDisabled) return "#D1D5DB";
    // 🔥 选择了衣物后使用更亮的紫色
    return hasSelectedClothing ? "#A78BFA" : "#8B5CF6";
  };

  return (
    <>
      {/* 紧凑的按钮样式，适合横向布局 */}
      <TouchableOpacity
        onPress={handleTryOnButtonPress}
        disabled={isDisabled}
        style={{
          backgroundColor: getButtonColor(),
          borderRadius: 12,
          paddingVertical: 14,
          paddingHorizontal: 12,
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          shadowColor: error
            ? "#EF4444"
            : tryOnResults.length > 0
              ? "#10B981"
              : hasSelectedClothing
                ? "#A78BFA" // 🔥 选择后的阴影颜色
                : "#8B5CF6",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: isDisabled ? 0.1 : 0.3,
          shadowRadius: 8,
          elevation: isDisabled ? 2 : 6,
          opacity: isDisabled && !isProcessing ? 0.6 : 1,
          height: 60,
          // 🔥 选择衣物后添加边框高亮
          borderWidth: hasSelectedClothing && !isDisabled ? 2 : 0,
          borderColor:
            hasSelectedClothing && !isDisabled ? "#FFFFFF" : "transparent",
        }}
      >
        {isProcessing ? (
          <View style={{ alignItems: "center" }}>
            <ActivityIndicator size="small" color="#FFFFFF" />
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 11,
                fontWeight: "600",
                marginTop: 4,
              }}
            >
              {progress}%
            </Text>
          </View>
        ) : error ? (
          <View style={{ alignItems: "center" }}>
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 13,
                fontWeight: "700",
                marginBottom: 2,
              }}
            >
              试衣失败
            </Text>
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 10,
                fontWeight: "500",
              }}
            >
              点击重试
            </Text>
          </View>
        ) : tryOnResults.length > 0 ? (
          <View style={{ alignItems: "center" }}>
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 13,
                fontWeight: "700",
                marginBottom: 2,
              }}
            >
              查看效果
            </Text>
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 10,
                fontWeight: "500",
              }}
            >
              ({tryOnResults.length}件)
            </Text>
          </View>
        ) : (
          <View style={{ alignItems: "center" }}>
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 14,
                fontWeight: "700",
                marginBottom: 2,
              }}
            >
              开始试衣
            </Text>
            {/* 🔥 优化状态提示显示 */}
            {!userPhoto ? (
              <Text
                style={{
                  color: "rgba(255, 255, 255, 0.8)",
                  fontSize: 10,
                  fontWeight: "500",
                }}
              >
                请先上传照片
              </Text>
            ) : selectedClothingCount === 0 ? (
              <Text
                style={{
                  color: "rgba(255, 255, 255, 0.8)",
                  fontSize: 10,
                  fontWeight: "500",
                }}
              >
                请选择衣物
              </Text>
            ) : (
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 12,
                  fontWeight: "600",
                  // 🔥 选择后数量更醒目
                  textShadowColor: "rgba(0, 0, 0, 0.3)",
                  textShadowOffset: { width: 0, height: 1 },
                  textShadowRadius: 2,
                }}
              >
                ({selectedClothingCount}件)
              </Text>
            )}
          </View>
        )}
      </TouchableOpacity>

      {/* 🔥 使用新的全屏试衣结果查看器替换旧的Modal */}
      <TryOnResultViewer
        visible={showResultModal}
        results={tryOnResults}
        onClose={handleCloseResultModal}
      />
    </>
  );
}
