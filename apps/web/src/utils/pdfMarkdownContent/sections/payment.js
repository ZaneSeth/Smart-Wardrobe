export function generatePaymentSection() {
  return `
## 5. 💳 支付和业务模式

### 💰 支付方式集成

#### 欧洲市场
- [ ] **SEPA银行转账**
- [ ] **本地支付方式**
  - iDEAL（荷兰）
  - Bancontact（比利时）
  - Sofort（德国）
  - Giropay（德国）

#### 美国市场
- [ ] **主流信用卡**
  - Visa、Mastercard、American Express
  - Discover卡支持

- [ ] **数字钱包**
  - Apple Pay
  - Google Pay
  - PayPal

#### 支付安全合规
- [ ] PCI DSS合规认证
- [ ] 3D Secure验证实施
- [ ] 欺诈检测系统

### 📊 业务模式调整

#### 订阅模式
- [ ] **本地化定价策略**
  - 市场购买力分析
  - 竞争对手定价研究
  - A/B测试价格敏感度

- [ ] **退款和取消政策**
  - 欧盟14天无理由退款
  - 美国州法律合规
  - 自动续费透明度

---
`;
}
