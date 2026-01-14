const CONTENT_ITEMS = [
  {
    title: "法律合规与隐私保护",
    desc: "GDPR、CCPA等法规合规要求",
    icon: "⚖️",
  },
  {
    title: "本地化与文化适应",
    desc: "多语言支持、文化敏感性调整",
    icon: "🌍",
  },
  {
    title: "技术基础设施",
    desc: "服务器部署、CDN配置、性能优化",
    icon: "🏗️",
  },
  {
    title: "App Store合规",
    desc: "iOS/Android应用商店审核准备",
    icon: "📱",
  },
  {
    title: "支付和业务模式",
    desc: "多货币支持、本地化定价策略",
    icon: "💳",
  },
  {
    title: "营销与用户获取",
    desc: "SEO优化、社交媒体营销策略",
    icon: "📢",
  },
  {
    title: "客户支持体系",
    desc: "多语言支持、时区管理",
    icon: "🎧",
  },
  {
    title: "内容安全与审核",
    desc: "用户生成内容管理、社区准则",
    icon: "🛡️",
  },
  {
    title: "性能监控与优化",
    desc: "Core Web Vitals、业务指标监控",
    icon: "⚡",
  },
  {
    title: "上线策略与时间规划",
    desc: "分阶段上线计划、风险缓解",
    icon: "🚀",
  },
];

export function ContentSections() {
  return (
    <div style={{ marginBottom: "40px" }}>
      <h2
        style={{
          fontSize: "28px",
          fontWeight: "bold",
          color: "#1f2937",
          marginBottom: "20px",
          textAlign: "center",
        }}
      >
        📋 指导手册包含内容
      </h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "20px",
        }}
      >
        {CONTENT_ITEMS.map((item, index) => (
          <div
            key={index}
            style={{
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: "12px",
              padding: "20px",
              transition: "transform 0.2s, box-shadow 0.2s",
            }}
          >
            <div style={{ fontSize: "24px", marginBottom: "8px" }}>
              {item.icon}
            </div>
            <h3
              style={{
                fontSize: "16px",
                fontWeight: "600",
                color: "#1f2937",
                marginBottom: "8px",
              }}
            >
              {item.title}
            </h3>
            <p
              style={{
                fontSize: "14px",
                color: "#6b7280",
                lineHeight: "1.5",
              }}
            >
              {item.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
