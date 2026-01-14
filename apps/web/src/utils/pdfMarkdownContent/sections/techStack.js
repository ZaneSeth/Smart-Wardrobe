export function generateTechStackSection() {
  return `
## 📊 技术栈选择对比表

\`\`\`
完整技术栈对比：
┌─────────────┬──────────────┬──────────────┬──────────────┐
│ 类别        │ 推荐方案     │ 备选方案     │ 中国方案     │
├─────────────┼──────────────┼──────────────┼──────────────┤
│ 前端框架    │ Next.js      │ Remix        │ 同左         │
│ 移动端      │ Expo         │ React Native │ 同左         │
│ 数据库      │ Supabase     │ PlanetScale  │ 阿里云RDS    │
│ 托管部署    │ Vercel       │ Netlify      │ 阿里云/腾讯云│
│ 文件存储    │ Uploadcare   │ Cloudinary   │ 阿里云OSS    │
│ 身份认证    │ Supabase     │ Auth0        │ 自建+微信    │
│ 支付处理    │ Stripe       │ PayPal       │ 微信+支付宝  │
│ 邮件服务    │ Resend       │ SendGrid     │ 阿里云邮件   │
│ 搜索服务    │ Algolia      │ Elasticsearch│ 阿里云搜索   │
│ 监控分析    │ Mixpanel     │ Amplitude    │ 友盟+百度    │
│ CDN加速     │ Cloudflare   │ AWS CF       │ 阿里云CDN    │
├─────────────┼──────────────┼──────────────┼──────────────┤
│ 总体成本    │ $86-110/月   │ $120-150/月  │ ¥600-800/月  │
│ 开发时间    │ 10-12周      │ 12-14周      │ +4周适配     │
│ 维护复杂度  │ 低           │ 中           │ 中高         │
└─────────────┴──────────────┴──────────────┴──────────────┘
\`\`\`

### 🏆 最终推荐配置

\`\`\`javascript
// 生产环境推荐配置
const productionStack = {
  // 核心基础设施
  hosting: "Vercel Pro ($20/月)",
  database: "Supabase Pro ($25/月)",
  storage: "Uploadcare ($25/月)",
  
  // 必需服务
  domain: "Google Domains ($12/年)",
  email: "Resend ($20/月)",
  payment: "Stripe (按交易收费)",
  
  // AI和增强功能
  ai_processing: "Replicate (按使用付费)",
  search: "Algolia ($50/月)",
  analytics: "Mixpanel ($25/月)",
  
  // 总成本
  monthly_cost: "$165-200/月",
  annual_cost: "$1980-2400/年",
  
  // 支撑能力
  supported_users: "50,000+ MAU",
  global_performance: "优秀 (欧美)",
  china_ready: "需要4周适配"
};
\`\`\`

---
`;
}
