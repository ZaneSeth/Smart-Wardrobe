export const handleFileSelect = (
  event,
  setSelectedFile,
  setTestResults,
  setBackgroundModels,
  setPreviewUrl,
  setOriginalSize,
  addTestResult,
) => {
  const file = event.target.files[0];
  if (!file) return;

  setSelectedFile(file);
  setTestResults([]);
  setBackgroundModels({ canvas: null, svg: null, api: null });

  const fileSizeKB = Math.round(file.size / 1024);
  const fileSizeMB = (file.size / 1024 / 1024).toFixed(2);

  addTestResult(
    "📦 文件信息",
    `大小: ${fileSizeMB}MB (${fileSizeKB}KB)`,
    fileSizeKB > 5000 ? "warning" : "info",
    {
      fileName: file.name,
      fileType: file.type,
      fileSizeBytes: file.size,
      isLargeFile: fileSizeKB > 5000,
      expectedReplicateResponse:
        fileSizeKB > 3000 ? "可能返回URL" : "可能返回data URI",
    },
  );

  if (fileSizeKB > 3000) {
    addTestResult(
      "⚠️ 大图片检测",
      `${fileSizeMB}MB图片可能导致Replicate返回URL而非data URI`,
      "warning",
      {
        expectedIssue: "移动端直接把URL当base64传API会失败",
        recommendation: "观察步骤1返回格式，验证URL→base64转换",
      },
    );
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const dataUrl = e.target.result;
    setPreviewUrl(dataUrl);

    const img = new Image();
    img.onload = () => {
      const size = { width: img.width, height: img.height };
      setOriginalSize(size);
      addTestResult(
        "📷 原始图片尺寸",
        `${size.width}x${size.height}`,
        "success",
      );
    };
    img.src = dataUrl;
  };
  reader.readAsDataURL(file);
};
