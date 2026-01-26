# API 需求清单

## 📋 概述

本文档列出了应用程序所需的所有 API，包括内部 API 路由、Supabase RPC 函数和外部第三方 API。

---

## 🔐 环境变量配置

### 必需的环境变量

```env
# Supabase 配置
VITE_SUPABASE_URL=https://hcvcgoxwxjvsbxsnaflx.supabase.co
NEXT_PUBLIC_SUPABASE_URL=https://hcvcgoxwxjvsbxsnaflx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci...
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
VITE_SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...

# Auth.js 配置
AUTH_SECRET=637ec34d8769d08c1249d929d97ac9549fe83b284264a0a7abd2a00b3df99c4b
AUTH_URL=http://localhost:4000/api/auth
VITE_AUTH_SECRET=637ec34d8769d08c1249d929d97ac9549fe83b284264a0a7abd2a00b3df99c4b
VITE_AUTH_URL=http://localhost:4000/api/auth

# PostgreSQL 数据库
DATABASE_URL=postgresql://postgres.hcvcgoxwxjvsbxsnaflx:Marsnative2026Go@aws-1-ap-northeast-1.pooler.supabase.com:5432/postgres
VITE_DATABASE_URL=postgresql://postgres.hcvcgoxwxjvsbxsnaflx:Marsnative2026Go@aws-1-ap-northeast-1.pooler.supabase.com:5432/postgres

# 外部 API 密钥（可选，根据功能需求）
REPLICATE_API_TOKEN=          # Replicate 背景移除和虚拟试衣
GPTSAPI_API_KEY=              # GPTsAPI (GPT-4o-mini) 衣物分析
AUTHORIZATION__BEARER_OPENAI_API_KEY=  # OpenAI GPT-4o-mini（备用）
NEXT_PUBLIC_OPENWEATHER_API_KEY=      # OpenWeatherMap 天气服务
```

---

## 🗄️ Supabase RPC 函数

### 已部署的 RPC 函数

| 函数名 | 用途 | 参数 | 返回 |
|--------|------|------|------|
| `get_wear_records_with_details` | 获取穿搭记录列表（带详情） | `p_user_id` (UUID), `p_year` (INT), `p_month` (INT), `p_limit` (INT), `p_offset` (INT) | 记录数组 |
| `get_wear_records_count` | 获取穿搭记录总数 | `p_user_id` (UUID), `p_year` (INT), `p_month` (INT) | 总数 |
| `get_wear_stats` | 获取穿搭统计信息 | `p_user_id` (UUID), `p_year` (INT), `p_month` (INT) | 统计对象 |
| `check_duplicate_wear_records` | 检查重复穿搭记录 | `p_user_id` (UUID), `p_outfit_id` (INT) | 重复记录数组 |
| `create_wear_record` | 创建穿搭记录 | 多个参数（见 rpc_functions.sql） | 创建的记录 |

### RPC 函数调用位置

- `/api/test-rpc` - 测试所有 RPC 函数
- `/api/wear-records` - 使用 `get_wear_records_with_details` 和 `get_wear_records_count`
- `/api/wear-records/stats` - 使用 `get_wear_stats`
- `/api/wear-records/check-duplicate` - 使用 `check_duplicate_wear_records`

---

## 🌐 外部第三方 API

### 1. Replicate API

**用途**：背景移除、虚拟试衣

**端点**：
- `https://api.replicate.com/v1/predictions` - 创建预测
- `https://api.replicate.com/v1/predictions/{id}` - 查询预测状态
- `https://api.replicate.com/v1/models` - 获取模型列表

**使用的模型**：
- `cjwbw/rembg` (版本: `fb8af171cfa1616ddcf1242c093f9c46bcada5ad4cf6f2fbe8b81b330ec5c003`)
- `u2net`, `u2netcloth`, `silueta`, `isnet-general-use` - 背景移除模型
- IDM-VTON - 虚拟试衣模型

**环境变量**：`REPLICATE_API_TOKEN`

**使用位置**：
- `/api/clothing/segment` - 背景移除
- `/api/clothing/background-removal` - 背景移除
- `/api/try-on` - 虚拟试衣
- `/api/removebg`, `/api/rembg` - 背景移除测试

---

### 2. GPTsAPI (GPT-4o-mini)

**用途**：衣物智能分析（分类、颜色、季节、方向检测）

**端点**：
- `https://api.gptsapi.net/v1/chat/completions`

**模型**：`gpt-4o-mini`

**环境变量**：`GPTSAPI_API_KEY`

**使用位置**：
- `/api/clothing/analyze` - 主要分析端点
- `/api/clothing/ai-enhanced-analysis` - 增强分析
- `/api/test-gptsapi` - 测试端点

---

### 3. OpenAI API（备用）

**用途**：衣物分析（备用方案）

**端点**：
- `https://api.openai.com/v1/chat/completions`

**模型**：`gpt-4o-mini`

**环境变量**：`AUTHORIZATION__BEARER_OPENAI_API_KEY`

**使用位置**：
- `/api/test-gpt4o-mini` - 测试端点

---

### 4. OpenWeatherMap API

**用途**：天气信息（当前天气、预报）

**端点**：
- `https://api.openweathermap.org/data/2.5/weather` - 当前天气
- `https://api.openweathermap.org/data/2.5/forecast` - 天气预报
- `https://api.openweathermap.org/geo/1.0/reverse` - 反向地理编码

**环境变量**：`NEXT_PUBLIC_OPENWEATHER_API_KEY`

**使用位置**：
- `/api/weather/current` - 当前天气
- `/api/weather/forecast` - 天气预报

---

## 📡 内部 API 路由

### 认证相关

| 路由 | 方法 | 用途 | 认证 |
|------|------|------|------|
| `/api/auth/session` | GET | 获取当前 session | 可选 |
| `/api/auth/token` | GET | 获取认证 token | 是 |
| `/api/auth/expo-web-success` | GET | Expo Web 认证成功回调 | 否 |

---

### 衣物管理

| 路由 | 方法 | 用途 | 认证 |
|------|------|------|------|
| `/api/clothing` | GET | 获取衣物列表（支持搜索、过滤、分页） | 是 |
| `/api/clothing` | POST | 创建衣物（支持自动背景移除） | 是 |
| `/api/clothing/[id]` | GET | 获取单个衣物详情 | 是 |
| `/api/clothing/[id]` | PUT/PATCH | 更新衣物信息 | 是 |
| `/api/clothing/[id]` | DELETE | 删除衣物 | 是 |
| `/api/clothing/analyze` | POST | AI 分析衣物（GPTsAPI） | 是 |
| `/api/clothing/ai-enhanced-analysis` | POST | 增强 AI 分析 | 是 |
| `/api/clothing/segment` | POST | 衣物分割和背景移除 | 是 |
| `/api/clothing/background-removal` | POST | 背景移除 | 是 |
| `/api/clothing/remove-bg` | POST | 背景移除（简化版） | 是 |
| `/api/clothing/next-item-number` | GET | 获取下一个衣物编号 | 是 |
| `/api/clothing/batch-update-category` | POST | 批量更新分类 | 是 |
| `/api/clothing/fix-duplicate-urls` | POST | 修复重复 URL | 是 |
| `/api/clothing/clean-whitespace` | POST | 清理空白字符 | 是 |

---

### 穿搭记录

| 路由 | 方法 | 用途 | 认证 |
|------|------|------|------|
| `/api/wear-records` | GET | 获取穿搭记录列表 | 是 |
| `/api/wear-records` | POST | 创建穿搭记录 | 是 |
| `/api/wear-records/stats` | GET | 获取穿搭统计 | 是 |
| `/api/wear-records/check-duplicate` | GET | 检查重复记录 | 是 |
| `/api/test-rpc` | GET | 测试 RPC 函数 | 是 |

---

### 搭配（Outfits）

| 路由 | 方法 | 用途 | 认证 |
|------|------|------|------|
| `/api/outfits` | GET | 获取所有搭配 | 是 |
| `/api/outfits` | POST | 创建搭配 | 是 |
| `/api/outfits/[id]` | GET | 获取单个搭配 | 是 |
| `/api/outfits/[id]` | PUT/PATCH | 更新搭配 | 是 |
| `/api/outfits/[id]` | DELETE | 删除搭配 | 是 |

---

### 收藏（Favorites）

| 路由 | 方法 | 用途 | 认证 |
|------|------|------|------|
| `/api/favorites` | GET | 获取收藏列表 | 是 |
| `/api/favorites` | POST | 添加收藏 | 是 |
| `/api/favorites/[id]` | GET | 获取单个收藏 | 是 |
| `/api/favorites/[id]` | PUT/PATCH | 更新收藏 | 是 |
| `/api/favorites/[id]` | DELETE | 删除收藏 | 是 |
| `/api/favorites/batch-delete` | POST | 批量删除收藏 | 是 |
| `/api/favorites/delete-category` | POST | 删除收藏分类 | 是 |
| `/api/favorites/rating` | POST | 更新收藏评分 | 是 |
| `/api/favorites/debug` | GET | 调试收藏数据 | 是 |

---

### 分类（Categories）

| 路由 | 方法 | 用途 | 认证 |
|------|------|------|------|
| `/api/categories` | GET | 获取所有分类 | 是 |

---

### 场合（Occasions）

| 路由 | 方法 | 用途 | 认证 |
|------|------|------|------|
| `/api/occasions` | GET | 获取所有场合 | 是 |

---

### 用户相关

| 路由 | 方法 | 用途 | 认证 |
|------|------|------|------|
| `/api/user/profile` | GET | 获取用户资料 | 是 |
| `/api/user/profile` | PUT/PATCH | 更新用户资料 | 是 |
| `/api/user/preferences` | GET | 获取用户偏好 | 是 |
| `/api/user/preferences` | POST | 更新用户偏好 | 是 |

---

### 虚拟试衣

| 路由 | 方法 | 用途 | 认证 |
|------|------|------|------|
| `/api/try-on` | POST | 创建虚拟试衣任务 | 是 |
| `/api/try-on` | GET | 查询试衣任务状态 | 是 |

---

---

### 天气服务

| 路由 | 方法 | 用途 | 认证 |
|------|------|------|------|
| `/api/weather/current` | GET | 获取当前天气 | 是 |
| `/api/weather/forecast` | GET | 获取天气预报 | 是 |

---

### 文件上传

| 路由 | 方法 | 用途 | 认证 |
|------|------|------|------|
| `/api/upload` | POST | 上传文件到 Supabase Storage | 是 |
| `/api/add-background` | POST | 添加背景 | 是 |

---

### 工具和测试

| 路由 | 方法 | 用途 | 认证 |
|------|------|------|------|
| `/api/test` | GET | 系统信息测试 | 否 |
| `/api/test-supabase-connection` | GET | 测试 Supabase 连接 | 否 |
| `/api/test-replicate-token` | GET | 测试 Replicate Token | 否 |
| `/api/test-gptsapi` | GET/POST | 测试 GPTsAPI | 否 |
| `/api/test-gpt4o-mini` | GET/POST | 测试 OpenAI | 否 |
| `/api/test-background-removal-simple` | POST | 测试背景移除（简化） | 否 |
| `/api/test-background-removal-http` | POST | 测试背景移除（HTTP） | 否 |
| `/api/test-image-processing` | POST | 测试图像处理 | 否 |
| `/api/test-parsing` | POST | 测试解析 | 否 |
| `/api/test-orphaned-favorites` | GET | 测试孤立收藏 | 否 |
| `/api/test-sharp-background` | POST | 测试 Sharp 背景处理 | 否 |
| `/api/replicate-test` | GET | 测试 Replicate | 否 |
| `/api/parallel-flow-validation` | POST | 验证并行流程 | 否 |
| `/api/performance-optimization` | GET | 性能优化测试 | 否 |
| `/api/fix-storage-policy` | POST | 修复存储策略 | 是 |
| `/api/stats` | GET | 获取统计信息 | 是 |

---

## 🗃️ Supabase 数据库表

### 核心表

| 表名 | 用途 | 主键类型 |
|------|------|----------|
| `auth_users` | 用户表 | UUID ⭐ |
| `auth_accounts` | 账户表 | - |
| `auth_sessions` | Session 表 | - |
| `clothing_items` | 衣物表 | INTEGER |
| `categories` | 分类表 | INTEGER |
| `outfits` | 搭配表 | INTEGER |
| `outfit_items` | 搭配-衣物关联表 | INTEGER |
| `wear_history` | 穿搭记录表 | INTEGER |
| `favorites` | 收藏表 | INTEGER |
| `occasions` | 场合表 | INTEGER |

### 表关系

- `auth_accounts.userId` → `auth_users.id` (UUID) ⭐
- `auth_sessions.userId` → `auth_users.id` (UUID) ⭐
- `wear_history.user_id` → `auth_users.id` (UUID) ⭐
- `clothing_items.category_id` → `categories.id`
- `outfit_items.outfit_id` → `outfits.id`
- `outfit_items.clothing_item_id` → `clothing_items.id`
- `wear_history.outfit_id` → `outfits.id`
- `wear_history.clothing_item_id` → `clothing_items.id`
- `wear_history.occasion_id` → `occasions.id`
- `favorites.clothing_item_id` → `clothing_items.id`

---

## 📊 API 使用统计

### 高频 API

1. **Supabase RPC 函数** - 所有数据查询的核心
2. **Replicate API** - 背景移除（高频）
3. **GPTsAPI** - 衣物分析（高频）
4. **Supabase Storage** - 文件上传（高频）

### 中频 API

1. **OpenWeatherMap** - 天气信息

### 低频 API

1. **OpenAI API** - 备用分析方案

---

## ⚠️ 重要提示

### 必需配置

1. **Supabase** - 必需（数据库和存储）
2. **Auth.js** - 必需（用户认证）
3. **PostgreSQL** - 必需（通过 Supabase）

### 可选配置（按功能需求）

1. **Replicate** - 如需背景移除和虚拟试衣
2. **GPTsAPI** - 如需 AI 衣物分析
3. **OpenWeatherMap** - 如需天气功能

---

## 🔧 配置检查清单

- [ ] Supabase URL 和密钥已配置
- [ ] Auth.js 密钥已配置
- [ ] 数据库连接字符串已配置
- [ ] Replicate API Token（如需要背景移除）
- [ ] GPTsAPI API Key（如需要 AI 分析）
- [ ] OpenWeatherMap API Key（如需要天气功能）

---

## 📝 下一步

1. **检查环境变量**：确认所有必需的环境变量已配置
2. **测试 API**：使用测试端点验证 API 连接
3. **部署 RPC 函数**：确保所有 RPC 函数已在 Supabase 中部署
4. **验证功能**：测试各个功能模块是否正常工作
