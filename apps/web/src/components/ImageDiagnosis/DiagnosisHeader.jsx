export function DiagnosisHeader() {
  return (
    <>
      <h1 className="text-3xl font-bold mb-6 text-gray-800">
        🔍 图片尺寸诊断测试中心
      </h1>

      <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 p-6 rounded-lg mb-6">
        <h2 className="text-lg font-semibold text-red-800 mb-3">🎯 诊断目标</h2>
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div>
            <h3 className="font-semibold text-red-700 mb-2">🔍 追踪内容</h3>
            <ul className="space-y-1 text-red-600">
              <li>• 原图上传尺寸</li>
              <li>• 移动端压缩后尺寸</li>
              <li>• Replicate 处理后尺寸</li>
              <li>• 每步的文件大小变化</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-orange-700 mb-2">📋 诊断流程</h3>
            <ul className="space-y-1 text-orange-600">
              <li>• 模拟移动端压缩逻辑</li>
              <li>• 追踪每个处理步骤</li>
              <li>• 对比尺寸变化</li>
              <li>• 确定缩小的根本原因</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
