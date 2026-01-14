import { useState, useRef } from "react";

export function useBackgroundSizeTracking() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [originalSize, setOriginalSize] = useState(null);
  const [testResults, setTestResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [backgroundModels, setBackgroundModels] = useState({
    svg: null,
    api: null,
  });
  const [selectedBgColor, setSelectedBgColor] = useState("#F8F9FA");
  const fileInputRef = useRef(null);

  const addTestResult = (step, message, status = "info", details = null) => {
    const timestamp = new Date().toLocaleTimeString();
    setTestResults((prev) => [
      ...prev,
      {
        step,
        message,
        status,
        details,
        timestamp,
        id: Date.now(),
      },
    ]);
  };

  const clearFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setOriginalSize(null);
    setTestResults([]);
    setBackgroundModels({ svg: null, api: null });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return {
    selectedFile,
    setSelectedFile,
    previewUrl,
    setPreviewUrl,
    originalSize,
    setOriginalSize,
    testResults,
    setTestResults,
    loading,
    setLoading,
    backgroundModels,
    setBackgroundModels,
    selectedBgColor,
    setSelectedBgColor,
    fileInputRef,
    addTestResult,
    clearFile,
  };
}
