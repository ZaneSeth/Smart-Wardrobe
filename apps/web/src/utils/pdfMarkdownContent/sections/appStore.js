export function generateAppStoreSection() {
  return `
## 4. 📱 App Store 合规

### 🍎 Apple App Store

#### 审核准备清单
- [ ] **内容合规**
  - 时尚内容适宜性审查
  - 用户生成内容管理
  - 知识产权保护机制

- [ ] **隐私标签**
  - 数据收集类型声明
  - 第三方跟踪披露
  - 用户隐私选择说明

- [ ] **应用元数据**
  - 多语言应用描述
  - 本地化关键词优化
  - 截图和预览视频

#### App Store Connect配置
- [ ] 欧美市场可用性设置
- [ ] 定价层级配置
- [ ] 应用分级评定

### 🤖 Google Play Store

#### Play Console准备
- [ ] **应用包配置**
  - APK/AAB多语言支持
  - 动态功能模块
  - 设备兼容性设置

- [ ] **内容分级**
  - IARC questionnaire完成
  - 目标年龄群体设定
  - 内容警告标识

---
`;
}
