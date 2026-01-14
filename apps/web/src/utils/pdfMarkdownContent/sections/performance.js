export function generatePerformanceSection() {
  return `
## 9. ⚡ 性能监控与优化

### 📊 性能指标监控

#### 核心Web Vitals
- [ ] **Largest Contentful Paint (LCP)**
  - 目标：< 2.5秒

- [ ] **First Input Delay (FID)**
  - 目标：< 100毫秒

- [ ] **Cumulative Layout Shift (CLS)**
  - 目标：< 0.1

#### 业务指标监控
- [ ] 用户留存率跟踪
- [ ] 转化漏斗分析
- [ ] 地域性能差异监控

### 🔧 技术栈优化

#### 前端优化
- [ ] 代码分割(Code Splitting)
- [ ] 树摇(Tree Shaking)
- [ ] 服务端渲染(SSR)优化

#### 后端优化
- [ ] 数据库查询优化
- [ ] API响应时间监控
- [ ] 缓存策略优化

---
`;
}
