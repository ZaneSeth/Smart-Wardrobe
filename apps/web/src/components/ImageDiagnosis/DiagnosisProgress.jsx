export function DiagnosisProgress({ currentStep }) {
  const steps = [
    "📱 移动端压缩",
    "📤 服务器上传",
    "🚀 Replicate 处理",
    "📋 结果分析",
  ];

  return (
    <div className="bg-blue-50 p-4 rounded-lg">
      <h4 className="font-semibold text-blue-800 mb-2">📊 诊断进度</h4>
      <div className="space-y-2">
        {steps.map((step, index) => (
          <div
            key={index}
            className={`flex items-center space-x-2 ${
              currentStep > index + 1
                ? "text-green-600"
                : currentStep === index + 1
                  ? "text-blue-600"
                  : "text-gray-400"
            }`}
          >
            <span className="text-sm">
              {currentStep > index + 1
                ? "✅"
                : currentStep === index + 1
                  ? "⏳"
                  : "⏸️"}
            </span>
            <span className="text-sm">{step}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
