import { analyzeInputDataFormat } from "./imageFormatDetection";
import { processImageData } from "./urlToBase64";
import { analyzeCanvasSize } from "./sizeAnalysis";

export const testCanvasBackground = async (
  selectedBgColor,
  originalSize,
  addTestResult,
  setLoading,
  setBackgroundModels,
) => {
  if (!window.transparentImageData) {
    addTestResult("⚠️ Canvas测试", "请先完成抠图", "warning");
    return;
  }

  const transparentData = window.transparentImageData;
  const { isHttpURL } = analyzeInputDataFormat(
    transparentData,
    addTestResult,
    "Canvas输入数据",
  );

  addTestResult("🎨 Canvas背景测试", `背景色: ${selectedBgColor}`, "info");
  setLoading(true);

  try {
    let imageBase64;

    if (isHttpURL) {
      try {
        imageBase64 = await processImageData(
          transparentData,
          addTestResult,
          "Canvas URL",
        );
        window.transparentImageData = `data:image/png;base64,${imageBase64}`;
      } catch (conversionError) {
        setLoading(false);
        return;
      }
    } else {
      imageBase64 = await processImageData(
        transparentData,
        addTestResult,
        "Canvas",
      );
    }

    const response = await fetch("/api/clothing/segment", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image: imageBase64,
        processing_type: "canvas_test",
        options: {
          background_color: selectedBgColor,
          force_canvas_only: true,
          size_info: originalSize,
        },
      }),
    });

    const result = await response.json();

    if (result.success && result.segmented_image_url) {
      analyzeCanvasSize(
        result.segmented_image_url,
        originalSize,
        addTestResult,
        setBackgroundModels,
      );
    } else {
      addTestResult(
        "❌ Canvas失败",
        result.error || "未知错误",
        "error",
        result,
      );
    }
  } catch (error) {
    addTestResult("❌ Canvas出错", error.message, "error");
  } finally {
    setLoading(false);
  }
};
