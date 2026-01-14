// 🧪 检查URL是否有效的辅助函数
export const checkUrlValidity = (url) => {
  if (!url) return { valid: false, reason: "URL为空" };

  try {
    const urlObj = new URL(url);

    // 检查是否为处理过的URL（包含特殊参数）
    const isProcessedUrl =
      url.includes("/-/") &&
      (url.includes("/grayscale/") ||
        url.includes("/border/") ||
        url.includes("/format/"));

    return {
      valid: true,
      isProcessed: isProcessedUrl,
      domain: urlObj.hostname,
      hasParams: url.includes("/-/"),
    };
  } catch (error) {
    return { valid: false, reason: "URL格式无效" };
  }
};
