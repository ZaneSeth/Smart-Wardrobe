export const analyzeSizeMatch = (
  imageUrl,
  originalSize,
  testName,
  addTestResult,
  onComplete,
) => {
  const img = new Image();

  img.onload = () => {
    const size = { width: img.width, height: img.height };
    const sizeMatch =
      originalSize.width === size.width && originalSize.height === size.height;

    addTestResult(
      `📏 ${testName}结果尺寸`,
      `${size.width}x${size.height}`,
      sizeMatch ? "success" : "warning",
    );

    if (!sizeMatch) {
      addTestResult(
        "⚠️ 尺寸差异",
        `原始${originalSize.width}x${originalSize.height} → ${testName}${size.width}x${size.height}`,
        "warning",
      );
    }

    if (onComplete) {
      onComplete(size, sizeMatch);
    }
  };

  img.onerror = () => {
    addTestResult(`❌ ${testName}结果加载失败`, "URL可能无效", "error");
  };

  img.src = imageUrl;
};

export const analyzeCanvasSize = (
  imageUrl,
  originalSize,
  addTestResult,
  setBackgroundModels,
) => {
  const canvasImg = new Image();

  canvasImg.onload = () => {
    const size = { width: canvasImg.width, height: canvasImg.height };
    const sizeMatch =
      originalSize.width === size.width && originalSize.height === size.height;

    addTestResult(
      "🖼️ Canvas结果尺寸",
      `${size.width}x${size.height}`,
      sizeMatch ? "success" : "error",
    );

    addTestResult(
      "📊 Canvas尺寸对比",
      `原始${originalSize.width}x${originalSize.height} → Canvas${size.width}x${size.height}`,
      sizeMatch ? "success" : "error",
    );

    setBackgroundModels((prev) => ({
      ...prev,
      canvas: imageUrl,
    }));
  };

  canvasImg.src = imageUrl;
};

export const analyzeSvgSize = (
  imageUrl,
  originalSize,
  addTestResult,
  setBackgroundModels,
  result,
) => {
  const svgImg = new Image();

  svgImg.onload = () => {
    const size = { width: svgImg.width, height: svgImg.height };
    const sizeMatch =
      originalSize.width === size.width && originalSize.height === size.height;

    addTestResult(
      "🌟 SVG结果尺寸",
      `${size.width}x${size.height}`,
      sizeMatch ? "success" : "error",
    );

    addTestResult(
      "📊 SVG尺寸对比",
      `原始${originalSize.width}x${originalSize.height} → SVG${size.width}x${size.height}`,
      sizeMatch ? "success" : "error",
    );

    const isSvgData =
      imageUrl.includes("data:image/svg") ||
      result.analysis?.processing_method?.includes("svg");

    addTestResult(
      "🔍 SVG数据类型",
      isSvgData ? "真正的SVG" : "可能是PNG标记为SVG",
      isSvgData ? "info" : "warning",
    );

    setBackgroundModels((prev) => ({
      ...prev,
      svg: imageUrl,
    }));
  };

  svgImg.onerror = () => {
    addTestResult("❌ SVG图片加载失败", "可能是无效的SVG数据", "error");
  };

  svgImg.src = imageUrl;
};

export const analyzeApiSize = (
  imageUrl,
  originalSize,
  addTestResult,
  setBackgroundModels,
) => {
  const apiImg = new Image();

  apiImg.onload = () => {
    const size = { width: apiImg.width, height: apiImg.height };
    const sizeMatch =
      originalSize.width === size.width && originalSize.height === size.height;

    addTestResult(
      "🔗 API结果尺寸",
      `${size.width}x${size.height}`,
      sizeMatch ? "success" : "error",
    );

    addTestResult(
      "📊 API尺寸对比",
      `原始${originalSize.width}x${originalSize.height} → API${size.width}x${size.height}`,
      sizeMatch ? "success" : "error",
    );

    setBackgroundModels((prev) => ({
      ...prev,
      api: imageUrl,
    }));
  };

  apiImg.src = imageUrl;
};
