/**
 * 几何计算工具函数
 */

/**
 * 计算最佳旋转角度
 * @param {Object} rectangle - 矩形对象，包含topLeft, topRight等顶点
 * @returns {number} 旋转角度（度）
 */
export function calculateOptimalRotation(rectangle) {
  if (!rectangle || !rectangle.topLeft || !rectangle.topRight) {
    return 0;
  }

  // 计算上边的倾斜角度
  const dx = rectangle.topRight.x - rectangle.topLeft.x;
  const dy = rectangle.topRight.y - rectangle.topLeft.y;
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);

  // 将角度规范化到[-90, 90]范围内
  let normalizedAngle = angle;
  if (normalizedAngle > 90) normalizedAngle -= 180;
  if (normalizedAngle < -90) normalizedAngle += 180;

  return -normalizedAngle; // 返回相反角度用于校正
}

/**
 * 检测是否需要翻转
 * @param {Object} rectangle - 矩形对象
 * @returns {boolean} 是否需要翻转
 */
export function detectFlipNeeded(rectangle) {
  if (!rectangle) return false;

  // 简单的启发式规则：如果左右边界不对称，可能需要翻转
  const leftWidth = rectangle.bottomLeft.x - rectangle.topLeft.x;
  const rightWidth = rectangle.topRight.x - rectangle.bottomRight.x;
  const asymmetryRatio =
    Math.abs(leftWidth - rightWidth) / Math.max(leftWidth, rightWidth);

  return asymmetryRatio > 0.3; // 如果不对称程度超过30%，建议翻转
}

/**
 * 计算最优图片尺寸
 * @param {number} width - 原始宽度
 * @param {number} height - 原始高度
 * @param {number} maxSize - 最大尺寸
 * @returns {Object} 优化后的尺寸 {width, height}
 */
export function calculateOptimalSize(width, height, maxSize = 1024) {
  const ratio = Math.min(maxSize / width, maxSize / height);

  if (ratio >= 1) {
    return { width, height };
  }

  return {
    width: Math.round(width * ratio),
    height: Math.round(height * ratio),
  };
}
