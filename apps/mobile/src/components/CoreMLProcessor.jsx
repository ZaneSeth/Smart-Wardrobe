import React, { useState } from "react";
import { View, Modal, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DEFAULT_PROCESSING_OPTIONS } from "./CoreMLProcessor/constants";
import { useCoreMLProcessing } from "./CoreMLProcessor/useCoreMLProcessing";
import { generateSuggestions } from "./CoreMLProcessor/utils";
import { Header } from "./CoreMLProcessor/Header";
import { ImagePreview } from "./CoreMLProcessor/ImagePreview";
import { ProcessingOptions } from "./CoreMLProcessor/ProcessingOptions";
import { ProcessingStatus } from "./CoreMLProcessor/ProcessingStatus";
import { ProcessingError } from "./CoreMLProcessor/ProcessingError";
import { ProcessingResults } from "./CoreMLProcessor/ProcessingResults/index";

export default function CoreMLProcessor({
  visible,
  onClose,
  imageUri,
  onProcessingComplete,
}) {
  const insets = useSafeAreaInsets();

  const [processingOptions, setProcessingOptions] = useState(
    DEFAULT_PROCESSING_OPTIONS,
  );

  const {
    processing,
    currentStep,
    processingProgress,
    results,
    processingError,
    startProcessing,
  } = useCoreMLProcessing(imageUri, processingOptions);

  const applyResults = () => {
    if (!results) return;

    const processedData = {
      originalImage: imageUri,
      processedImage: results.processedImage,
      aiAnalysis: {
        classification: results.classification,
        colors: results.colors,
        adjustments: results.adjustments,
        confidence: results.confidence,
      },
      suggestions: generateSuggestions(results),
    };

    onProcessingComplete && onProcessingComplete(processedData);
    onClose();
  };

  const toggleOption = (optionKey) => {
    setProcessingOptions((prev) => ({
      ...prev,
      [optionKey]: !prev[optionKey],
    }));
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
        <Header
          insets={insets}
          onClose={onClose}
          hasResults={!!results}
          onApplyResults={applyResults}
        />

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: insets.bottom + 20,
          }}
          showsVerticalScrollIndicator={false}
        >
          <ImagePreview imageUri={imageUri} />

          {!processing && !results && (
            <ProcessingOptions
              processingOptions={processingOptions}
              onToggleOption={toggleOption}
              onStartProcessing={startProcessing}
            />
          )}

          {processing && (
            <ProcessingStatus
              currentStep={currentStep}
              processingProgress={processingProgress}
            />
          )}

          {processingError && (
            <ProcessingError
              error={processingError}
              onRetry={startProcessing}
            />
          )}

          {results && (
            <ProcessingResults
              imageUri={imageUri}
              results={results}
              onApplyResults={applyResults}
            />
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}
