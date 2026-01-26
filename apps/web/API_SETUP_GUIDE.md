# API 快速配置指南

## 📋 概述

本指南将帮助您快速配置所有可选的外部 API，以启用完整功能。

---

## ✅ 已配置的必需 API

以下 API 已经配置完成，无需额外操作：

- ✅ **Supabase** - 数据库和存储
- ✅ **Auth.js** - 用户认证
- ✅ **PostgreSQL** - 数据库连接

---

## 🔧 需要配置的可选 API

### 1. Replicate API（推荐）⭐

**功能**：背景移除、虚拟试衣

**配置步骤**：

1. 访问 https://replicate.com
2. 点击 "Sign up" 注册账号（或登录）
3. 点击右上角头像 → "Account settings"
4. 在左侧菜单选择 "API tokens"
5. 点击 "Create token" 创建新的 token
6. 复制 token（格式类似：`r8_xxxxxxxxxxxxx`）
7. 在 `.env` 文件中找到 `REPLICATE_API_TOKEN=`，将 token 粘贴到等号后面

**示例**：
```env
REPLICATE_API_TOKEN=r8_xxxxxxxxxxxxx
```

**验证**：
```bash
curl http://localhost:4000/api/test-replicate-token
```

---

### 2. GPTsAPI（推荐）⭐

**功能**：AI 衣物分析（自动识别分类、颜色、季节、方向）

**配置步骤**：

1. 访问 https://gptsapi.net
2. 注册账号（或登录）
3. 在控制台获取 API Key
4. 复制 API Key
5. 在 `.env` 文件中找到 `GPTSAPI_API_KEY=`，将 API Key 粘贴到等号后面

**示例**：
```env
GPTSAPI_API_KEY=sk-xxxxxxxxxxxxx
```

**验证**：
```bash
curl http://localhost:4000/api/test-gptsapi
```

---

### 3. OpenWeatherMap API（可选）

**功能**：天气信息显示

**配置步骤**：

1. 访问 https://openweathermap.org/api
2. 点击 "Sign Up" 注册账号（免费版可用）
3. 登录后，在控制台找到 "API keys" 标签
4. 默认会有一个 API Key，或点击 "Create" 创建新的
5. 复制 API Key
6. 在 `.env` 文件中找到 `NEXT_PUBLIC_OPENWEATHER_API_KEY=`，将 API Key 粘贴到等号后面

**示例**：
```env
NEXT_PUBLIC_OPENWEATHER_API_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

**验证**：
访问 `/api/weather/current?lat=39.9042&lon=116.4074` 测试

---

### 4. OpenAI API（备用，可选）

**功能**：衣物分析（备用方案）

**配置步骤**：

1. 访问 https://platform.openai.com
2. 注册账号并充值（需要付费）
3. 登录后，点击右上角头像 → "API keys"
4. 点击 "Create new secret key" 创建密钥
5. 复制密钥（格式类似：`sk-xxxxxxxxxxxxx`）
6. 在 `.env` 文件中找到 `AUTHORIZATION__BEARER_OPENAI_API_KEY=`，将密钥粘贴到等号后面

**示例**：
```env
AUTHORIZATION__BEARER_OPENAI_API_KEY=sk-xxxxxxxxxxxxx
```

**验证**：
```bash
curl http://localhost:4000/api/test-gpt4o-mini
```

---

## 📝 配置完成后的操作

### 1. 重启开发服务器

配置环境变量后，需要重启开发服务器才能生效：

```bash
# 停止当前服务器（Ctrl+C）
# 然后重新启动
npm run dev
# 或
yarn dev
```

### 2. 验证配置

使用测试端点验证各个 API 是否配置成功：

```bash
# 测试 Replicate
curl http://localhost:4000/api/test-replicate-token

# 测试 GPTsAPI
curl http://localhost:4000/api/test-gptsapi

# 测试系统信息（查看所有 API 状态）
curl http://localhost:4000/api/test
```

### 3. 测试功能

- **背景移除**：上传衣物图片，测试自动背景移除功能
- **AI 分析**：上传衣物图片，测试 AI 自动识别功能
- **天气功能**：在穿搭记录页面测试天气信息显示

---

## ⚠️ 重要提示

1. **不要提交密钥到 Git**：
   - `.env` 文件应该已经在 `.gitignore` 中
   - 不要将包含真实密钥的 `.env` 文件提交到代码仓库

2. **密钥安全**：
   - 定期轮换 API 密钥
   - 不要在公共场合分享密钥
   - 如果密钥泄露，立即在对应平台重新生成

3. **费用控制**：
   - Replicate：按使用量付费，注意控制成本
   - GPTsAPI：按调用次数付费
   - OpenAI：按 token 使用量付费
   - OpenWeatherMap：免费版有调用限制

4. **功能依赖**：
   - 背景移除功能需要 Replicate API
   - AI 分析功能需要 GPTsAPI 或 OpenAI API
   - 天气功能需要 OpenWeatherMap API
   - 如果某个 API 未配置，对应功能将不可用

---

## 🔍 故障排除

### 问题：API 调用失败

**可能原因**：
1. API 密钥未正确配置
2. API 密钥已过期或被撤销
3. API 配额已用完
4. 网络连接问题

**解决方法**：
1. 检查 `.env` 文件中的密钥是否正确
2. 在对应平台验证密钥是否有效
3. 检查 API 使用量和配额
4. 查看服务器日志获取详细错误信息

### 问题：环境变量未生效

**解决方法**：
1. 确保已重启开发服务器
2. 检查 `.env` 文件格式是否正确（无多余空格）
3. 确认环境变量名称拼写正确
4. 对于 Next.js，某些变量需要 `NEXT_PUBLIC_` 前缀

---

## 📊 功能依赖关系

| 功能 | 需要的 API | 优先级 |
|------|-----------|--------|
| 用户认证 | Supabase + Auth.js | ✅ 必需 |
| 衣物管理 | Supabase | ✅ 必需 |
| 背景移除 | Replicate | ⭐ 推荐 |
| AI 衣物分析 | GPTsAPI 或 OpenAI | ⭐ 推荐 |
| 虚拟试衣 | Replicate | ⭐ 推荐 |
| 天气信息 | OpenWeatherMap | 可选 |

---

## ✅ 配置检查清单

- [ ] Replicate API Token 已配置（如需要背景移除）
- [ ] GPTsAPI API Key 已配置（如需要 AI 分析）
- [ ] OpenWeatherMap API Key 已配置（如需要天气功能）
- [ ] OpenAI API Key 已配置（备用，可选）
- [ ] 已重启开发服务器
- [ ] 已测试所有配置的 API

---

## 📞 需要帮助？

如果遇到配置问题：

1. 查看 `API_CONFIG_CHECK.md` 获取详细配置说明
2. 查看 `API_REQUIREMENTS.md` 了解所有 API 需求
3. 使用测试端点验证配置是否正确
4. 检查服务器日志获取错误信息
