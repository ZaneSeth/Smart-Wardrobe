import { useState } from "react";

export function useAddItemState() {
  const [step, setStep] = useState("select");
  const [imageUri, setImageUri] = useState(null);
  const [processedImageUri, setProcessedImageUri] = useState(null);
  const [facing, setFacing] = useState("back");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);

  // Background removal states
  const [backgroundRemoving, setBackgroundRemoving] = useState(false);
  const [backgroundRemoved, setBackgroundRemoved] = useState(false);
  const [backgroundRemovedImageUri, setBackgroundRemovedImageUri] =
    useState(null);

  // 🚀 Parallel processing states
  const [parallelStatus, setParallelStatus] = useState(null);

  // 🎯 新增：处理模式状态（原图保存 vs 更换背景）
  const [processingMode, setProcessingMode] = useState("original"); // 'original' | 'background'

  // 🆕 优化：保存 AI 分析结果，避免重复调用 GPT
  const [aiAnalysisResult, setAiAnalysisResult] = useState(null);

  // Multi-selection states
  const [selectedImages, setSelectedImages] = useState([]);
  const [currentMode, setCurrentMode] = useState("single"); // "single" | "multi" | "batch_camera"

  const [formData, setFormData] = useState({
    name: "",
    category_id: null,
    color: "",
    brand: "",
    season: "",
    size_info: "",
    storage_location: "",
    tags: [],
  });

  // Picker visibility states
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showSeasonPicker, setShowSeasonPicker] = useState(false);
  const [showSizePicker, setShowSizePicker] = useState(false);
  const [showStoragePicker, setShowStoragePicker] = useState(false);

  const resetToInitialState = () => {
    setStep("select");
    setImageUri(null);
    setProcessedImageUri(null);
    setBackgroundRemoved(false);
    setBackgroundRemovedImageUri(null);
    setParallelStatus(null); // 🚀 重置并行状态
    setProcessingMode("original"); // 🎯 重置处理模式
    setAiAnalysisResult(null); // 🆕 重置 AI 分析结果
    setSelectedImages([]);
    setCurrentMode("single");
    setFormData({
      name: "",
      category_id: null,
      color: "",
      brand: "",
      season: "",
      size_info: "",
      storage_location: "",
      tags: [],
    });
    setShowCategoryPicker(false);
    setShowSeasonPicker(false);
    setShowSizePicker(false);
    setShowStoragePicker(false);
    setLoading(false);
    setAiAnalyzing(false);
    setBackgroundRemoving(false);
  };

  return {
    step,
    setStep,
    imageUri,
    setImageUri,
    processedImageUri,
    setProcessedImageUri,
    facing,
    setFacing,
    categories,
    setCategories,
    loading,
    setLoading,
    aiAnalyzing,
    setAiAnalyzing,
    backgroundRemoving,
    setBackgroundRemoving,
    backgroundRemoved,
    setBackgroundRemoved,
    backgroundRemovedImageUri,
    setBackgroundRemovedImageUri,
    parallelStatus, // 🚀 导出并行状态
    setParallelStatus, // 🚀 导出并行状态设置函数
    processingMode, // 🎯 导出处理模式
    setProcessingMode, // 🎯 导出处理模式设置函数
    selectedImages,
    setSelectedImages,
    currentMode,
    setCurrentMode,
    formData,
    setFormData,
    showCategoryPicker,
    setShowCategoryPicker,
    showSeasonPicker,
    setShowSeasonPicker,
    showSizePicker,
    setShowSizePicker,
    showStoragePicker,
    setShowStoragePicker,
    resetToInitialState,
    aiAnalysisResult, // 🆕 导出 AI 分析结果
    setAiAnalysisResult, // 🆕 导出设置函数
  };
}
