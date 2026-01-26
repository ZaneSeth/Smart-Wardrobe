# 环境变量配置指南

## 📋 概述

本项目需要配置 Supabase 相关的环境变量，以支持数据库连接和认证。

## 🔑 如何获取 Supabase 配置值

### 步骤 1: 登录 Supabase Dashboard

1. 访问 [Supabase Dashboard](https://app.supabase.com)
2. 登录您的账户
3. 选择您的项目（如果没有项目，先创建一个）

### 步骤 2: 获取 API 密钥

1. 在 Supabase Dashboard 左侧菜单，点击 **Settings** (设置)
2. 点击 **API**
3. 您会看到以下信息：

#### Project URL
- 位置：**Settings → API → Project URL**
- 格式：`https://xxxxxxxxxxxxx.supabase.co`
- 用途：用于 `NEXT_PUBLIC_SUPABASE_URL` 和 `EXPO_PUBLIC_SUPABASE_URL`

#### API Keys
- **anon/public key** (匿名密钥)
  - 位置：**Settings → API → Project API keys → anon public**
  - 用途：客户端连接（受 RLS 限制）
  - 用于：`NEXT_PUBLIC_SUPABASE_ANON_KEY` 和 `EXPO_PUBLIC_SUPABASE_KEY`
  
- **service_role key** (服务角色密钥)
  - 位置：**Settings → API → Project API keys → service_role** (点击 "Reveal" 显示)
  - ⚠️ **重要**：此密钥拥有完全权限，**不要暴露给客户端**
  - 用途：服务端 API 路由（绕过 RLS）
  - 用于：`SUPABASE_SERVICE_ROLE_KEY` (仅服务端)

### 步骤 3: 获取数据库连接字符串（可选）

如果需要直接连接数据库（用于迁移或调试）：

1. 在 Supabase Dashboard，点击 **Settings** → **Database**
2. 找到 **Connection string** 部分
3. 选择 **URI** 或 **Connection pooling** 模式
4. 复制连接字符串（格式：`postgresql://postgres:[password]@...`）

## 🌐 Web 端配置 (apps/web)

### 创建环境变量文件

在 `apps/web` 目录下创建 `.env.local` 文件：

```bash
# Supabase 配置 (客户端可见)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# 服务端密钥 (仅在服务端使用,不暴露给客户端)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# 认证配置
AUTH_SECRET=your-auth-secret-here
AUTH_URL=http://localhost:5173
```

### 快速设置

1. 复制模板文件：
   ```bash
   cd apps/web
   cp .env.example .env.local
   ```

2. 编辑 `.env.local`，替换为您的实际值：
   - 将 `your-project.supabase.co` 替换为您的 Project URL
   - 将 `your-anon-key-here` 替换为您的 anon public key
   - 将 `your-service-role-key-here` 替换为您的 service_role key

### 环境变量说明

| 变量名 | 用途 | 客户端可见 | 必需 |
|--------|------|-----------|------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 项目 URL | ✅ 是 | ✅ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 匿名 API 密钥 | ✅ 是 | ✅ |
| `SUPABASE_SERVICE_ROLE_KEY` | 服务角色密钥（服务端） | ❌ 否 | ✅ |
| `AUTH_SECRET` | 认证密钥 | ❌ 否 | ✅ |
| `AUTH_URL` | 应用 URL | ❌ 否 | ⚠️ 可选 |

### 验证配置

启动开发服务器后，检查控制台是否有警告：

```bash
cd apps/web
npm run dev
```

如果看到 `⚠️ Missing Supabase environment variables`，说明配置不完整。

## 📱 移动端配置 (apps/mobile)

### 创建环境变量文件

在 `apps/mobile` 目录下创建 `.env` 文件：

```bash
# Supabase 配置
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=your-anon-key-here
```

### 快速设置

1. 复制模板文件：
   ```bash
   cd apps/mobile
   cp .env.example .env
   ```

2. 编辑 `.env`，替换为您的实际值

### 环境变量说明

| 变量名 | 用途 | 客户端可见 | 必需 |
|--------|------|-----------|------|
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase 项目 URL | ✅ 是 | ✅ |
| `EXPO_PUBLIC_SUPABASE_KEY` | 匿名 API 密钥 | ✅ 是 | ✅ |

### 重要提示

- 移动端**只使用 anon key**，不需要 service_role key
- 所有服务端操作通过 API 路由完成（使用 web 端的 service_role key）
- Expo 会在构建时将这些变量注入到应用中

### 验证配置

在移动端代码中，Supabase 客户端会自动检查配置：

```javascript
// 如果配置缺失，会输出警告
if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.warn('⚠️ Missing Supabase environment variables');
}
```

## 🔒 安全注意事项

### 1. 密钥安全

- ✅ **anon/public key**：可以暴露给客户端（受 RLS 限制）
- ❌ **service_role key**：**绝对不要**暴露给客户端
- ❌ **service_role key**：**不要**提交到 Git 仓库
- ✅ 使用 `.env.local` 或 `.env`（确保在 `.gitignore` 中）

### 2. 环境变量文件管理

确保以下文件在 `.gitignore` 中：

```
.env
.env.local
.env.*.local
```

可以提交的文件（模板）：
```
.env.example
```

### 3. 生产环境配置

- **Vercel/Netlify 等平台**：在项目设置中配置环境变量
- **本地开发**：使用 `.env.local` 文件
- **CI/CD**：使用平台的环境变量配置功能

## ✅ 配置检查清单

### Web 端
- [ ] 已创建 `apps/web/.env.local`
- [ ] 已设置 `NEXT_PUBLIC_SUPABASE_URL`
- [ ] 已设置 `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] 已设置 `SUPABASE_SERVICE_ROLE_KEY`
- [ ] 已设置 `AUTH_SECRET`
- [ ] 重启开发服务器后无警告

### 移动端
- [ ] 已创建 `apps/mobile/.env`
- [ ] 已设置 `EXPO_PUBLIC_SUPABASE_URL`
- [ ] 已设置 `EXPO_PUBLIC_SUPABASE_KEY`
- [ ] 已清除缓存并重新构建（如果需要）

## 🐛 常见问题

### 问题 1: 环境变量未生效

**解决方案**:
- 确认文件名正确（`.env.local` 对于 Next.js，`.env` 对于 Expo）
- 重启开发服务器
- 检查变量名拼写是否正确
- 对于 Expo，可能需要清除缓存：`expo start -c`

### 问题 2: service_role key 权限错误

**检查**:
- 确认使用了正确的 service_role key（不是 anon key）
- 确认函数使用 `SECURITY DEFINER`
- 检查 RLS 策略是否允许服务端访问

### 问题 3: 客户端连接失败

**检查**:
- 确认 Project URL 格式正确
- 确认 anon key 正确
- 检查网络连接
- 查看浏览器控制台的错误信息

## 📚 参考资源

- [Supabase 文档 - 环境变量](https://supabase.com/docs/guides/getting-started/local-development#environment-variables)
- [Next.js 环境变量](https://nextjs.org/docs/basic-features/environment-variables)
- [Expo 环境变量](https://docs.expo.dev/guides/environment-variables/)
