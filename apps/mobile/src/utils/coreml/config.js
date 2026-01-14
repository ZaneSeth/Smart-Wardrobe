/**
 * Core ML模型配置
 */
export const COREML_MODELS = {
  segmentation: "DeepLabV3",
  classification: "MobileNetV2",
  objectDetection: "YOLOv3",
};

/**
 * 支持的图片格式
 */
export const SUPPORTED_FORMATS = ["jpg", "jpeg", "png", "webp"];

/**
 * 图片处理配置
 */
export const IMAGE_PROCESSING_CONFIG = {
  maxSize: 1024,
  compressionQuality: 0.9,
  defaultFormat: "jpeg",
};

/**
 * 置信度阈值
 */
export const CONFIDENCE_THRESHOLDS = {
  segmentation: 0.7,
  classification: 0.8,
  objectDetection: 0.7,
  minRotation: 5, // 最小旋转角度（度）
  asymmetryRatio: 0.3, // 翻转判断的不对称比例
};

/**
 * 批处理配置
 */
export const BATCH_PROCESSING_CONFIG = {
  defaultConcurrency: 2,
  delayBetweenBatches: 100, // ms
};
