export function DiagnosisInfo({ compressionSettings }) {
  return (
    <div className="mt-6 bg-gray-100 rounded-lg p-6">
      <h2 className="text-xl font-bold mb-4 text-gray-800">📚 诊断说明</h2>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded-lg">
          <h3 className="font-semibold text-gray-800 mb-2">🔍 诊断流程</h3>
          <div className="text-sm space-y-1 text-gray-700">
            <p>
              <strong>步骤1:</strong> 模拟移动端压缩逻辑
            </p>
            <p>
              <strong>步骤2:</strong> 上传压缩后的图片到服务器
            </p>
            <p>
              <strong>步骤3:</strong> 调用 Replicate API 进行抠图处理
            </p>
            <p>
              <strong>步骤4:</strong> 分析每步的尺寸变化
            </p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg">
          <h3 className="font-semibold text-gray-800 mb-2">
            📏 尺寸变化规则（当前）
          </h3>
          <div className="text-sm space-y-1 text-gray-700">
            <p>
              <strong>大图(&gt;2000px):</strong> 压缩到{" "}
              {compressionSettings.targetWidth800}px
            </p>
            <p>
              <strong>中图(&gt;1500px):</strong> 压缩到{" "}
              {compressionSettings.targetWidth900}px
            </p>
            <p>
              <strong>其他图片:</strong> 压缩到{" "}
              {compressionSettings.targetWidth1024}px
            </p>
            <p>
              <strong>质量设置:</strong> {compressionSettings.quality}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 p-4 bg-blue-50 rounded-lg">
        <h4 className="font-semibold text-blue-800 mb-2">💡 诊断技巧</h4>
        <ul className="text-blue-700 text-sm space-y-1">
          <li>• 上传一张大于2000px的高分辨率图片来测试</li>
          <li>• 观察压缩步骤是否是造成尺寸变小的主要原因</li>
          <li>• 尝试修改压缩参数看效果变化</li>
          <li>• 对比不同尺寸图片的处理结果</li>
        </ul>
      </div>
    </div>
  );
}
