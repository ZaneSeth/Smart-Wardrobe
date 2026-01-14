import { Platform } from "react-native";
import { manipulateAsync, SaveFormat } from "expo-image-manipulator";
import { simulateCoreMLVisionCall } from "./visionSimulator";
import { calculateOptimalRotation, detectFlipNeeded } from "./geometryUtils";
import { CONFIDENCE_THRESHOLDS } from "./config";

/**
 * 方向调整模块
 */

/**
 * Vision框架自动调整 - 检测衣物朝向并自动校正
 * @param {string} imageUri - 图片URI
 * @returns {Promise<Object>} 调整结果
 */
export async function visionAutoAdjustOrientation(imageUri) {
  console.log("🔄 Vision Framework auto adjusting orientation...");

  try {
    if (Platform.OS !== "ios") {
      throw new Error("Vision Framework is only available on iOS");
    }

    const detectionResult = await simulateCoreMLVisionCall(imageUri, {
      model: "VNDetectRectanglesRequest",
      requestType: "object_detection",
      confidence: 0.7,
    });

    if (detectionResult.success && detectionResult.rectangles) {
      let adjustedImage = imageUri;
      const adjustments = [];

      const dominantRectangle = detectionResult.rectangles[0];
      const rotation = calculateOptimalRotation(dominantRectangle);

      // 根据检测结果应用旋转
      if (Math.abs(rotation) > CONFIDENCE_THRESHOLDS.minRotation) {
        const rotateResult = await manipulateAsync(
          imageUri,
          [{ rotate: rotation }],
          { compress: 0.9, format: SaveFormat.JPEG },
        );
        adjustedImage = rotateResult.uri;
        adjustments.push({
          type: "rotation",
          value: rotation,
          reason: `Detected ${rotation}° tilt in clothing orientation`,
          confidence: detectionResult.confidence,
        });
      }

      // 检测是否需要翻转
      const needsFlip = detectFlipNeeded(dominantRectangle);
      if (needsFlip) {
        const flipResult = await manipulateAsync(
          adjustedImage,
          [{ flip: { horizontal: true } }],
          { compress: 0.9, format: SaveFormat.JPEG },
        );
        adjustedImage = flipResult.uri;
        adjustments.push({
          type: "flip",
          value: { horizontal: true },
          reason: "Detected reversed clothing orientation",
          confidence: detectionResult.confidence,
        });
      }

      return {
        success: true,
        adjustedImage,
        adjustments,
        detectedOrientation: {
          rotation: rotation,
          needsFlip: needsFlip,
          rectangles: detectionResult.rectangles,
        },
        confidence: detectionResult.confidence,
      };
    } else {
      throw new Error("No orientation features detected");
    }
  } catch (error) {
    console.warn("⚠️ Vision auto adjustment failed:", error);
    return {
      success: false,
      adjustedImage: imageUri,
      adjustments: [],
      detectedOrientation: "unknown",
      confidence: 0,
    };
  }
}

/**
 * 图片自动调整 - 检测衣物朝向并自动校正（API版本）
 * @param {string} imageUri - 图片URI
 * @returns {Promise<Object>} 调整结果
 */
export async function autoAdjustOrientation(imageUri) {
  console.log("🔄 Auto adjusting clothing orientation...");

  try {
    const response = await fetch("/api/coreml/orientation", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image_uri: imageUri,
        clothing_types: ["shirt", "pants", "shoes", "dress", "jacket"],
        auto_correct: true,
      }),
    });

    if (response.ok) {
      const result = await response.json();

      let adjustedImage = imageUri;
      const adjustments = [];

      if (result.suggested_rotation !== 0) {
        const rotateResult = await manipulateAsync(
          imageUri,
          [{ rotate: result.suggested_rotation }],
          { compress: 0.9, format: SaveFormat.JPEG },
        );
        adjustedImage = rotateResult.uri;
        adjustments.push({
          type: "rotation",
          value: result.suggested_rotation,
          reason: result.rotation_reason,
        });
      }

      if (result.suggested_flip) {
        const flipResult = await manipulateAsync(
          adjustedImage,
          [{ flip: result.suggested_flip }],
          { compress: 0.9, format: SaveFormat.JPEG },
        );
        adjustedImage = flipResult.uri;
        adjustments.push({
          type: "flip",
          value: result.suggested_flip,
          reason: result.flip_reason,
        });
      }

      return {
        adjustedImage,
        adjustments,
        detectedOrientation: result.detected_orientation,
        confidence: result.confidence,
      };
    }
  } catch (error) {
    console.warn("⚠️ Auto adjustment failed:", error);
  }

  return {
    adjustedImage: imageUri,
    adjustments: [],
    detectedOrientation: "unknown",
    confidence: 0,
  };
}
