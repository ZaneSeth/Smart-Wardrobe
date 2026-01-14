import { useEffect } from "react";
import { useAddItemState } from "./addItem/state";
import { fetchCategories } from "./addItem/categories";
import {
  pickSingleImageFromLibrary,
  pickMultipleImagesFromLibrary,
  pickImagesFromLibraryAuto,
  pickImageFromLibrary,
} from "./addItem/imagePicker";
import {
  takePicture,
  startSingleItemCamera,
  startBatchCamera,
} from "./addItem/camera";
import { rotateImage } from "./addItem/imageProcessing";
import { processImage } from "./addItem/aiAnalysis";
import { removeBackground } from "./addItem/backgroundRemoval";
import { uploadImageAndSave } from "./addItem/upload";
import { handleBack } from "./addItem/navigation";
import { useStepLogger, useFocusReset } from "./addItem/effects";
import { startParallelProcessing, smartProcess } from "./addItem/parallelFlow";

export function useAddItem({ cameraRef, upload }) {
  const state = useAddItemState();
  const {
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
    parallelStatus,
    setParallelStatus,
    processingMode,
    setProcessingMode,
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
    aiAnalysisResult,
    setAiAnalysisResult,
    resetToInitialState,
  } = state;

  useEffect(() => {
    fetchCategories(setCategories);
  }, []);

  useStepLogger(step);
  useFocusReset(step, resetToInitialState);

  // 🚀 新增：一键智能处理函数
  const handleStartParallelProcessing = () => {
    startParallelProcessing({
      imageUri,
      setBackgroundRemoving,
      setBackgroundRemoved,
      setBackgroundRemovedImageUri,
      setParallelStatus,
      setFormData,
      setStep,
      categories,
      resetToInitialState,
      formData,
      aiAnalysisResult,
    });
  };

  // 🎯 新增：真正的一键智能处理（自动完成所有步骤）
  const handleSmartProcess = () => {
    smartProcess({
      imageUri,
      formData,
      setFormData,
      setAiAnalyzing,
      setBackgroundRemoving,
      setBackgroundRemoved,
      setBackgroundRemovedImageUri,
      setParallelStatus,
      setStep,
      setProcessedImageUri,
      setLoading,
      categories,
      resetToInitialState,
      aiAnalysisResult,
      setAiAnalysisResult,
      setImageUri, // 🆕 添加这个参数，允许同步更新主状态的 imageUri
    });
  };

  return {
    // State - 🔧 修复：确保所有值都是正确的类型
    step: typeof step === "string" ? step : "select",
    setStep,
    imageUri: typeof imageUri === "string" ? imageUri : null,
    setImageUri,
    processedImageUri:
      typeof processedImageUri === "string" ? processedImageUri : null,
    backgroundRemovedImageUri:
      typeof backgroundRemovedImageUri === "string"
        ? backgroundRemovedImageUri
        : null,
    parallelStatus,
    processingMode:
      typeof processingMode === "string" ? processingMode : "original",
    setProcessingMode,
    facing: typeof facing === "string" ? facing : "back",
    setFacing,
    categories: Array.isArray(categories) ? categories : [],
    loading: Boolean(loading),
    aiAnalyzing: Boolean(aiAnalyzing),
    backgroundRemoving: Boolean(backgroundRemoving),
    backgroundRemoved: Boolean(backgroundRemoved),
    formData: typeof formData === "object" && formData !== null ? formData : {},
    setFormData,
    showCategoryPicker: Boolean(showCategoryPicker),
    setShowCategoryPicker,
    showSeasonPicker: Boolean(showSeasonPicker),
    setShowSeasonPicker,
    showSizePicker: Boolean(showSizePicker),
    setShowSizePicker,
    showStoragePicker: Boolean(showStoragePicker),
    setShowStoragePicker,
    selectedImages: Array.isArray(selectedImages) ? selectedImages : [],
    setSelectedImages,
    currentMode: typeof currentMode === "string" ? currentMode : "single",
    setCurrentMode,

    // Functions
    pickImageFromLibrary: () => pickImageFromLibrary(setImageUri, setStep),
    takePicture: () =>
      takePicture(
        cameraRef,
        currentMode,
        setImageUri,
        setSelectedImages,
        setStep,
      ),
    rotateImage: () => {
      // 🎯 修复：优先旋转已处理的图片（AI调整后的），如果没有则旋转原图
      const uriToRotate = processedImageUri || imageUri;

      console.log("🔄 开始旋转图片:");
      console.log("  原始 imageUri:", imageUri?.substring(0, 100));
      console.log(
        "  处理后 processedImageUri:",
        processedImageUri?.substring(0, 100),
      );
      console.log("  将旋转:", uriToRotate?.substring(0, 100));

      rotateImage(uriToRotate, (rotatedUri) => {
        // 🎯 关键修复：同时更新 imageUri 和 processedImageUri
        setImageUri(rotatedUri);
        setProcessedImageUri(rotatedUri);

        console.log("✅ 旋转完成，已同步更新所有图片状态:");
        console.log("  新的 imageUri:", rotatedUri?.substring(0, 100));
        console.log("  新的 processedImageUri:", rotatedUri?.substring(0, 100));
      });

      // 清除背景移除状态，因为旋转了图片
      setBackgroundRemoved(false);
      setBackgroundRemovedImageUri(null);
      setParallelStatus(null);
      setProcessingMode("original");

      // 🎯 如果有 AI 分析结果，也需要更新其中的方向调整 URI
      if (aiAnalysisResult) {
        console.log("⚠️ 手动旋转后，AI 分析结果中的方向信息已过期");
        // 标记为手动调整
        setAiAnalysisResult({
          ...aiAnalysisResult,
          orientationManuallyAdjusted: true,
        });
      }

      console.log("🔄 图片已旋转，所有状态已同步更新");
    },
    processImage: () =>
      processImage(
        imageUri,
        categories,
        formData,
        setProcessedImageUri,
        setFormData,
        setStep,
        setLoading,
        setAiAnalyzing,
        setAiAnalysisResult,
        setImageUri, // 🆕 传递 setImageUri，允许 AI 分析后同步更新 imageUri
      ),
    uploadImageAndSave: () =>
      uploadImageAndSave(
        imageUri,
        backgroundRemoved,
        backgroundRemovedImageUri,
        formData,
        upload,
        setLoading,
        setShowCategoryPicker,
        resetToInitialState,
        processingMode,
      ),
    handleBack: () =>
      handleBack(step, setStep, setImageUri, setProcessedImageUri),
    removeBackground: () =>
      removeBackground(
        imageUri,
        setBackgroundRemoving,
        setBackgroundRemoved,
        setBackgroundRemovedImageUri,
        // 🎨 传递衣物信息用于智能背景分析
        {
          color: formData.color,
          name: formData.name,
          category: formData.category_id,
          tags: formData.tags || [],
        },
      ),
    startParallelProcessing: handleStartParallelProcessing,
    smartProcess: handleSmartProcess,
    pickSingleImageFromLibrary: () =>
      pickSingleImageFromLibrary(
        setImageUri,
        setStep,
        setCurrentMode,
        setFormData,
        setLoading,
      ),
    pickMultipleImagesFromLibrary: () =>
      pickMultipleImagesFromLibrary(setSelectedImages, setStep, setCurrentMode),
    startSingleItemCamera: () => startSingleItemCamera(setCurrentMode, setStep),
    startBatchCamera: () => startBatchCamera(setCurrentMode, setStep),
    pickImagesFromLibraryAuto: () =>
      pickImagesFromLibraryAuto(
        setImageUri,
        setSelectedImages,
        setStep,
        setCurrentMode,
        setFormData,
        setLoading,
      ),
  };
}
