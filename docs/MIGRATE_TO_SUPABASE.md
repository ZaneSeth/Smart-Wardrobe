# 从 Neon Database (PostgreSQL) 迁移到 Supabase 指南

## 📋 迁移概述

本指南将帮助您将现有的 Neon Database (PostgreSQL) 数据库迁移到 Supabase。

## 🔍 当前项目状态

根据代码检查，您的项目当前使用 Neon Database：

### 使用 Neon 的文件位置：

1. **Web 应用 (apps/web)**:
   - `src/app/api/utils/sql.js` - 数据库查询工具
   - `src/auth.js` - 认证系统（使用 Neon Pool）
   - `__create/index.ts` - 服务器配置（使用 Neon Pool）
   - `__create/adapter.ts` - Auth 适配器（Neon Adapter）
   - 多个 API 路由使用 `sql` 函数：
     - `src/app/api/wear-records/route.js`
     - `src/app/api/wear-records/stats/route.js`
     - `src/app/api/wear-records/check-duplicate/route.js`
     - `src/app/api/user/profile/route.js`
     - `src/app/api/user/preferences/route.js`

2. **移动端 (apps/mobile)**:
   - ✅ 已经配置 Supabase 客户端 (`src/utils/supabase.js`)
   - ✅ 只需更新环境变量

3. **依赖包**:
   - `apps/web/package.json`: `@neondatabase/serverless: ^0.10.4`

### 迁移前检查清单

- [x] 已识别所有使用 Neon 的文件
- [ ] 备份 Neon 数据库
- [ ] 创建 Supabase 项目
- [ ] 迁移数据库结构和数据
- [ ] 更新代码
- [ ] 更新依赖
- [ ] 更新环境变量

### 2. 备份当前数据库

**重要**: 在迁移前，请务必备份您的 Neon 数据库！

```bash
# 使用 pg_dump 备份数据库
pg_dump -h <neon-host> -U <username> -d <database> -F c -b -v -f backup.dump
```

或者在 Neon 控制台中使用导出功能。

## 🚀 迁移步骤

### 步骤 1: 创建 Supabase 项目

1. 访问 [Supabase](https://supabase.com) 并登录
2. 点击 "New Project"
3. 填写项目信息：
   - Project Name: 您的项目名称
   - Database Password: 设置数据库密码（请保存好！）
   - Region: 选择离您最近的区域
4. 等待项目创建完成（约 1-2 分钟）

### 步骤 2: 获取 Supabase 连接信息

创建项目后，在 Supabase Dashboard 中：

1. 进入 **Settings** → **API**
2. 记录以下信息：
   - **Project URL**: `https://your-project.supabase.co`
   - **anon/public key**: 用于客户端连接
   - **service_role key**: 用于服务端连接（保持机密）

3. 进入 **Settings** → **Database**
   - 记录 **Connection string**（用于数据迁移）

### 步骤 3: 迁移数据库结构（Schema）

#### 选项 A: 使用 pg_dump/pg_restore（推荐）

```bash
# 1. 从 Neon 导出数据库结构
pg_dump -h <neon-host> -U <username> -d <database> --schema-only -f schema.sql

# 2. 连接到 Supabase 并导入结构
psql "postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres" -f schema.sql
```

#### 选项 B: 使用 Supabase SQL Editor

1. 在 Neon 控制台导出 SQL 脚本
2. 在 Supabase Dashboard 中打开 **SQL Editor**
3. 粘贴并执行 SQL 脚本

### 步骤 4: 迁移数据

#### 使用 pg_dump/pg_restore

```bash
# 1. 导出数据（不包括结构）
pg_dump -h <neon-host> -U <username> -d <database> --data-only --format=custom -f data.dump

# 2. 导入数据到 Supabase
pg_restore -h db.[YOUR-PROJECT-REF].supabase.co -U postgres -d postgres --data-only data.dump
```

#### 或使用 COPY 命令（适用于大表）

```bash
# 导出 CSV
psql -h <neon-host> -U <username> -d <database> -c "COPY table_name TO STDOUT CSV HEADER" > table_name.csv

# 导入到 Supabase
psql "postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres" -c "COPY table_name FROM STDIN CSV HEADER" < table_name.csv
```

### 步骤 5: 更新项目配置

#### 5.1 移动端 (apps/mobile) ✅

移动端已经有 Supabase 客户端配置，只需更新环境变量：

```bash
# .env 或 .env.local
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=your-anon-key
```

**注意**: 移动端的 `apps/mobile/src/utils/supabase.js` 已经配置好，无需修改代码。

#### 5.2 Web 端 (apps/web) - 需要更新代码

##### 5.2.1 更新依赖包

```bash
cd apps/web
# 移除 Neon 依赖
npm uninstall @neondatabase/serverless

# 安装 Supabase 客户端（服务端）
npm install @supabase/supabase-js
```

##### 5.2.2 创建 Supabase 客户端工具

创建 `apps/web/src/utils/supabase.js`:

```javascript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

// 客户端（使用 anon key，受 RLS 限制）
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// 服务端客户端（使用 service_role key，绕过 RLS）
export const supabaseAdmin = supabaseServiceRoleKey
  ? createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })
  : supabase

export default supabase
```

##### 5.2.3 替换 `apps/web/src/app/api/utils/sql.js`

**原文件 (Neon)**:
```javascript
import { neon } from "@neondatabase/serverless";
const sql = process.env.DATABASE_URL
  ? neon(process.env.DATABASE_URL)
  : NullishQueryFunction;
export default sql;
```

**新文件 (Supabase)**:
```javascript
import { supabaseAdmin } from '@/utils/supabase'

// 为了向后兼容，提供一个类似的接口
// 注意：Supabase 使用不同的查询方式，这里提供基本兼容层
const sql = {
  // 基本查询方法
  async query(text, params) {
    // Supabase 不支持原始 SQL 查询（客户端）
    // 需要重写查询逻辑
    throw new Error('Use Supabase client methods instead of raw SQL')
  }
}

export default sql
```

**⚠️ 重要**: 由于 Supabase 不支持原始 SQL 查询（客户端），需要将所有使用 `sql` 的地方重写为 Supabase 查询方法。

##### 5.2.4 更新环境变量

创建或更新 `.env` 文件：

```bash
# 移除 Neon 相关
# DATABASE_URL=postgresql://...

# 添加 Supabase 配置
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key  # 仅用于服务端
```

##### 5.2.5 需要更新的文件列表

根据代码检查，以下文件需要更新：

1. **`apps/web/src/app/api/utils/sql.js`** - 替换为 Supabase 客户端
2. **`apps/web/src/app/api/wear-records/route.js`** - 重写查询逻辑
3. **`apps/web/src/app/api/wear-records/stats/route.js`** - 重写查询逻辑
4. **`apps/web/src/app/api/wear-records/check-duplicate/route.js`** - 重写查询逻辑
5. **`apps/web/src/app/api/user/profile/route.js`** - 重写查询逻辑
6. **`apps/web/src/app/api/user/preferences/route.js`** - 重写查询逻辑
7. **`apps/web/src/auth.js`** - 替换认证适配器（需要创建 Supabase Adapter）
8. **`apps/web/__create/index.ts`** - 移除 Neon Pool，可能需要调整
9. **`apps/web/__create/adapter.ts`** - 替换为 Supabase Adapter（如果使用 Auth.js）

### 步骤 6: 配置 Supabase Row Level Security (RLS)

Supabase 使用 Row Level Security 来保护数据。迁移后需要配置 RLS 策略：

1. 在 Supabase Dashboard 中进入 **Authentication** → **Policies**
2. 为每个表配置 RLS 策略
3. 或者在 SQL Editor 中执行：

```sql
-- 示例：允许认证用户读取自己的数据
CREATE POLICY "Users can read own data" ON users
  FOR SELECT USING (auth.uid() = id);

-- 示例：允许所有用户读取（公共数据）
ALTER TABLE public_table ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read access" ON public_table
  FOR SELECT USING (true);
```

### 步骤 7: 迁移认证系统（如果使用）

如果您的应用使用 Neon 存储用户数据，需要迁移到 Supabase Auth：

1. 在 Supabase Dashboard 中进入 **Authentication** → **Users**
2. 可以手动导入用户，或使用 Supabase Auth API 批量创建
3. 更新认证代码以使用 Supabase Auth

### 步骤 8: 测试验证

1. **连接测试**: 验证数据库连接是否正常
2. **数据完整性**: 检查数据是否完整迁移
3. **功能测试**: 测试所有数据库相关功能
4. **性能测试**: 验证查询性能

### 步骤 9: 更新应用代码

根据您的项目结构，可能需要更新以下文件：

- API 路由 (`apps/web/src/app/api/**/route.js`)
- 数据库工具函数
- 查询构建器
- 数据模型定义

## 🔄 代码迁移示例

### 示例 1: 简单查询

**Neon**:
```javascript
const sql = neon(process.env.DATABASE_URL);
const users = await sql`SELECT * FROM users WHERE email = ${email}`;
```

**Supabase**:
```javascript
import { supabase } from '@/utils/supabase';
const { data: users, error } = await supabase
  .from('users')
  .select('*')
  .eq('email', email);
```

### 示例 2: 插入数据

**Neon**:
```javascript
await sql`INSERT INTO users (name, email) VALUES (${name}, ${email})`;
```

**Supabase**:
```javascript
const { data, error } = await supabase
  .from('users')
  .insert({ name, email });
```

### 示例 3: 更新数据

**Neon**:
```javascript
await sql`UPDATE users SET name = ${name} WHERE id = ${id}`;
```

**Supabase**:
```javascript
const { data, error } = await supabase
  .from('users')
  .update({ name })
  .eq('id', id);
```

### 示例 4: 事务

**Neon**:
```javascript
await sql.begin(async sql => {
  await sql`INSERT INTO orders (user_id, total) VALUES (${userId}, ${total})`;
  await sql`UPDATE users SET balance = balance - ${total} WHERE id = ${userId}`;
});
```

**Supabase**:
```javascript
// Supabase 使用 RPC 函数处理复杂事务
const { data, error } = await supabase.rpc('create_order', {
  user_id: userId,
  total: total
});
```

## ⚠️ 注意事项

1. **Row Level Security (RLS)**: Supabase 默认启用 RLS，需要配置策略
2. **连接池**: Supabase 使用连接池，不需要像 Neon 那样管理连接
3. **实时功能**: Supabase 支持实时订阅，可以替代轮询
4. **存储**: Supabase 包含存储服务，可以替代其他对象存储
5. **认证**: Supabase Auth 功能强大，可以简化认证代码
6. **扩展**: Supabase 基于 PostgreSQL，支持所有 PostgreSQL 扩展

## 🛠️ 故障排除

### 连接问题

```javascript
// 检查 Supabase 连接
const { data, error } = await supabase.from('test').select('count');
if (error) {
  console.error('Supabase connection error:', error);
}
```

### RLS 策略问题

如果遇到权限错误，检查：
1. RLS 是否启用
2. 策略是否正确配置
3. 用户是否已认证（如果策略需要）

### 数据迁移问题

- 检查字符编码
- 验证数据类型兼容性
- 确保外键约束正确

## 📚 参考资源

- [Supabase 文档](https://supabase.com/docs)
- [Supabase JavaScript 客户端](https://supabase.com/docs/reference/javascript/introduction)
- [PostgreSQL 迁移指南](https://supabase.com/docs/guides/database/migrations)
- [Row Level Security 指南](https://supabase.com/docs/guides/auth/row-level-security)

## ✅ 迁移清单

- [ ] 备份 Neon 数据库
- [ ] 创建 Supabase 项目
- [ ] 导出数据库结构
- [ ] 导入结构到 Supabase
- [ ] 导出数据
- [ ] 导入数据到 Supabase
- [ ] 更新环境变量
- [ ] 更新项目依赖
- [ ] 更新数据库查询代码
- [ ] 配置 RLS 策略
- [ ] 测试数据库连接
- [ ] 测试数据查询
- [ ] 测试数据写入
- [ ] 性能测试
- [ ] 更新文档

## 🎯 下一步

完成迁移后，您可以利用 Supabase 的额外功能：

- **实时订阅**: 使用 Supabase Realtime
- **存储服务**: 使用 Supabase Storage
- **Edge Functions**: 使用 Supabase Edge Functions
- **API 自动生成**: 利用 Supabase 自动生成的 REST API
