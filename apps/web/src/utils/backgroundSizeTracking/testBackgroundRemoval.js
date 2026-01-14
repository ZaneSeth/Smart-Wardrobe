import { analyzeReplicateResponse } from "./imageFormatDetection";
import { analyzeSizeMatch } from "./sizeAnalysis";

export const testBackgroundRemoval = async (
  selectedFile,
  originalSize,
  addTestResult,
  setLoading,
) => {
  if (!selectedFile) return;

  addTestResult("🚀 开始Replicate抠图测试", "使用Replicate AI服务", "info");
  setLoading(true);

  try {
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const base64Data = e.target.result;

        addTestResult("📷 图片转换完成", "准备调用Replicate API", "info");

        const response = await fetch("/api/test-background-removal-simple", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            image_url: base64Data,
            model: "u2netcloth",
            alpha_matting: false,
            test_mode: true,
          }),
        });

        const result = await response.json();

        if (result.success) {
          addTestResult(
            "✅ Replicate抠图成功",
            `模型: ${result.model_used}`,
            "success",
          );

          const processed_url = result.processed_url;
          analyzeReplicateResponse(processed_url, addTestResult);

          analyzeSizeMatch(
            processed_url,
            originalSize,
            "Replicate抠图",
            addTestResult,
            () => {
              window.transparentImageData = result.processed_url;
              addTestResult("💾 抠图结果已保存", "可进行背景添加测试", "info");
            },
          );
        } else {
          addTestResult(
            "❌ Replicate抠图失败",
            result.error || result.details || "未知错误",
            "error",
            result,
          );
        }
      } catch (error) {
        addTestResult("❌ Replicate处理出错", error.message, "error");
      } finally {
        setLoading(false);
      }
    };

    reader.onerror = () => {
      addTestResult("❌ 文件读取失败", "无法转换图片为base64", "error");
      setLoading(false);
    };

    reader.readAsDataURL(selectedFile);
  } catch (error) {
    addTestResult("❌ 抠图测试失败", error.message, "error");
    setLoading(false);
  }
};
