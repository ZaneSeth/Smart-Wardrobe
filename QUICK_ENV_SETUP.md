# 环境变量快速配置指南

## 🎯 配置目标

为 Web 端和移动端配置 Supabase 环境变量。

## 📍 第一步：获取 Supabase 配置值

### 在 Supabase Dashboard 中：

1. 访问 [Supabase Dashboard](https://app.supabase.com)
2. 选择您的项目
3. 进入 **Settings** → **API**
4. 复制以下值：

| 需要复制的值 | 位置 | 对应环境变量 |
|-------------|------|-------------|
| **Project URL** | Settings → API → Project URL | `NEXT_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_URL` |
| **anon public key** | Settings → API → anon public | `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `EXPO_PUBLIC_SUPABASE_KEY` |
| **service_role key** | Settings → API → service_role (点击 Reveal) | `SUPABASE_SERVICE_ROLE_KEY` (仅 Web 端) |

## 🌐 第二步：配置 Web 端

### 1. 创建 `.env.local` 文件

```bash
cd apps/web
```

创建文件 `apps/web/.env.local`，内容如下：

```env
# Supabase 配置 (客户端可见)
NEXT_PUBLIC_SUPABASE_URL=https://你的项目ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的anon-key

# 服务端密钥 (仅在服务端使用,不暴露给客户端)
SUPABASE_SERVICE_ROLE_KEY=你的service-role-key

# 认证配置
AUTH_SECRET=生成一个随机字符串
AUTH_URL=http://localhost:5173
```

### 2. 生成 AUTH_SECRET（如果还没有）

```bash
# 在终端运行
openssl rand -base64 32
```

或使用在线工具生成随机字符串。

### 3. 重启开发服务器

```bash
npm run dev
```

## 📱 第三步：配置移动端

### 1. 创建 `.env` 文件

```bash
cd apps/mobile
```

创建文件 `apps/mobile/.env`，内容如下：

```env
# Supabase 配置
EXPO_PUBLIC_SUPABASE_URL=https://你的项目ID.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=你的anon-key
```

### 2. 清除缓存并重启

```bash
npx expo start -c
```

## ✅ 验证配置

### Web 端验证

启动开发服务器后，检查：
- ✅ 控制台没有 "Missing Supabase environment variables" 警告
- ✅ 访问 `/api/test-rpc` 能正常返回数据

### 移动端验证

启动 Expo 后，检查：
- ✅ 控制台没有 "Missing Supabase environment variables" 警告
- ✅ 应用能正常连接 Supabase

## 📝 完整配置示例

### Web 端 (apps/web/.env.local)

```env
# Supabase 配置
NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYxNjI0NjA4MCwiZXhwIjoxOTMxODIyMDgwfQ.example
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoic2VydmljZV9yb2xlIiwiaWF0IjoxNjE2MjQ2MDgwLCJleHAiOjE5MzE4MjIwODB9.example

# 认证配置
AUTH_SECRET=your-random-secret-string-here
AUTH_URL=http://localhost:5173
```

### 移动端 (apps/mobile/.env)

```env
# Supabase 配置
EXPO_PUBLIC_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYxNjI0NjA4MCwiZXhwIjoxOTMxODIyMDgwfQ.example
```

## ⚠️ 安全注意事项

1. ✅ `.env.local` 和 `.env` 已在 `.gitignore` 中
2. ❌ **绝对不要**提交包含真实密钥的文件到 Git
3. ❌ **绝对不要**将 `SUPABASE_SERVICE_ROLE_KEY` 暴露给客户端
4. ✅ 生产环境：在部署平台配置环境变量

## 🔗 相关文档

- 详细配置指南：`ENV_SETUP_GUIDE.md`
- Web 端配置：`apps/web/ENV_CONFIG.md`
- 移动端配置：`apps/mobile/ENV_CONFIG.md`
