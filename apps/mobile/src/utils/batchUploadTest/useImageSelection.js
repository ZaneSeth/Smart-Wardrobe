import { useState } from "react";
import * as ImagePicker from "expo-image-picker";

export function useImageSelection(addLog) {
  const [selectedImages, setSelectedImages] = useState([]);

  const pickTestImages = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets) {
        setSelectedImages(result.assets);
        addLog(`📸 已选择 ${result.assets.length} 张图片`, "success");
      }
    } catch (error) {
      addLog(`❌ 选择图片失败: ${error.message}`, "error");
    }
  };

  const pickCompressedTestImages = async (compressionLevel = 0.3) => {
    try {
      addLog(`📸 选择压缩图片 (质量: ${compressionLevel})`, "info");

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: compressionLevel,
      });

      if (!result.canceled && result.assets) {
        setSelectedImages(result.assets);

        const estimatedSizes = result.assets.map((asset) => ({
          uri: asset.uri,
          width: asset.width,
          height: asset.height,
          estimatedKB: Math.round(
            (asset.width * asset.height * compressionLevel * 0.5) / 1024,
          ),
        }));

        addLog(`✅ 已选择 ${result.assets.length} 张压缩图片`, "success");
        estimatedSizes.forEach((img, index) => {
          addLog(
            `   图片${index + 1}: ${img.width}x${img.height} (预估~${img.estimatedKB}KB)`,
            "info",
          );
        });

        const maxEstimated = Math.max(
          ...estimatedSizes.map((img) => img.estimatedKB),
        );
        if (maxEstimated > 2000) {
          addLog(`⚠️ 最大图片预估${maxEstimated}KB，可能仍然太大`, "error");
          addLog(`💡 建议尝试质量0.2或更小的图片`, "info");
        }
      }
    } catch (error) {
      addLog(`❌ 选择压缩图片失败: ${error.message}`, "error");
    }
  };

  const pickHighCompressedTestImages = async () => {
    await pickCompressedTestImages(0.2);
  };

  return {
    selectedImages,
    pickTestImages,
    pickCompressedTestImages,
    pickHighCompressedTestImages,
  };
}
