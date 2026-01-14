/**
 * Generate AI analysis message for different tasks
 * 🆕 更新为使用 GPT-4o-mini
 */
export function generateAIMessage(aiAnalysis, task) {
  const taskNames = {
    background_removal: "背景移除",
    edge_detection: "边缘检测",
    clothing_mask: "蒙版创建",
  };

  const taskName = taskNames[task] || task;

  if (task === "background_removal") {
    const difficulty = aiAnalysis.difficulty_score || 5;
    const quality = aiAnalysis.segmentation_quality || "good";
    const clothingType = aiAnalysis.clothing_type || "衣物";

    let message = `🤖 AI分析完成（GPT-4o-mini）！检测到${clothingType}，抠图难度：${difficulty}/10，预期质量：${quality}`;

    if (difficulty > 7) {
      message += "。由于背景复杂，建议手动精修边缘";
    } else if (difficulty < 4) {
      message += "。背景简单，抠图效果应该很好";
    }

    if (aiAnalysis.suggestions && aiAnalysis.suggestions.length > 0) {
      message += `\n💡 AI建议：${aiAnalysis.suggestions[0]}`;
    }

    return message;
  } else if (task === "edge_detection") {
    const quality = aiAnalysis.edge_quality || 7;
    const complexity = aiAnalysis.complexity || "medium";

    return `🔍 边缘分析完成（GPT-4o-mini）！边缘质量：${quality}/10，复杂度：${complexity}。${quality > 7 ? "轮廓清晰，检测效果良好" : "建议提高图片清晰度以获得更好效果"}`;
  } else if (task === "clothing_mask") {
    const confidence = Math.round((aiAnalysis.mask_confidence || 0.85) * 100);
    const coverage = Math.round((aiAnalysis.coverage_ratio || 0.8) * 100);

    return `🎭 蒙版创建完成（GPT-4o-mini）！AI置信度：${confidence}%，衣物覆盖率：${coverage}%。${confidence > 85 ? "分割质量优秀" : "建议检查边缘区域"}`;
  }

  return `✨ ${taskName}处理完成，使用 GPT-4o-mini 增强分析`;
}

/**
 * Generate expert analysis message with processing method support
 */
export function generateExpertMessage(
  expertAnalysis,
  task,
  processingMethod = "expert_guided_local",
) {
  const {
    clothing_type,
    difficulty_score,
    segmentation_quality,
    edge_complexity,
    recommended_algorithm,
    quality_improvements,
    background_type,
    contrast_level,
  } = expertAnalysis;

  let message = `🎯 专家分析完成！`;
  message += `\n📊 检测到：${clothing_type}`;
  message += `\n🎚️ 抠图难度：${difficulty_score}/10.0 (${getDifficultyLabel(difficulty_score)})`;
  message += `\n🔍 边缘复杂度：${getComplexityLabel(edge_complexity)}`;
  message += `\n🖼️ 背景类型：${getBackgroundLabel(background_type)}`;
  message += `\n📈 对比度：${contrast_level}/10`;
  message += `\n🎨 预期质量：${getQualityLabel(segmentation_quality)}`;

  // 根据处理方法添加特定信息
  switch (processingMethod) {
    case "expert_guided_fallback":
      message += `\n🔄 处理方式：专家指导本地处理`;
      message += `\n🎨 智能增强处理，优化边缘质量`;
      break;

    case "expert_guided_local":
      message += `\n🤖 推荐算法：${recommended_algorithm}`;

      if (difficulty_score >= 8.0) {
        message += `\n🎭 处理方式：超高难度专家处理`;
        message += `\n🔥 极强AI滤镜增强 + 多重背景分离`;
        message += `\n⚠️ 极高难度图像，已启用最强处理模式`;
      } else if (difficulty_score >= 6.0) {
        message += `\n🔧 处理方式：高难度专家处理`;
        message += `\n💎 强化边缘检测 + 智能背景分离`;
        message += `\n🔧 高难度图像，使用增强处理算法`;
      } else if (difficulty_score >= 4.0) {
        message += `\n⚙️ 处理方式：标准专家处理`;
        message += `\n✅ 平衡质量与速度的智能处理`;
        message += `\n⚙️ 中等难度，使用标准处理模式`;
      } else {
        message += `\n✨ 处理方式：基础专家处理`;
        message += `\n⚡ 快速高效，清晰背景移除`;
        message += `\n✅ 难度较低，预期效果优秀`;
      }
      break;

    default:
      message += `\n🤖 推荐算法：${recommended_algorithm}`;
      if (difficulty_score >= 8.0) {
        message += `\n⚠️ 极高难度图像，已启用超强处理模式`;
      } else if (difficulty_score >= 6.0) {
        message += `\n🔧 高难度图像，使用增强处理算法`;
      } else if (difficulty_score >= 4.0) {
        message += `\n⚙️ 中等难度，使用标准处理模式`;
      } else {
        message += `\n✅ 难度较低，预期效果优秀`;
      }
  }

  if (quality_improvements && quality_improvements.length > 0) {
    message += `\n💡 AI建议：${quality_improvements[0]}`;
  }

  return message;
}

function getDifficultyLabel(score) {
  if (score >= 9) return "极高";
  if (score >= 7) return "高";
  if (score >= 5) return "中等";
  if (score >= 3) return "低";
  return "极低";
}

function getComplexityLabel(complexity) {
  const labels = {
    simple: "简单",
    moderate: "中等",
    complex: "复杂",
    very_complex: "极复杂",
  };
  return labels[complexity] || complexity;
}

function getQualityLabel(quality) {
  const labels = {
    excellent: "优秀",
    very_good: "很好",
    good: "良好",
    fair: "一般",
    poor: "较差",
  };
  return labels[quality] || quality;
}

function getBackgroundLabel(bgType) {
  const labels = {
    solid: "纯色",
    gradient: "渐变",
    complex: "复杂",
    textured: "纹理",
  };
  return labels[bgType] || bgType;
}
