export const convertUrlToBase64 = async (
  url,
  addTestResult,
  testType = "URL",
) => {
  addTestResult(`🌐 ${testType}→base64转换`, "开始下载URL并转换", "info");

  try {
    const urlResponse = await fetch(url);
    if (!urlResponse.ok) {
      throw new Error(`下载失败: ${urlResponse.status}`);
    }

    const blob = await urlResponse.blob();
    const arrayBuffer = await blob.arrayBuffer();

    const base64String = btoa(
      new Uint8Array(arrayBuffer).reduce(
        (data, byte) => data + String.fromCharCode(byte),
        "",
      ),
    );

    addTestResult(
      `✅ ${testType}→base64转换成功`,
      `转换后大小: ${Math.round((base64String.length * 3) / 4 / 1024)}KB`,
      "success",
      {
        原URL: url.substring(0, 100),
        base64长度: base64String.length,
        base64前50字符: base64String.substring(0, 50),
      },
    );

    return base64String;
  } catch (conversionError) {
    addTestResult(
      `❌ ${testType}→base64转换失败`,
      conversionError.message,
      "error",
    );
    throw conversionError;
  }
};

export const extractBase64FromDataUri = (
  dataUri,
  addTestResult,
  testType = "提取base64",
) => {
  const base64 = dataUri.split(",")[1];
  addTestResult(`✅ ${testType}`, "从data URI提取", "success");
  return base64;
};

export const processImageData = async (
  imageData,
  addTestResult,
  testType = "处理",
) => {
  const isDataURI = imageData.startsWith("data:");
  const isHttpURL =
    imageData.startsWith("http://") || imageData.startsWith("https://");

  if (isHttpURL) {
    const base64 = await convertUrlToBase64(imageData, addTestResult, testType);
    return base64;
  } else if (isDataURI) {
    return extractBase64FromDataUri(imageData, addTestResult, testType);
  } else {
    addTestResult(`ℹ️ ${testType}使用原始数据`, "假设为纯base64", "info");
    return imageData;
  }
};
