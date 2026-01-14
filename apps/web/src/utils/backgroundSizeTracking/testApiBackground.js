import { analyzeApiSize } from "./sizeAnalysis";

export const testApiBackground = async (
  selectedBgColor,
  originalSize,
  addTestResult,
  setLoading,
  setBackgroundModels,
) => {
  if (!window.transparentImageData) {
    addTestResult("⚠️ API测试", "请先完成抠图", "warning");
    return;
  }

  addTestResult("🔗 API背景测试", `背景色: ${selectedBgColor}`, "info");
  setLoading(true);

  try {
    const response = await fetch("/api/add-background", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        transparent_image: window.transparentImageData,
        background_color: selectedBgColor,
        size_info: originalSize,
      }),
    });

    const result = await response.json();

    if (result.success && result.image_with_background) {
      const imageUrl = `data:image/png;base64,${result.image_with_background}`;
      analyzeApiSize(
        imageUrl,
        originalSize,
        addTestResult,
        setBackgroundModels,
      );
    } else {
      addTestResult("❌ API失败", result.error || "未知错误", "error", result);
    }
  } catch (error) {
    addTestResult("❌ API出错", error.message, "error");
  } finally {
    setLoading(false);
  }
};
