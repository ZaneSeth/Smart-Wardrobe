export function TestInfo({ canvasRemoved = false }) {
  return (
    <div className="mt-8 border-t pt-6">
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-semibold mb-3">🎯 测试目标</h3>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• 使用Replicate u2netcloth模型进行专业抠图</li>
            {!canvasRemoved && <li>• 验证Canvas处理是否保持原始尺寸</li>}
            <li>• 确认SVG处理是否保持原始尺寸</li>
            <li>• 检查API背景添加的尺寸表现</li>
            <li>• 验证数据类型标记是否正确</li>
            <li>• 对比不同方案的尺寸表现</li>
            {canvasRemoved && (
              <li className="text-green-600 font-medium">
                • ✅ 已专注于SVG处理，移除Canvas相关功能
              </li>
            )}
          </ul>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3">📋 检查要点</h3>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• 原始尺寸 → Replicate抠图尺寸是否一致</li>
            {!canvasRemoved && <li>• Canvas结果尺寸是否正确</li>}
            <li>• SVG结果尺寸是否正确保持</li>
            <li>• API背景添加尺寸是否保持</li>
            <li>• 数据类型标记是否匹配实际内容</li>
            <li>• 处理流程是否稳定可靠</li>
            {canvasRemoved && (
              <li className="text-green-600 font-medium">
                • ✅ SVG处理无Canvas依赖，更稳定
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
