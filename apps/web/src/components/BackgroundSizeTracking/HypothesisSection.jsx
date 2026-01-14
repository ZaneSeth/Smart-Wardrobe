export function HypothesisSection() {
  return (
    <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
      <h3 className="text-lg font-semibold text-green-800 mb-2">
        🧪 SVG处理验证重点
      </h3>
      <ul className="text-sm text-green-700 space-y-1">
        <li>
          🚀 <strong>Replicate抠图</strong>：使用u2netcloth模型进行专业抠图
        </li>
        <li>
          ✅ <strong>SVG处理</strong>：无Canvas依赖的SVG背景添加方案
        </li>
        <li>
          🔍 <strong>尺寸验证</strong>：确保每步处理都保持原始图片尺寸
        </li>
        <li>
          📋 <strong>数据类型</strong>：验证输出格式标记与实际数据一致
        </li>
        <li>
          🎯 <strong>稳定性</strong>：SVG方案在移动端和Web端的表现
        </li>
        <li className="font-medium text-green-800">
          🚫 <strong>已移除</strong>：Canvas相关测试和依赖
        </li>
      </ul>
    </div>
  );
}
