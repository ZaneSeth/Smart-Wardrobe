/**
 * Estimate processing time based on expert analysis
 */
export function estimateExpertProcessingTime(
  difficultyScore,
  imageSize = 1000,
) {
  const baseTimes = {
    low: 800,
    medium: 1200,
    high: 1800,
    extreme: 2500,
  };

  let baseTime;
  if (difficultyScore < 3) baseTime = baseTimes.low;
  else if (difficultyScore < 6) baseTime = baseTimes.medium;
  else if (difficultyScore < 8) baseTime = baseTimes.high;
  else baseTime = baseTimes.extreme;

  const sizeMultiplier = Math.max(0.5, Math.min(2.0, imageSize / 1000));
  return Math.round(baseTime * sizeMultiplier + Math.random() * 300);
}
