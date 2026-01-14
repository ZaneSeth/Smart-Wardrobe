import { RotateCw, Tag, Palette, Zap } from "lucide-react-native";

export const PROCESSING_OPTIONS_CONFIG = [
  {
    key: "enableAutoAdjust",
    title: "自动调整",
    description: "检测并校正衣物朝向",
    icon: RotateCw,
  },
  {
    key: "enableClassification",
    title: "智能分类",
    description: "自动识别衣物类型和属性",
    icon: Tag,
  },
  {
    key: "enableColorDetection",
    title: "颜色识别",
    description: "提取主要颜色和色彩特征",
    icon: Palette,
  },
  {
    key: "enableQualityEnhancement",
    title: "质量增强",
    description: "优化图片清晰度和对比度",
    icon: Zap,
  },
];

export const DEFAULT_PROCESSING_OPTIONS = {
  enableAutoAdjust: true,
  enableClassification: true,
  enableColorDetection: true,
  enableQualityEnhancement: false,
};
