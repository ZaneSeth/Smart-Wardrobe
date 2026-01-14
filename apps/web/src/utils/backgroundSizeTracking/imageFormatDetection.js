export const detectImageFormat = (imageData) => {
  const isDataURI = imageData.startsWith("data:");
  const isHttpURL =
    imageData.startsWith("http://") || imageData.startsWith("https://");

  return {
    isDataURI,
    isHttpURL,
    formatType: isDataURI ? "data URI" : isHttpURL ? "HTTP URL" : "Unknown",
  };
};

export const analyzeReplicateResponse = (processed_url, addTestResult) => {
  const { isDataURI, isHttpURL, formatType } = detectImageFormat(processed_url);

  addTestResult(
    "🔍 Replicate返回格式分析",
    isDataURI
      ? "返回 data URI（小图片）"
      : isHttpURL
        ? "返回 HTTP URL（大图片）⚠️"
        : "未知格式",
    isHttpURL ? "warning" : "success",
    {
      格式类型: formatType,
      URL长度: processed_url.length,
      URL前100字符: processed_url.substring(0, 100),
      是否需要额外处理: isHttpURL,
      实际使用建议: isHttpURL ? "移动端需要fetch下载并转base64" : "可直接使用",
    },
  );

  if (isHttpURL) {
    addTestResult("⚠️ 检测到HTTP URL", "这将导致移动端步骤2失败！", "error", {
      问题: "移动端代码直接把URL当base64传给步骤2",
      正确处理: "需要先fetch下载URL，转换为base64",
      URL示例: processed_url,
      移动端实测行为: "会直接把URL字符串当base64传API导致无效图片数据",
    });
  }

  return { isDataURI, isHttpURL };
};

export const analyzeInputDataFormat = (
  transparentData,
  addTestResult,
  testType = "步骤2",
) => {
  const { isDataURI, isHttpURL, formatType } =
    detectImageFormat(transparentData);

  addTestResult(
    `🔍 ${testType}输入数据诊断`,
    isDataURI
      ? "接收到 data URI ✅"
      : isHttpURL
        ? "接收到 HTTP URL ❌ (错误！)"
        : "未知格式",
    isHttpURL ? "error" : "success",
    {
      数据类型: formatType,
      数据长度: transparentData.length,
      前100字符: transparentData.substring(0, 100),
      移动端实测行为: isHttpURL
        ? "会直接把URL当base64传API导致失败"
        : "正常处理",
    },
  );

  return { isDataURI, isHttpURL };
};
