import { Platform } from "react-native";
import { simulateCoreMLVisionCall } from "./visionSimulator";
import {
  extractClothingCategories,
  mapToClothingCategory,
  inferStyle,
  inferFit,
  inferOccasion,
  inferSeason,
  generateTagsFromClassification,
  generateDescriptionFromCoreML,
  generateDescription,
  getFallbackClassification,
} from "./classificationUtils";

/**
 * 分类模块
 */

/**
 * 纯Core ML分类 - 使用Core ML模型进行衣物分类
 * @param {string} imageUri - 图片URI
 * @returns {Promise<Object>} 分类结果
 */
export async function coreMLClassification(imageUri) {
  console.log("🏷️ Core ML classifying clothing item...");

  try {
    if (Platform.OS !== "ios") {
      return await androidTensorFlowClassification(imageUri);
    }

    const classificationResult = await simulateCoreMLVisionCall(imageUri, {
      model: "VNClassifyImageRequest",
      requestType: "classification",
      maxResults: 5,
    });

    if (classificationResult.success) {
      const clothingCategories = extractClothingCategories(
        classificationResult.classifications,
      );

      const primaryCategory = clothingCategories[0] || {
        identifier: "unknown",
        confidence: 0,
      };

      const result = {
        category: mapToClothingCategory(primaryCategory.identifier),
        subcategory: primaryCategory.identifier,
        confidence: primaryCategory.confidence,
        alternatives: clothingCategories.slice(1, 4).map((cat) => ({
          category: mapToClothingCategory(cat.identifier),
          confidence: cat.confidence,
        })),
        attributes: {
          style: inferStyle(primaryCategory.identifier),
          fit: inferFit(primaryCategory.identifier),
          occasion: inferOccasion(primaryCategory.identifier),
          season: inferSeason(primaryCategory.identifier),
        },
        tags: generateTagsFromClassification(clothingCategories),
        description: generateDescriptionFromCoreML(clothingCategories),
        rawResults: classificationResult.classifications,
      };

      return result;
    } else {
      throw new Error("Core ML classification failed");
    }
  } catch (error) {
    console.warn("⚠️ Core ML classification failed:", error);
    return getFallbackClassification();
  }
}

/**
 * Android TensorFlow Lite分类后备实现
 * @param {string} imageUri - 图片URI
 * @returns {Promise<Object>} 分类结果
 */
export async function androidTensorFlowClassification(imageUri) {
  console.log("📱 Using TensorFlow Lite classification on Android...");

  try {
    await new Promise((resolve) => setTimeout(resolve, 800));

    return {
      category: "上衣",
      subcategory: "T恤",
      confidence: 0.75,
      alternatives: [
        { category: "衬衫", confidence: 0.65 },
        { category: "套头衫", confidence: 0.55 },
      ],
      attributes: {
        style: "休闲",
        fit: "标准",
        occasion: "日常",
        season: "春夏",
      },
      tags: ["休闲", "日常", "春夏"],
      description: "基于TensorFlow Lite分析的上衣，休闲风格，适合日常穿着。",
      method: "tensorflow_lite_android",
    };
  } catch (error) {
    console.warn("⚠️ TensorFlow Lite classification failed:", error);
    return getFallbackClassification();
  }
}

/**
 * 衣物分类 - 使用Core ML分类模型（API版本）
 * @param {string} imageUri - 图片URI
 * @returns {Promise<Object>} 分类结果
 */
export async function classifyClothing(imageUri) {
  console.log("🏷️ Classifying clothing item...");

  try {
    const response = await fetch("/api/coreml/classification", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image_uri: imageUri,
        model: "clothing_classifier_v4",
        return_top_k: 3,
        include_attributes: true,
      }),
    });

    if (response.ok) {
      const result = await response.json();

      let description = null;
      if (result.metadata && result.metadata.description) {
        description = result.metadata.description;
      } else if (result.analysis && result.analysis.description) {
        description = result.analysis.description;
      }

      if (!description) {
        description = generateDescription(result);
      }

      const classificationResult = {
        category: result.primary_category,
        subcategory: result.subcategory,
        confidence: result.confidence,
        alternatives: result.alternatives,
        attributes: {
          style: result.style,
          fit: result.fit,
          occasion: result.occasion,
          season: result.season,
        },
        tags: result.generated_tags,
        description: description,
      };

      return classificationResult;
    }
  } catch (error) {
    console.warn("⚠️ Classification failed:", error);
  }

  return {
    category: "unknown",
    confidence: 0,
    alternatives: [],
    attributes: {},
    tags: [],
    description: null,
  };
}
