export function generateComplianceSection() {
  return `
## 1. 📋 法律合规与隐私保护

### 🇪🇺 欧盟 GDPR 合规要求

#### 必要实施项目
- [ ] **用户同意机制**
  - 实施明确的cookie同意横幅
  - 用户数据收集前获得明确同意
  - 提供撤回同意的简便方式

- [ ] **数据处理透明度**
  - 更新隐私政策（多语言版本）
  - 明确数据收集目的和处理方式
  - 提供数据处理法律依据说明

- [ ] **用户权利实现**
  - 数据访问权（用户可下载个人数据）
  - 数据更正权（用户可修改个人信息）
  - 数据删除权（"被遗忘权"）
  - 数据可携带权（数据导出功能）

#### 技术实施建议
\`\`\`javascript
// GDPR同意管理示例
const GDPRConsent = {
  essential: true,    // 必要cookie
  analytics: false,   // 分析cookie
  marketing: false,   // 营销cookie
  personalization: false // 个性化cookie
};
\`\`\`

### 🇺🇸 美国隐私法规合规

#### CCPA (加州消费者隐私法案)
- [ ] 实施"请勿出售我的信息"机制
- [ ] 提供个人信息披露清单
- [ ] 建立消费者权利请求处理流程

#### 其他州级法律考虑
- [ ] 弗吉尼亚州CDPA合规
- [ ] 科罗拉多州CPA合规
- [ ] 康涅狄格州CTDPA合规

### 📄 法律文档更新清单
- [ ] 服务条款（Terms of Service）
- [ ] 隐私政策（Privacy Policy）
- [ ] Cookie政策（Cookie Policy）
- [ ] 数据处理协议（DPA）
- [ ] 用户权利说明

---
`;
}
