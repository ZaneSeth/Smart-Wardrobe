const FEATURES = [
  {
    title: "✅ 执行清单",
    description: "详细的可执行检查项目",
  },
  {
    title: "🔧 技术实施",
    description: "具体的代码示例和配置",
  },
  {
    title: "📊 成功指标",
    description: "明确的KPI和监控建议",
  },
  {
    title: "⚠️ 风险管理",
    description: "潜在风险识别和缓解策略",
  },
];

export function KeyFeatures() {
  return (
    <div
      style={{
        background: "linear-gradient(135deg, #667eea, #764ba2)",
        borderRadius: "12px",
        padding: "30px",
        color: "white",
        marginBottom: "30px",
      }}
    >
      <h3
        style={{
          fontSize: "22px",
          fontWeight: "bold",
          marginBottom: "20px",
          textAlign: "center",
        }}
      >
        🔥 关键特性
      </h3>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: "20px",
        }}
      >
        {FEATURES.map((feature, index) => (
          <div key={index} style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: "18px",
                fontWeight: "600",
                marginBottom: "8px",
              }}
            >
              {feature.title}
            </div>
            <div style={{ fontSize: "14px", opacity: 0.9 }}>
              {feature.description}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
