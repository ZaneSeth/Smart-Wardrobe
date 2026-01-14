import { analyzeInputDataFormat } from "./imageFormatDetection";
import { processImageData } from "./urlToBase64";
import { analyzeSvgSize } from "./sizeAnalysis";

export const testSvgBackground = async (
  selectedBgColor,
  originalSize,
  addTestResult,
  setLoading,
  setBackgroundModels,
) => {
  if (!window.transparentImageData) {
    addTestResult("⚠️ SVG测试", "请先完成抠图", "warning");
    return;
  }

  const transparentData = window.transparentImageData;
  analyzeInputDataFormat(transparentData, addTestResult, "步骤2");

  addTestResult("🌟 SVG背景测试", `背景色: ${selectedBgColor}`, "info");
  setLoading(true);

  try {
    let imageBase64;

    try {
      imageBase64 = await processImageData(transparentData, addTestResult);
      window.transparentImageData = `data:image/png;base64,${imageBase64}`;
    } catch (conversionError) {
      setLoading(false);
      return;
    }

    const response = await fetch("/api/clothing/segment", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image: imageBase64,
        processing_type: "svg_test",
        options: {
          background_color: selectedBgColor,
          force_svg_only: true,
          force_canvas_failure: true,
          size_info: originalSize,
        },
      }),
    });

    const result = await response.json();

    if (result.success && result.segmented_image_url) {
      analyzeSvgSize(
        result.segmented_image_url,
        originalSize,
        addTestResult,
        setBackgroundModels,
        result,
      );
    } else {
      addTestResult("❌ SVG失败", result.error || "未知错误", "error", result);
    }
  } catch (error) {
    addTestResult("❌ SVG出错", error.message, "error");
  } finally {
    setLoading(false);
  }
};
