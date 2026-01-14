import { useState, useRef } from "react";

export function useImageDiagnosis() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [sizeTracker, setSizeTracker] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [compressionSettings, setCompressionSettings] = useState({
    targetWidth1024: 1024,
    targetWidth900: 900,
    targetWidth800: 800,
    quality: 0.8,
    maxDimension: 2048,
  });
  const fileInputRef = useRef(null);

  const addSizeStep = (
    stepName,
    imageData,
    width,
    height,
    fileSize,
    notes = "",
  ) => {
    const step = {
      id: Date.now() + Math.random(),
      step: sizeTracker.length + 1,
      stepName,
      width,
      height,
      fileSize: Math.round(fileSize / 1024),
      aspectRatio: width && height ? (width / height).toFixed(2) : null,
      imageData,
      notes,
      timestamp: new Date().toLocaleTimeString(),
    };

    setSizeTracker((prev) => [...prev, step]);
    return step;
  };

  const clearTracker = () => {
    setSizeTracker([]);
    setCurrentStep(0);
    setError(null);
  };

  const clearFile = () => {
    setSelectedFile(null);
    setPreviewUrl("");
    clearTracker();
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return {
    selectedFile,
    setSelectedFile,
    previewUrl,
    setPreviewUrl,
    sizeTracker,
    setSizeTracker,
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
  };
}
