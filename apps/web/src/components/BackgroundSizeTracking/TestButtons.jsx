export function TestButtons({
  selectedFile,
  loading,
  onRunFullTest,
  onTestBackgroundRemoval,
  onTestCanvasBackground, // 🔧 重命名：专注于Canvas测试
  canvasRemoved = true,
}) {
  return (
    <div className="space-y-3">
      <button
        onClick={onRunFullTest}
        disabled={!selectedFile || loading}
        className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-3 px-4 rounded-lg transition-all"
      >
        {loading ? "🔄 测试进行中..." : "🚀 运行完整测试（Canvas专用）"}
      </button>

      <div className="grid grid-cols-1 gap-2">
        <button
          onClick={onTestBackgroundRemoval}
          disabled={!selectedFile || loading}
          className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-medium py-2 px-3 rounded text-sm"
        >
          🚀 步骤1：Replicate 抠图
        </button>

        <button
          onClick={onTestCanvasBackground}
          disabled={!selectedFile || loading}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2 px-3 rounded text-sm"
        >
          🎨 步骤2：Canvas 背景添加（专用）
        </button>

        {canvasRemoved && (
          <div className="text-xs text-gray-500 mt-2 p-2 bg-blue-50 border border-blue-200 rounded">
            ✅ Canvas专用架构，已移除SVG降级处理
            <br />🔧 确保输出格式为PNG，兼容React Native
          </div>
        )}
      </div>
    </div>
  );
}
