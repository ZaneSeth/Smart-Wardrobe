export function CompressionSettings({ settings, onSettingsChange }) {
  return (
    <div className="bg-purple-50 p-4 rounded-lg">
      <h3 className="font-semibold text-purple-800 mb-3">⚙️ 压缩参数设置</h3>

      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            大图片目标宽度 (&gt;2000px)
          </label>
          <input
            type="number"
            value={settings.targetWidth800}
            onChange={(e) =>
              onSettingsChange({
                ...settings,
                targetWidth800: parseInt(e.target.value) || 800,
              })
            }
            className="w-full px-3 py-1 border border-gray-300 rounded text-sm"
            placeholder="当前: 800"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            中等图片目标宽度 (&gt;1500px)
          </label>
          <input
            type="number"
            value={settings.targetWidth900}
            onChange={(e) =>
              onSettingsChange({
                ...settings,
                targetWidth900: parseInt(e.target.value) || 900,
              })
            }
            className="w-full px-3 py-1 border border-gray-300 rounded text-sm"
            placeholder="当前: 900"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            默认目标宽度
          </label>
          <input
            type="number"
            value={settings.targetWidth1024}
            onChange={(e) =>
              onSettingsChange({
                ...settings,
                targetWidth1024: parseInt(e.target.value) || 1024,
              })
            }
            className="w-full px-3 py-1 border border-gray-300 rounded text-sm"
            placeholder="当前: 1024"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            压缩质量 (0.1-1.0)
          </label>
          <input
            type="number"
            step="0.1"
            min="0.1"
            max="1.0"
            value={settings.quality}
            onChange={(e) =>
              onSettingsChange({
                ...settings,
                quality: parseFloat(e.target.value) || 0.8,
              })
            }
            className="w-full px-3 py-1 border border-gray-300 rounded text-sm"
            placeholder="当前: 0.8"
          />
        </div>
      </div>

      <div className="mt-3 p-2 bg-white rounded text-xs text-gray-600">
        <strong>当前设置效果预测:</strong>
        <br />• 大图(&gt;2000px) → {settings.targetWidth800}px
        <br />• 中图(&gt;1500px) → {settings.targetWidth900}px
        <br />• 小图 → {settings.targetWidth1024}px
      </div>
    </div>
  );
}
