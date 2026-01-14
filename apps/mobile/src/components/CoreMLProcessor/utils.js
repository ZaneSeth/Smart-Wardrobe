export const generateSuggestions = (results) => {
  const suggestions = [];

  if (results.classification && results.classification.confidence > 0.8) {
    suggestions.push({
      type: "classification",
      message: `AI识别为：${results.classification.category}`,
      confidence: results.classification.confidence,
    });
  }

  if (results.colors && results.colors.dominant_color) {
    suggestions.push({
      type: "color",
      message: `主要颜色：${results.colors.dominant_color.name}`,
      color: results.colors.dominant_color.hex,
    });
  }

  if (results.adjustments && results.adjustments.length > 0) {
    suggestions.push({
      type: "adjustment",
      message: `建议调整：${results.adjustments.map((adj) => adj.type).join("、")}`,
      adjustments: results.adjustments,
    });
  }

  return suggestions;
};
