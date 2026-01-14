import { Platform } from "react-native";
import { COREML_MODELS, SUPPORTED_FORMATS } from "./config";
import { preprocessImage } from "./imagePreprocessor";
import {
  visionAutoAdjustOrientation,
  autoAdjustOrientation,
} from "./orientation";
import { coreMLClassification, classifyClothing } from "./classification";
import { coreGraphicsColorDetection, detectColors } from "./colorDetection";
import { batchProcess } from "./batchProcessor";
import {
  calculateOverallConfidence,
  generateFallbackResults,
} from "./resultUtils";

/**
 * Core ML衣物图像智能分析服务
 * 使用iOS Vision框架和Core ML模型实现本地AI处理
 * 功能：自动调整朝向、分类识别、颜色识别
 */
export class CoreMLImageProcessor {
  constructor() {
    this.isProcessing = false;
    this.supportedFormats = SUPPORTED_FORMATS;
    this.models = COREML_MODELS;
  }

  /**
   * 主处理方法 - 使用Core ML智能分析单张图片
   * @param {string} imageUri - 图片URI
   * @param {Object} options - 处理选项
   */
  async processClothingImage(imageUri, options = {}) {
    console.log("🤖 Starting Core ML clothing image analysis...");

    const {
      enableAutoAdjust = true,
      enableClassification = true,
      enableColorDetection = true,
    } = options;

    try {
      this.isProcessing = true;
      const results = {
        originalImage: imageUri,
        processedImage: null,
        adjustments: null,
        classification: null,
        colors: null,
        confidence: 0,
        processingTime: 0,
        processingMethod: "coreml_analysis",
      };

      const startTime = Date.now();

      // 1. 预处理 - 图片质量检查和优化
      console.log("📐 Step 1: Image preprocessing...");
      const preprocessed = await preprocessImage(imageUri);
      results.processedImage = preprocessed.uri;

      let currentImage = preprocessed.uri;

      // 2. 图片自动调整 (Vision Framework 对象检测 + 方向识别)
      if (enableAutoAdjust) {
        console.log("🔄 Step 2: Vision Framework Auto Adjustment...");
        const adjustResult = await visionAutoAdjustOrientation(currentImage);
        if (adjustResult.success) {
          results.adjustments = adjustResult.adjustments;
          results.processedImage = adjustResult.adjustedImage;
          currentImage = adjustResult.adjustedImage;
        }
      }

      // 3. 衣物分类 (Core ML Classification)
      if (enableClassification) {
        console.log("🏷️ Step 3: Core ML Classification...");
        const classificationResult = await coreMLClassification(currentImage);
        results.classification = classificationResult;
      }

      // 4. 颜色识别 (Core Graphics + 图像处理)
      if (enableColorDetection) {
        console.log("🎨 Step 4: Core Graphics Color Detection...");
        const colorResult = await coreGraphicsColorDetection(currentImage);
        results.colors = colorResult;
      }

      // 5. 计算总体置信度
      results.confidence = calculateOverallConfidence(results);
      results.processingTime = Date.now() - startTime;

      console.log("✅ Core ML analysis completed:", {
        confidence: results.confidence,
        time: `${results.processingTime}ms`,
        method: "coreml_analysis",
      });

      return {
        success: true,
        results,
        metadata: {
          processingSteps: [
            enableAutoAdjust && "vision_auto_adjust",
            enableClassification && "coreml_classification",
            enableColorDetection && "core_graphics_colors",
          ].filter(Boolean),
          platform: Platform.OS,
          version: "2.0.0-analysis-only",
          models: this.models,
        },
      };
    } catch (error) {
      console.error("❌ Core ML analysis failed:", error);
      return {
        success: false,
        error: error.message,
        fallback: await generateFallbackResults(imageUri),
      };
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Vision框架自动调整 - 检测衣物朝向并自动校正
   */
  async visionAutoAdjustOrientation(imageUri) {
    return await visionAutoAdjustOrientation(imageUri);
  }

  /**
   * Core ML分类 - 使用Core ML模型进行衣物分类
   */
  async coreMLClassification(imageUri) {
    return await coreMLClassification(imageUri);
  }

  /**
   * Core Graphics颜色检测 - 使用图像处理算法提取主要颜色
   */
  async coreGraphicsColorDetection(imageUri) {
    return await coreGraphicsColorDetection(imageUri);
  }

  /**
   * 图片预处理 - 尺寸调整、质量优化
   */
  async preprocessImage(imageUri) {
    return await preprocessImage(imageUri);
  }

  /**
   * 图片自动调整 - 检测衣物朝向并自动校正
   */
  async autoAdjustOrientation(imageUri) {
    return await autoAdjustOrientation(imageUri);
  }

  /**
   * 衣物分类 - 使用Core ML分类模型
   */
  async classifyClothing(imageUri) {
    return await classifyClothing(imageUri);
  }

  /**
   * 颜色识别 - 提取主要颜色和色彩特征
   */
  async detectColors(imageUri) {
    return await detectColors(imageUri);
  }

  /**
   * 批量处理 - 处理多张图片
   */
  async batchProcess(imageUris, options = {}) {
    return await batchProcess(
      imageUris,
      options,
      this.processClothingImage.bind(this),
    );
  }

  // === 辅助方法 - 保持向后兼容 ===

  calculateOverallConfidence(results) {
    return calculateOverallConfidence(results);
  }

  async generateFallbackResults(imageUri) {
    return await generateFallbackResults(imageUri);
  }
}

// 单例实例
export const coreMLProcessor = new CoreMLImageProcessor();
