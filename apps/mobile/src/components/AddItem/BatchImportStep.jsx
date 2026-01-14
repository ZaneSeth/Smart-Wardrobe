import React from "react";
import { View, ScrollView } from "react-native";
import {
  useBatchImport,
  useBatchCompletion,
  BatchHeader,
  EmptyState,
  BatchImageGrid,
  BatchActions,
} from "./BatchImport/index.js";
import ServiceStatusChecker from "../ServiceStatusChecker";

export function BatchImportStep({
  insets,
  onBack,
  onComplete,
  upload,
  uploadLoading,
  selectedImages: initialSelectedImages = [],
  currentMode,
}) {
  console.log("🔍 BatchImportStep rendered:", {
    initialSelectedImagesCount: initialSelectedImages.length,
    initialSelectedImages: initialSelectedImages.map((img) => ({
      uri: img.uri,
      width: img.width,
      height: img.height,
    })),
    currentMode,
  });

  const {
    selectedImages,
    uploadingStates,
    completedCount,
    pickMultipleImages,
    removeImage,
    clearAll,
    handleBatchUpload,
    handleRetryFailed,
    setSelectedImages,
    batchBackgroundRemovalEnabled,
    setBatchBackgroundRemovalEnabled,
    batchBackgroundRemovalOptions,
    setBatchBackgroundRemovalOptions,
    concurrency,
    setConcurrency,
    processingMode,
    setProcessingMode,
  } = useBatchImport(upload, initialSelectedImages);

  console.log("🔍 After useBatchImport:", {
    selectedImagesCount: selectedImages.length,
    selectedImages: selectedImages.map((img) => ({
      id: img.id,
      uri: img.uri,
      status: img.status,
    })),
  });

  const { handleComplete } = useBatchCompletion(
    selectedImages,
    onComplete,
    clearAll,
  );

  const hasFailedImages = selectedImages.some((img) => img.status === "failed");

  return (
    <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <BatchHeader
        insets={insets}
        onBack={onBack}
        selectedCount={selectedImages.length}
        concurrency={concurrency}
        onConcurrencyChange={setConcurrency}
      />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: insets.bottom + 20,
        }}
      >
        {selectedImages.length === 0 ? (
          <View>
            <EmptyState onPickImages={pickMultipleImages} />

            {/* Add service status checker when no images selected */}
            <View style={{ marginTop: 30 }}>
              <ServiceStatusChecker />
            </View>
          </View>
        ) : (
          <View>
            {/* Show service status checker if there are failed uploads */}
            {hasFailedImages && (
              <View style={{ marginBottom: 20 }}>
                <ServiceStatusChecker />
              </View>
            )}

            {/* 🔥 直接显示图片网格,并传递添加更多的回调 */}
            <BatchImageGrid
              selectedImages={selectedImages}
              removeImage={removeImage}
              setSelectedImages={setSelectedImages}
              onAddMore={pickMultipleImages}
            />
          </View>
        )}
      </ScrollView>

      {selectedImages.length > 0 && (
        <BatchActions
          insets={insets}
          selectedImages={selectedImages}
          uploadLoading={uploadLoading}
          onClearAll={clearAll}
          onRetryFailed={handleRetryFailed}
          onBatchUpload={handleBatchUpload}
          onComplete={handleComplete}
          backgroundRemovalEnabled={batchBackgroundRemovalEnabled}
          processingMode={processingMode}
          onProcessingModeChange={setProcessingMode}
        />
      )}
    </View>
  );
}
