import React, { useRef, useEffect } from "react";
import { View, Alert } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCameraPermissions } from "expo-camera";
import { useFocusEffect } from "@react-navigation/native";
import useUpload from "@/utils/useUpload";
import { useAddItem } from "@/utils/useAddItem";
import { Header } from "@/components/AddItem/Header";
import { SelectStep } from "@/components/AddItem/SelectStep";
import { LibraryOptionsStep } from "@/components/AddItem/LibraryOptionsStep";
import { CameraStep } from "@/components/AddItem/CameraStep";
import { EditStep } from "@/components/AddItem/EditStep";
import { FormStep } from "@/components/AddItem/FormStep";
import { BatchImportStep } from "@/components/AddItem/BatchImportStep";
import { router } from "expo-router";
import quickAddEventBus from "@/utils/quickAddEventBus";

export default function AddItemScreen() {
  const insets = useSafeAreaInsets();
  const cameraRef = useRef(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [upload, { loading: uploadLoading }] = useUpload();

  const {
    step,
    setStep,
    imageUri,
    setImageUri,
    processedImageUri,
    backgroundRemovedImageUri,
    parallelStatus,
    processingMode,
    setProcessingMode,
    facing,
    setFacing,
    categories,
    loading,
    aiAnalyzing,
    backgroundRemoving,
    backgroundRemoved,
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
    selectedImages,
    setSelectedImages,
    currentMode,
    setCurrentMode,
    pickImageFromLibrary,
    takePicture,
    rotateImage,
    processImage,
    uploadImageAndSave,
    handleBack,
    removeBackground,
    startParallelProcessing,
    smartProcess, // 🎯 新增：一键智能处理
    pickSingleImageFromLibrary,
    pickMultipleImagesFromLibrary,
    startSingleItemCamera,
    startBatchCamera,
    pickImagesFromLibraryAuto,
    setBackgroundRemoved,
    setBackgroundRemovedImageUri,
    setParallelStatus,
  } = useAddItem({ cameraRef, upload });

  // 🔥 修改：使用 useFocusEffect 代替 useEffect，确保每次页面获得焦点时都检查快速添加数据
  useFocusEffect(
    React.useCallback(() => {
      try {
        const pendingData = quickAddEventBus.consumePendingData();

        if (pendingData) {
          console.log("📥 [AddItem] 接收到快速添加数据:", {
            type: pendingData.type,
            source: pendingData.source,
            hasImageUri: !!pendingData.imageUri,
            imageCount: pendingData.images?.length,
          });

          if (pendingData.type === "single") {
            // 单张图片 - 跳转到编辑步骤
            console.log("📱 处理单张图片，跳转到编辑步骤");
            setImageUri(pendingData.imageUri);
            setCurrentMode("single");
            setStep("edit");
          } else if (pendingData.type === "batch") {
            // 多张图片 - 跳转到批量导入
            console.log(
              `📱 处理批量图片 (${pendingData.images.length}张)，跳转到批量导入`,
            );
            setSelectedImages(
              pendingData.images.map((img, index) => ({
                id: `quick-add-${Date.now()}-${index}`,
                ...img,
                status: "pending",
              })),
            );
            setCurrentMode("batch");
            setStep("batch");
          }
        } else {
          console.log("📭 [AddItem] 没有待处理的快速添加数据");
        }
      } catch (error) {
        console.error("❌ [AddItem] 处理快速添加数据失败:", error);
        Alert.alert("错误", "加载图片失败，请重试");
      }
    }, [setImageUri, setCurrentMode, setStep, setSelectedImages]),
  );

  // 处理批量录入完成
  const handleBatchImportComplete = () => {
    // 🚀 修改：使用绝对路径跳转（避免括号路径问题）
    router.push("/wardrobe");
  };

  // 处理批量录入返回
  const handleBatchImportBack = () => {
    setStep("select");
  };

  // 🎯 新增：处理模式切换函数
  const handleProcessingModeChange = (newMode) => {
    console.log(`🔄 切换处理模式: ${processingMode} → ${newMode}`);
    setProcessingMode(newMode);

    // 清除相关状态
    if (newMode === "original") {
      // 切换到原图模式，清除背景移除状态
      setBackgroundRemoved(false);
      setBackgroundRemovedImageUri(null);
      setParallelStatus(null);
      console.log("📸 已切换到原图保存模式");
    } else {
      // 切换到更换背景模式
      console.log("✨ 已切换到更换背景模式");
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <StatusBar style="dark" />

      {/* Header */}
      {step !== "camera" && step !== "batch" && (
        <Header step={step} insets={insets} onBack={handleBack} />
      )}

      {/* Content */}
      {step === "select" && (
        <SelectStep
          onCameraPress={() => {
            console.log(
              "📷 Camera press - directly starting single item camera",
            );
            startSingleItemCamera(); // 🎯 直接进入单品收纳模式
          }}
          onLibraryPress={() => {
            console.log(
              "📱 Library press detected - calling pickImagesFromLibraryAuto",
            );
            pickImagesFromLibraryAuto(); // 直接调用智能相册选择
          }}
        />
      )}

      {step === "library-options" && (
        <LibraryOptionsStep
          insets={insets}
          onSingleSelectPress={pickSingleImageFromLibrary}
          onMultiSelectPress={pickMultipleImagesFromLibrary}
          onBack={() => setStep("select")}
        />
      )}

      {step === "camera" && (
        <CameraStep
          cameraRef={cameraRef}
          permission={permission}
          facing={facing}
          onRequestPermission={requestPermission}
          onClose={() => setStep("select")} // 🎯 直接返回选择页面
          onTakePicture={takePicture}
          onFlipCamera={() => setFacing(facing === "back" ? "front" : "back")}
        />
      )}

      {step === "edit" && (
        <EditStep
          imageUri={imageUri}
          processedImageUri={processedImageUri}
          backgroundRemovedImageUri={backgroundRemovedImageUri}
          loading={Boolean(loading)}
          aiAnalyzing={Boolean(aiAnalyzing)}
          backgroundRemoving={Boolean(backgroundRemoving)}
          backgroundRemoved={Boolean(backgroundRemoved)}
          orientationResult={formData.orientationResult}
          parallelStatus={parallelStatus}
          processingMode={
            typeof processingMode === "string" ? processingMode : "original"
          }
          onProcessingModeChange={handleProcessingModeChange}
          insets={insets}
          onRotate={rotateImage}
          onProcess={processImage}
          onRemoveBackground={removeBackground}
          onStartParallelProcess={startParallelProcessing}
          onSmartProcess={smartProcess} // 🎯 新增：一键智能处理
          onReselect={() => setStep("select")}
        />
      )}

      {step === "form" && (
        <FormStep
          processedImageUri={processedImageUri}
          backgroundRemovedImageUri={backgroundRemovedImageUri} // 🎯 添加：传递背景移除后的图片URI
          aiAnalyzing={aiAnalyzing}
          formData={formData}
          categories={categories}
          loading={loading}
          insets={insets}
          showCategoryPicker={showCategoryPicker}
          showSeasonPicker={showSeasonPicker}
          showSizePicker={showSizePicker}
          showStoragePicker={showStoragePicker}
          onFormDataChange={setFormData}
          onSetShowCategoryPicker={setShowCategoryPicker}
          onSetShowSeasonPicker={setShowSeasonPicker}
          onSetShowSizePicker={setShowSizePicker}
          onSetShowStoragePicker={setShowStoragePicker}
          onSave={uploadImageAndSave}
        />
      )}

      {step === "batch" && (
        <BatchImportStep
          insets={insets}
          onBack={handleBatchImportBack}
          onComplete={handleBatchImportComplete}
          upload={upload}
          uploadLoading={uploadLoading}
          selectedImages={selectedImages}
          currentMode={currentMode}
        />
      )}
    </View>
  );
}
