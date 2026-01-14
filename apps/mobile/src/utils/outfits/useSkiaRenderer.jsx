import { useRef, useCallback } from "react";
import { Dimensions, Alert } from "react-native";
import {
  Skia,
  useCanvasRef,
  Canvas,
  Group,
  Image as SkiaImage,
  rect,
  rrect,
} from "@shopify/react-native-skia";
import * as FileSystem from "expo-file-system";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

/**
 * 🎨 Skia 搭配渲染和导出 Hook
 */
export function useSkiaRenderer() {
  const canvasRef = useCanvasRef();

  // 🎯 加载图片为 Skia Image
  const loadSkiaImage = useCallback(async (imageUri) => {
    try {
      console.log("🖼️ Loading Skia image from:", imageUri);

      let finalUri = imageUri;

      // 处理 data URI
      if (imageUri.startsWith("data:image/")) {
        // data URI 可以直接使用
        finalUri = imageUri;
      } else if (
        imageUri.startsWith("http://") ||
        imageUri.startsWith("https://")
      ) {
        // HTTP URL 需要先下载到本地
        const localUri = `${FileSystem.cacheDirectory}skia_temp_${Date.now()}.png`;
        const downloadResult = await FileSystem.downloadAsync(
          imageUri,
          localUri,
        );
        finalUri = downloadResult.uri;
      }

      // 使用 Skia 加载图片
      const imageData = await Skia.Data.fromURI(finalUri);
      const image = Skia.Image.MakeImageFromEncoded(imageData);

      if (!image) {
        throw new Error("Failed to create Skia image");
      }

      console.log("✅ Skia image loaded successfully");
      return image;
    } catch (error) {
      console.error("❌ Failed to load Skia image:", error);
      throw error;
    }
  }, []);

  // 🎯 渲染搭配到 Skia Canvas
  const renderOutfitToCanvas = useCallback(
    async (outfitItems, canvasSize = { width: 400, height: 600 }) => {
      try {
        console.log("🎨 Starting Skia outfit rendering...");
        console.log("📋 Items to render:", outfitItems.length);
        console.log("📐 Canvas size:", canvasSize);

        if (!canvasRef.current) {
          throw new Error("Canvas reference not available");
        }

        const surface = canvasRef.current;
        const canvas = surface.getCanvas();

        // 清空画布
        canvas.clear(Skia.Color("#FFFFFF"));

        // 🎯 渲染每个衣物
        for (const item of outfitItems) {
          try {
            console.log(`🎯 Rendering item: ${item.name} (ID: ${item.id})`);

            const imageUri =
              item.processed_image_url ||
              item.background_removal?.processed_image_url ||
              item.image_url;

            if (!imageUri) {
              console.warn(`⚠️ No image found for item ${item.id}, skipping`);
              continue;
            }

            // 加载 Skia 图片
            const skiaImage = await loadSkiaImage(imageUri);

            // 计算位置和变换
            const x = item.position_x || 0;
            const y = item.position_y || 0;
            const scale = item.scale_factor || 1;
            const rotation = item.rotation || 0;

            console.log(`📍 Item transform:`, {
              x,
              y,
              scale,
              rotation: (rotation * 180) / Math.PI,
            });

            // 应用变换矩阵
            canvas.save();

            // 移动到物体中心
            const itemWidth = 60 * scale;
            const itemHeight = 60 * scale;
            canvas.translate(x + itemWidth / 2, y + itemHeight / 2);

            // 应用旋转
            if (rotation !== 0) {
              canvas.rotate((rotation * 180) / Math.PI, 0, 0);
            }

            // 应用缩放
            if (scale !== 1) {
              canvas.scale(scale, scale);
            }

            // 绘制图片（以中心为原点）
            const imageRect = rect(-30, -30, 60, 60);
            canvas.drawImageRect(skiaImage, undefined, imageRect);

            canvas.restore();

            console.log(`✅ Item ${item.id} rendered successfully`);
          } catch (itemError) {
            console.error(`❌ Failed to render item ${item.id}:`, itemError);
            // 继续渲染其他物品
          }
        }

        console.log("🎉 Outfit rendering completed");
        return true;
      } catch (error) {
        console.error("❌ Failed to render outfit:", error);
        throw error;
      }
    },
    [canvasRef, loadSkiaImage],
  );

  // 🎯 导出搭配为图片（简化版 - 保存到缓存）
  const exportOutfitImage = useCallback(
    async (outfitItems, options = {}) => {
      const {
        width = 400,
        height = 600,
        format = "png",
        quality = 1.0,
        filename,
      } = options;

      try {
        console.log("📤 Starting outfit export...");

        // 创建离屏 Surface
        const surface = Skia.Surface.Make(width, height);
        if (!surface) {
          throw new Error("Failed to create Skia surface");
        }

        const canvas = surface.getCanvas();

        // 清空画布 - 白色背景
        canvas.clear(Skia.Color("#FFFFFF"));

        // 渲染每个衣物
        for (const item of outfitItems) {
          try {
            const imageUri =
              item.processed_image_url ||
              item.background_removal?.processed_image_url ||
              item.image_url;

            if (!imageUri) {
              continue;
            }

            const skiaImage = await loadSkiaImage(imageUri);

            // 计算缩放比例（从画布尺寸到导出尺寸）
            const scaleX = width / (SCREEN_WIDTH - 40);
            const scaleY = height / (Dimensions.get("window").height * 0.5);

            const x = (item.position_x || 0) * scaleX;
            const y = (item.position_y || 0) * scaleY;
            const scale = (item.scale_factor || 1) * Math.min(scaleX, scaleY);
            const rotation = item.rotation || 0;

            canvas.save();

            const itemWidth = 60 * scale;
            const itemHeight = 60 * scale;
            canvas.translate(x + itemWidth / 2, y + itemHeight / 2);

            if (rotation !== 0) {
              canvas.rotate((rotation * 180) / Math.PI, 0, 0);
            }

            canvas.scale(scale, scale);

            const imageRect = rect(-30, -30, 60, 60);
            canvas.drawImageRect(skiaImage, undefined, imageRect);

            canvas.restore();
          } catch (itemError) {
            console.error(
              `❌ Export: Failed to render item ${item.id}:`,
              itemError,
            );
          }
        }

        // 🎯 获取图片数据
        const image = surface.makeImageSnapshot();
        const encodedImage = image.encodeToBytes(
          format === "jpg" ? Skia.ImageFormat.JPEG : Skia.ImageFormat.PNG,
          quality * 100,
        );

        // 保存到缓存目录
        const tempFilename = filename || `outfit_${Date.now()}.${format}`;
        const tempUri = `${FileSystem.cacheDirectory}${tempFilename}`;

        // 转换为 base64
        const base64Data = encodedImage.reduce((data, byte) => {
          return data + String.fromCharCode(byte);
        }, "");

        await FileSystem.writeAsStringAsync(tempUri, btoa(base64Data), {
          encoding: FileSystem.EncodingType.Base64,
        });

        console.log("✅ Outfit exported to cache:", tempUri);

        return {
          success: true,
          uri: tempUri,
          width,
          height,
          format,
          filename: tempFilename,
        };
      } catch (error) {
        console.error("❌ Failed to export outfit:", error);
        throw error;
      }
    },
    [loadSkiaImage],
  );

  // 🎯 生成搭配预览图（小尺寸，用于缓存）
  const generatePreviewImage = useCallback(
    async (outfitItems, size = 200) => {
      try {
        const result = await exportOutfitImage(outfitItems, {
          width: size,
          height: size,
          format: "jpg",
          quality: 0.8,
          filename: `outfit_preview_${Date.now()}.jpg`,
        });

        return result?.uri || null;
      } catch (error) {
        console.error("❌ Failed to generate preview:", error);
        return null;
      }
    },
    [exportOutfitImage],
  );

  return {
    canvasRef,
    renderOutfitToCanvas,
    exportOutfitImage,
    generatePreviewImage,
    loadSkiaImage,
  };
}

/**
 * 🎯 Skia Canvas 组件（用于实时预览）
 */
export function SkiaOutfitCanvas({
  outfitItems = [],
  canvasSize = { width: 400, height: 600 },
  style,
  onRenderComplete,
}) {
  const { renderOutfitToCanvas } = useSkiaRenderer();

  const handleTouch = useCallback(async () => {
    if (outfitItems && outfitItems.length > 0) {
      try {
        await renderOutfitToCanvas(outfitItems, canvasSize);
        onRenderComplete?.(true);
      } catch (error) {
        console.error("❌ Canvas render failed:", error);
        onRenderComplete?.(false);
      }
    }
  }, [outfitItems, canvasSize, renderOutfitToCanvas, onRenderComplete]);

  return (
    <Canvas
      style={[
        {
          width: canvasSize?.width || 400,
          height: canvasSize?.height || 600,
        },
        style,
      ]}
      onTouch={handleTouch}
    >
      {/* Skia 内容将在这里渲染 */}
    </Canvas>
  );
}
