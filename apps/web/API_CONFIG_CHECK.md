# API 配置检查清单

## ✅ 已配置的 API

### 1. Supabase（必需）✅
- **状态**：已配置
- **环境变量**：
  - `VITE_SUPABASE_URL` ✅
  - `NEXT_PUBLIC_SUPABASE_URL` ✅
  - `VITE_SUPABASE_ANON_KEY` ✅
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY` ✅
  - `VITE_SUPABASE_SERVICE_ROLE_KEY` ✅
  - `SUPABASE_SERVICE_ROLE_KEY` ✅
- **用途**：数据库、存储、认证

### 2. Auth.js（必需）✅
- **状态**：已配置
- **环境变量**：
  - `AUTH_SECRET` ✅
  - `VITE_AUTH_SECRET` ✅
  - `AUTH_URL` ✅
  - `VITE_AUTH_URL` ✅
- **用途**：用户认证和 session 管理

### 3. PostgreSQL 数据库（必需）✅
- **状态**：已配置
- **环境变量**：
  - `DATABASE_URL` ✅
  - `VITE_DATABASE_URL` ✅
- **用途**：通过 Supabase 连接数据库

---

## ⚠️ 可选 API（根据功能需求配置）

### 4. Replicate API（推荐）
- **状态**：需要配置
- **环境变量**：`REPLICATE_API_TOKEN`
- **用途**：
  - 背景移除（衣物图片处理）
  - 虚拟试衣功能
- **获取方式**：
  1. 访问 https://replicate.com
  2. 注册账号
  3. 在 Settings > API tokens 创建 token
  4. 添加到 `.env` 文件
- **使用位置**：
  - `/api/clothing/segment` - 背景移除
  - `/api/clothing/background-removal` - 背景移除
  - `/api/try-on` - 虚拟试衣

### 5. GPTsAPI（推荐）
- **状态**：需要配置
- **环境变量**：`GPTSAPI_API_KEY`
- **用途**：AI 衣物分析（分类、颜色、季节、方向检测）
- **获取方式**：
  1. 访问 https://gptsapi.net
  2. 注册账号
  3. 获取 API Key
  4. 添加到 `.env` 文件
- **使用位置**：
  - `/api/clothing/analyze` - 主要分析端点
  - `/api/clothing/ai-enhanced-analysis` - 增强分析

### 6. OpenWeatherMap（可选）
- **状态**：需要配置（如需要天气功能）
- **环境变量**：`NEXT_PUBLIC_OPENWEATHER_API_KEY`
- **用途**：天气信息（当前天气、预报）
- **获取方式**：
  1. 访问 https://openweathermap.org/api
  2. 注册账号（免费版可用）
  3. 获取 API Key
  4. 添加到 `.env` 文件
- **使用位置**：
  - `/api/weather/current` - 当前天气
  - `/api/weather/forecast` - 天气预报

### 7. OpenAI API（备用）
- **状态**：可选（备用分析方案）
- **环境变量**：`AUTHORIZATION__BEARER_OPENAI_API_KEY`
- **用途**：衣物分析（备用方案，如果 GPTsAPI 不可用）
- **获取方式**：
  1. 访问 https://platform.openai.com
  2. 注册账号并充值
  3. 在 API keys 创建密钥
  4. 添加到 `.env` 文件
- **使用位置**：
  - `/api/test-gpt4o-mini` - 测试端点

---

## 📝 配置步骤

### 步骤 1: 检查必需配置

所有必需配置已就绪 ✅

### 步骤 2: 配置可选 API（按需）

1. **Replicate API**（推荐）
   ```env
   REPLICATE_API_TOKEN=your_replicate_token_here
   ```

2. **GPTsAPI**（推荐）
   ```env
   GPTSAPI_API_KEY=your_gptsapi_key_here
   ```

3. **OpenWeatherMap**（可选）
   ```env
   NEXT_PUBLIC_OPENWEATHER_API_KEY=your_openweather_key_here
   ```

4. **OpenAI API**（备用）
   ```env
   AUTHORIZATION__BEARER_OPENAI_API_KEY=your_openai_key_here
   ```

### 步骤 3: 验证配置

使用测试端点验证 API 配置：

```bash
# 测试 Supabase 连接
curl http://localhost:4000/api/test-supabase-connection

# 测试 Replicate Token（如果已配置）
curl http://localhost:4000/api/test-replicate-token

# 测试 GPTsAPI（如果已配置）
curl http://localhost:4000/api/test-gptsapi

# 测试系统信息
curl http://localhost:4000/api/test
```

---

## 🔍 功能依赖关系

### 核心功能（无需外部 API）
- ✅ 用户认证和注册
- ✅ 衣物管理（CRUD）
- ✅ 搭配管理
- ✅ 收藏管理
- ✅ 穿搭记录

### 需要 Replicate API
- ⚠️ 自动背景移除
- ⚠️ 虚拟试衣功能

### 需要 GPTsAPI 或 OpenAI
- ⚠️ AI 衣物分析（自动识别分类、颜色、季节等）
- ⚠️ 方向检测和自动旋转

### 需要 OpenWeatherMap
- ⚠️ 天气信息显示
- ⚠️ 基于天气的穿搭建议

---

## ⚠️ 重要提示

1. **必需配置**：Supabase、Auth.js、PostgreSQL 已全部配置 ✅
2. **推荐配置**：Replicate 和 GPTsAPI 建议配置，以启用完整功能
3. **可选配置**：OpenWeatherMap 和 OpenAI 按需配置
4. **环境变量**：所有 API 密钥应添加到 `.env` 文件，不要提交到 Git

---

## 📊 配置优先级

### 高优先级（推荐立即配置）
1. **Replicate API** - 背景移除是核心功能
2. **GPTsAPI** - AI 分析提升用户体验

### 中优先级（按需配置）
3. **OpenWeatherMap** - 天气功能增强体验

### 低优先级（备用）
4. **OpenAI API** - 仅作为 GPTsAPI 的备用方案

---

## ✅ 配置完成检查

- [x] Supabase 配置完成
- [x] Auth.js 配置完成
- [x] PostgreSQL 配置完成
- [ ] Replicate API Token（如需要背景移除）
- [ ] GPTsAPI API Key（如需要 AI 分析）
- [ ] OpenWeatherMap API Key（如需要天气功能）
- [ ] OpenAI API Key（备用，可选）
