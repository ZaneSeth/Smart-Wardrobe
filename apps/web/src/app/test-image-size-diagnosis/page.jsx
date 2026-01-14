"use client";

import { useImageDiagnosis } from "@/hooks/useImageDiagnosis";
import { handleFileSelect, runFullDiagnosis } from "@/utils/imageDiagnosisFlow";
import { DiagnosisHeader } from "@/components/ImageDiagnosis/DiagnosisHeader";
import { FileSelector } from "@/components/ImageDiagnosis/FileSelector";
import { CompressionSettings } from "@/components/ImageDiagnosis/CompressionSettings";
import { DiagnosisProgress } from "@/components/ImageDiagnosis/DiagnosisProgress";
import { ImagePreview } from "@/components/ImageDiagnosis/ImagePreview";
import { SizeTracker } from "@/components/ImageDiagnosis/SizeTracker";
import { ErrorDisplay } from "@/components/ImageDiagnosis/ErrorDisplay";
import { DiagnosisInfo } from "@/components/ImageDiagnosis/DiagnosisInfo";

export default function TestImageSizeDiagnosisPage() {
  const {
    selectedFile,
    setSelectedFile,
    previewUrl,
    setPreviewUrl,
    sizeTracker,
    currentStep,
    setCurrentStep,
    loading,
    setLoading,
    error,
    setError,
    compressionSettings,
    setCompressionSettings,
    fileInputRef,
    addSizeStep,
    clearTracker,
    clearFile,
  } = useImageDiagnosis();

  const onFileSelect = (event) => {
    handleFileSelect(
      event,
      setSelectedFile,
      setError,
      clearTracker,
      setPreviewUrl,
      addSizeStep,
    );
  };

  const onRunDiagnosis = () => {
    runFullDiagnosis(
      selectedFile,
      previewUrl,
      compressionSettings,
      setLoading,
      setError,
      setCurrentStep,
      addSizeStep,
    );
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <DiagnosisHeader />

        <div className="grid lg:grid-cols-3 gap-6">
          {/* 左侧：控制面板 */}
          <div className="lg:col-span-1 space-y-6">
            <FileSelector
              fileInputRef={fileInputRef}
              onFileSelect={onFileSelect}
              selectedFile={selectedFile}
              onClearFile={clearFile}
            />

            <CompressionSettings
              settings={compressionSettings}
              onSettingsChange={setCompressionSettings}
            />

            <button
              onClick={onRunDiagnosis}
              disabled={loading || !selectedFile}
              className={`w-full px-6 py-3 rounded-lg font-semibold ${
                loading || !selectedFile
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700"
              } text-white transition-all`}
            >
              {loading ? "🔄 诊断进行中..." : "🔍 开始完整尺寸诊断"}
            </button>

            {currentStep > 0 && <DiagnosisProgress currentStep={currentStep} />}
          </div>

          {/* 中间：原图预览 */}
          <div className="lg:col-span-1">
            <ImagePreview previewUrl={previewUrl} />
          </div>

          {/* 右侧：尺寸追踪结果 */}
          <div className="lg:col-span-1">
            <SizeTracker sizeTracker={sizeTracker} onClear={clearTracker} />
          </div>
        </div>

        <ErrorDisplay error={error} />

        <DiagnosisInfo compressionSettings={compressionSettings} />
      </div>
    </div>
  );
}
