import { Alert } from "react-native";

export function useBatchCompletion(selectedImages, onComplete, clearAll) {
  const handleComplete = () => {
    const successfulCount = selectedImages.filter(
      (img) => img.status === "completed" && img.analysisSuccessful,
    ).length;
    const needManualCount = selectedImages.filter(
      (img) => img.status === "completed" && !img.analysisSuccessful,
    ).length;
    const failedCount = selectedImages.filter(
      (img) => img.status === "failed",
    ).length;

    let resultMessage = `批量导入完成！\n\n`;
    if (successfulCount > 0) {
      resultMessage += `✅ AI自动识别成功：${successfulCount} 张\n`;
    }
    if (needManualCount > 0) {
      resultMessage += `⚠️ 需要手动分类：${needManualCount} 张\n`;
    }
    if (failedCount > 0) {
      resultMessage += `❌ 上传失败：${failedCount} 张\n`;
    }

    if (needManualCount > 0) {
      resultMessage += `\n请在衣橱中找到"未分类"类别，手动调整衣物分类。`;
    }

    Alert.alert("导入完成", resultMessage, [
      {
        text: "确定",
        onPress: () => {
          // 🔥 通知衣橱刷新
          console.log("🔔 Batch completion: triggering wardrobe refresh");
          if (global.onWardrobeNeedsRefresh) {
            global.onWardrobeNeedsRefresh();
          }

          clearAll();
          onComplete();
        },
      },
    ]);
  };

  return { handleComplete };
}
