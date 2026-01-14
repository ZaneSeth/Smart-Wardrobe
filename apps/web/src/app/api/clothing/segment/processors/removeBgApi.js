/**
 * Remove.bg API 直接处理逻辑
 */

/**
 * 🔧 直接处理Remove.bg逻辑，避免内部API调用
 * @param {string} base64Image - Base64图片数据
 * @param {string} size - 图片尺寸选项
 * @returns {Object} 处理结果
 */
export async function processRemoveBgDirect(base64Image, size = "auto") {
  console.log("🔧 直接处理Remove.bg逻辑...");

  const startTime = Date.now();

  try {
    // 检查API密钥
    const apiKey = process.env.REMOVEBG_API_KEY;
    if (!apiKey) {
      throw new Error("Remove.bg API密钥未配置");
    }

    // 准备图片数据
    let imageData = base64Image;
    if (imageData.startsWith("data:image/")) {
      imageData = imageData.split(",")[1];
    }

    console.log("🌐 调用Remove.bg API...");

    // 调用Remove.bg API
    const response = await fetch("https://api.remove.bg/v1.0/removebg", {
      method: "POST",
      headers: {
        "X-Api-Key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image_file_b64: imageData,
        size: size,
        format: "png",
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ Remove.bg API错误:", response.status, errorText);
      throw new Error(`Remove.bg API错误: ${response.status} - ${errorText}`);
    }

    // 获取处理后的图片
    const resultBuffer = await response.arrayBuffer();
    const base64Result = Buffer.from(resultBuffer).toString("base64");
    const dataUrl = `data:image/png;base64,${base64Result}`;

    const processingTime = (Date.now() - startTime) / 1000;

    return {
      success: true,
      segmented_image_url: dataUrl,
      analysis: {
        processing_time: processingTime,
        service: "Remove.bg Professional",
        quality: "professional",
      },
    };
  } catch (error) {
    console.error("❌ Remove.bg直接处理失败:", error);
    throw error;
  }
}
