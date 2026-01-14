import { useState } from "react";
import { Alert } from "react-native";
import { coreMLProcessor } from "@/utils/coreml/CoreMLImageProcessor";

export function useCoreMLProcessing(imageUri, processingOptions) {
  const [processing, setProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState("");
  const [processingProgress, setProcessingProgress] = useState(0);
  const [results, setResults] = useState(null);
  const [processingError, setProcessingError] = useState(null);

  const startProcessing = async () => {
    if (!imageUri) {
      Alert.alert("错误", "缺少图片信息");
      return;
    }

    try {
      setProcessing(true);
      setProcessingError(null);
      setCurrentStep("初始化处理...");
      setProcessingProgress(0);

      console.log("🚀 Starting Core ML processing for image:", imageUri);

      const progressInterval = setInterval(() => {
        setProcessingProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 500);

      const result = await coreMLProcessor.processClothingImage(
        imageUri,
        processingOptions,
      );

      clearInterval(progressInterval);
      setProcessingProgress(100);

      if (result.success) {
        setResults(result.results);
        setCurrentStep("处理完成！");
        console.log("✅ Core ML processing completed successfully");
      } else {
        throw new Error(result.error || "处理失败");
      }
    } catch (error) {
      console.error("❌ Core ML processing failed:", error);
      setProcessingError(error.message);
      setCurrentStep("处理失败");
    } finally {
      setProcessing(false);
    }
  };

  return {
    processing,
    currentStep,
    processingProgress,
    results,
    processingError,
    startProcessing,
  };
}
