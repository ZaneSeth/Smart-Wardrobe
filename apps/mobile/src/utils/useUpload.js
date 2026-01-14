import * as React from "react";
import * as ImageManipulator from "expo-image-manipulator";

// 图片压缩工具函数 - 云端版
const compressImage = async (
  uri,
  maxSizeKB = 2048,
  preserveQuality = false,
  maxDimensionPx = null,
) => {
  try {
    console.log("🔧 Starting image compression...");
    console.log("📏 Target max size:", maxSizeKB, "KB");
    console.log("🎯 Preserve quality mode:", preserveQuality);
    console.log("📐 Max dimension limit:", maxDimensionPx || "auto");

    // 获取原始图片大小
    let originalSizeKB = 0;
    let originalWidth = 0;
    let originalHeight = 0;

    try {
      const originalResult = await ImageManipulator.manipulateAsync(uri, [], {
        format: ImageManipulator.SaveFormat.JPEG,
      });
      originalWidth = originalResult.width;
      originalHeight = originalResult.height;

      const originalResponse = await fetch(uri);
      const originalBlob = await originalResponse.blob();
      originalSizeKB = Math.round(originalBlob.size / 1024);
      console.log(
        `📊 Original: ${originalWidth}x${originalHeight}, ${originalSizeKB}KB`,
      );
    } catch (sizeError) {
      console.warn("⚠️ Could not determine original size:", sizeError.message);
    }

    let currentUri = uri;
    let compressionQuality = preserveQuality ? 0.9 : 0.8;
    let maxDimension = maxDimensionPx || (preserveQuality ? 2560 : 1920);

    // 压缩策略
    if (maxSizeKB <= 512) {
      compressionQuality = 0.6;
      maxDimension = maxDimensionPx || 800;
    } else if (maxSizeKB <= 1024) {
      compressionQuality = 0.7;
      maxDimension = maxDimensionPx || 1024;
    }

    // 多次压缩直到达到目标大小
    for (let attempt = 0; attempt < 5; attempt++) {
      console.log(
        `🔄 Compression attempt ${attempt + 1}/5, quality: ${compressionQuality}, maxDimension: ${maxDimension}`,
      );

      const result = await ImageManipulator.manipulateAsync(
        currentUri,
        [
          {
            resize: {
              width: maxDimension,
            },
          },
        ],
        {
          compress: compressionQuality,
          format: preserveQuality
            ? ImageManipulator.SaveFormat.PNG
            : ImageManipulator.SaveFormat.JPEG,
        },
      );

      // 检查压缩后的文件大小
      const response = await fetch(result.uri);
      const blob = await response.blob();
      const sizeKB = Math.round(blob.size / 1024);

      console.log(`📏 Compressed size: ${sizeKB}KB (target: ${maxSizeKB}KB)`);

      if (sizeKB <= maxSizeKB || attempt === 4) {
        const compressionRatio =
          originalSizeKB > 0
            ? ((1 - sizeKB / originalSizeKB) * 100).toFixed(1)
            : "N/A";

        console.log(`✅ Compression complete: ${sizeKB}KB`);

        return {
          uri: result.uri,
          width: result.width,
          height: result.height,
          sizeKB: sizeKB,
          originalSizeKB: originalSizeKB,
          compressionRatio: compressionRatio,
          originalWidth: originalWidth,
          originalHeight: originalHeight,
        };
      }

      // 继续压缩
      currentUri = result.uri;
      if (preserveQuality) {
        compressionQuality = Math.max(0.5, compressionQuality - 0.1);
        maxDimension = Math.max(1024, Math.round(maxDimension * 0.85));
      } else {
        compressionQuality = Math.max(0.2, compressionQuality - 0.15);
        maxDimension = Math.max(600, Math.round(maxDimension * 0.75));
      }
    }

    console.warn("⚠️ Failed to compress to target size after 5 attempts");
    return {
      uri: currentUri,
      sizeKB: 0,
      originalSizeKB: originalSizeKB,
      error: "Failed to reach target size after maximum attempts",
    };
  } catch (error) {
    console.error("❌ Image compression failed:", error);
    return {
      uri: uri,
      sizeKB: 0,
      error: error.message,
    };
  }
};

// 将 React Native asset 转换为 base64 的工具函数
const convertAssetToBase64 = async (asset) => {
  try {
    console.log("🔄 Converting React Native asset to base64...");

    const result = await ImageManipulator.manipulateAsync(asset.uri, [], {
      format: ImageManipulator.SaveFormat.JPEG,
      base64: true,
    });

    const base64DataUri = `data:image/jpeg;base64,${result.base64}`;
    console.log("✅ Asset converted to base64, length:", base64DataUri.length);
    return base64DataUri;
  } catch (error) {
    console.error("❌ Asset to base64 conversion failed:", error);
    throw new Error(`Failed to convert asset to base64: ${error.message}`);
  }
};

console.log("🚀 Cloud Storage Upload Hook Initialized (Supabase Backend)");

function useUpload() {
  const [loading, setLoading] = React.useState(false);

  const upload = React.useCallback(async (input) => {
    try {
      setLoading(true);

      if ("reactNativeAsset" in input && input.reactNativeAsset) {
        const asset = input.reactNativeAsset;
        const compressionConfig = input.compressionConfig || {
          enabled: true,
          maxSizeKB: 2048,
        };

        console.log("📤 Uploading React Native asset:", asset.uri);
        console.log("🔧 Compression config:", compressionConfig);

        let processedAsset = asset;

        // 压缩处理
        if (compressionConfig.enabled) {
          try {
            const compressed = await compressImage(
              asset.uri,
              compressionConfig.maxSizeKB || 2048,
              compressionConfig.preserveQuality || false,
              compressionConfig.maxDimensionPx,
            );

            if (compressed.sizeKB > 0 && !compressed.error) {
              console.log("✅ Image compressed successfully:", {
                originalSize: compressed.originalSizeKB + "KB",
                compressedSize: compressed.sizeKB + "KB",
                compressionRatio: compressed.compressionRatio + "%",
              });

              processedAsset = {
                ...asset,
                uri: compressed.uri,
                width: compressed.width,
                height: compressed.height,
                fileSize: compressed.sizeKB * 1024,
              };
            } else {
              console.warn(
                "⚠️ Compression failed, using original:",
                compressed.error,
              );
            }
          } catch (compressionError) {
            console.warn(
              "⚠️ Image compression failed, using original:",
              compressionError.message,
            );
          }
        }

        // 转换为 base64 并上传
        console.log("📤 Converting to base64 for backend upload...");
        let base64DataUri = await convertAssetToBase64(processedAsset);
        let base64SizeKB = Math.round((base64DataUri.length * 3) / 4 / 1024);
        console.log("📏 Base64 size:", base64SizeKB, "KB");

        // 如果太大，尝试进一步压缩
        if (base64SizeKB > 8192 && compressionConfig.enabled) {
          console.log("⚠️ Base64 too large, applying additional compression...");
          try {
            const furtherCompressed = await compressImage(
              processedAsset.uri,
              Math.min(1024, compressionConfig.maxSizeKB || 1024),
              compressionConfig.preserveQuality || false,
            );

            if (furtherCompressed.sizeKB > 0 && !furtherCompressed.error) {
              const smallerBase64 = await convertAssetToBase64({
                ...processedAsset,
                uri: furtherCompressed.uri,
              });
              const smallerSizeKB = Math.round(
                (smallerBase64.length * 3) / 4 / 1024,
              );

              if (smallerSizeKB < base64SizeKB) {
                console.log("✅ Using further compressed version");
                base64DataUri = smallerBase64;
                base64SizeKB = smallerSizeKB;
              }
            }
          } catch (furtherCompressionError) {
            console.warn(
              "⚠️ Further compression failed:",
              furtherCompressionError.message,
            );
          }
        }

        // 通过后端 API 上传
        const response = await fetch("/api/upload", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            base64: base64DataUri,
            type: processedAsset.mimeType || "image/jpeg",
            name: `image_${Date.now()}.jpg`,
            metadata: {
              width: processedAsset.width,
              height: processedAsset.height,
              size: processedAsset.fileSize,
              source: "react-native-asset",
              compressed: processedAsset.uri !== asset.uri,
            },
          }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error("❌ Backend upload error:", errorText);

          if (response.status === 413) {
            throw new Error(
              compressionConfig.enabled
                ? "图片文件过大，即使压缩后仍超出限制。请选择更小的图片。"
                : "原图文件过大。请启用压缩或选择更小的图片。",
            );
          }

          throw new Error(
            `Backend upload failed: ${response.status} - ${response.statusText}`,
          );
        }

        const data = await response.json();

        if (!data.success) {
          throw new Error(data.details || data.error || "Upload failed");
        }

        console.log("✅ Upload successful:", data.url);
        return { url: data.url, mimeType: data.mimeType || "image/jpeg" };
      } else if ("url" in input) {
        // URL上传
        const response = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: input.url }),
        });

        if (!response.ok) {
          throw new Error(`URL upload failed: ${response.status}`);
        }

        const data = await response.json();
        if (!data.success) {
          throw new Error(data.error || "URL upload failed");
        }

        return { url: data.url, mimeType: data.mimeType || "image/jpeg" };
      } else if ("base64" in input) {
        // Base64上传
        const response = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ base64: input.base64 }),
        });

        if (!response.ok) {
          throw new Error(`Base64 upload failed: ${response.status}`);
        }

        const data = await response.json();
        if (!data.success) {
          throw new Error(data.error || "Base64 upload failed");
        }

        return { url: data.url, mimeType: data.mimeType || "image/jpeg" };
      } else {
        // Buffer上传
        const response = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/octet-stream" },
          body: input.buffer,
        });

        if (!response.ok) {
          throw new Error(`Buffer upload failed: ${response.status}`);
        }

        const data = await response.json();
        if (!data.success) {
          throw new Error(data.error || "Buffer upload failed");
        }

        return { url: data.url, mimeType: data.mimeType || "image/jpeg" };
      }
    } catch (uploadError) {
      console.error("❌ Upload error:", uploadError);

      let errorMessage = "Upload failed";

      if (
        uploadError instanceof TypeError &&
        uploadError.message.includes("Failed to fetch")
      ) {
        errorMessage = "网络连接失败，请检查网络连接后重试";
      } else if (uploadError.name === "AbortError") {
        errorMessage = "上传超时，请重试";
      } else if (uploadError instanceof Error) {
        errorMessage = uploadError.message;
      } else if (typeof uploadError === "string") {
        errorMessage = uploadError;
      }

      return { error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  return [upload, { loading }];
}

export { useUpload };
export default useUpload;
