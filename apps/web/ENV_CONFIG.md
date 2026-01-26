# Web 端环境变量配置

## 📝 快速配置步骤

### 1. 创建环境变量文件

在 `apps/web` 目录下创建 `.env.local` 文件：

```bash
cd apps/web
touch .env.local
```

### 2. 获取 Supabase 配置值

在 Supabase Dashboard 中：

1. **Settings** → **API**
2. 复制以下值：
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role key** (点击 Reveal) → `SUPABASE_SERVICE_ROLE_KEY`

### 3. 填写环境变量

编辑 `apps/web/.env.local` 文件：

```env
# Supabase 配置 (客户端可见)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# 服务端密钥 (仅在服务端使用,不暴露给客户端)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# 认证配置
AUTH_SECRET=your-auth-secret-here
AUTH_URL=http://localhost:5173
```

### 4. 验证配置

重启开发服务器：

```bash
npm run dev
```

检查控制台是否有警告信息。

## 🔍 环境变量说明

| 变量名 | 获取位置 | 用途 | 客户端可见 |
|--------|---------|------|-----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Settings → API → Project URL | Supabase 项目地址 | ✅ 是 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Settings → API → anon public | 匿名密钥（受RLS限制） | ✅ 是 |
| `SUPABASE_SERVICE_ROLE_KEY` | Settings → API → service_role | 服务端密钥（完全权限） | ❌ 否 |
| `AUTH_SECRET` | 生成随机字符串 | 认证密钥 | ❌ 否 |
| `AUTH_URL` | 本地开发 URL | 应用地址 | ❌ 否 |

## ⚠️ 重要提示

- ✅ `.env.local` 已在 `.gitignore` 中，不会提交到 Git
- ❌ **绝对不要**将 `SUPABASE_SERVICE_ROLE_KEY` 暴露给客户端
- ✅ 生产环境：在部署平台（Vercel/Netlify）配置环境变量
