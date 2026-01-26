# Supabase RPC 函数设置指南

## 📋 概述

本指南说明如何在 Supabase 中创建 RPC（Remote Procedure Call）函数来替换复杂的 SQL 查询。

## 🚀 步骤

### 步骤 1: 在 Supabase Dashboard 中打开 SQL Editor

1. 登录 [Supabase Dashboard](https://app.supabase.com)
2. 选择您的项目
3. 在左侧菜单中选择 **SQL Editor**
4. 点击 **New Query**

### 步骤 2: 创建 RPC 函数

1. 打开文件 `apps/web/supabase/rpc_functions.sql`
2. 复制您需要的函数 SQL（建议逐个创建，便于调试）
3. 粘贴到 Supabase SQL Editor
4. 点击 **Run** 执行

### 步骤 3: 验证函数创建

在 SQL Editor 中运行以下查询验证函数是否创建成功：

```sql
-- 列出所有自定义函数
SELECT 
  routine_name,
  routine_type
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_type = 'FUNCTION'
  AND routine_name LIKE 'get_%' OR routine_name LIKE 'check_%' OR routine_name LIKE 'create_%'
ORDER BY routine_name;
```

### 步骤 4: 测试函数（可选）

在 SQL Editor 中测试函数：

```sql
-- 测试获取穿搭记录（需要替换为实际用户ID）
SELECT * FROM get_wear_records_with_details(
  'your-user-id-here'::UUID,
  2024,  -- year
  1,     -- month
  10,    -- limit
  0      -- offset
);
```

## 📝 函数列表

### 1. `get_wear_records_with_details`
**用途**: 获取穿搭记录列表（带 JOIN）  
**对应 API**: `GET /api/wear-records`  
**参数**:
- `p_user_id` (UUID): 用户ID
- `p_year` (INT, 可选): 年份筛选
- `p_month` (INT, 可选): 月份筛选
- `p_limit` (INT, 默认50): 返回记录数
- `p_offset` (INT, 默认0): 偏移量

### 2. `get_wear_records_count`
**用途**: 获取穿搭记录总数  
**对应 API**: `GET /api/wear-records` (count query)  
**参数**:
- `p_user_id` (UUID): 用户ID
- `p_year` (INT, 可选): 年份筛选
- `p_month` (INT, 可选): 月份筛选

### 3. `get_wear_stats`
**用途**: 获取穿搭统计数据  
**对应 API**: `GET /api/wear-records/stats`  
**返回**: JSON 对象包含所有统计数据  
**参数**:
- `p_user_id` (UUID): 用户ID
- `p_year` (INT): 年份
- `p_month` (INT): 月份

### 4. `check_duplicate_wear_records`
**用途**: 检查重复穿搭记录  
**对应 API**: `POST /api/wear-records/check-duplicate`  
**参数**:
- `p_user_id` (UUID): 用户ID
- `p_outfit_id` (UUID): 搭配ID

### 5. `create_wear_record`
**用途**: 创建穿搭记录  
**对应 API**: `POST /api/wear-records`  
**注意**: 这个也可以直接用 Supabase 客户端 `insert()`，提供 RPC 版本作为示例

## 🔧 在代码中调用 RPC 函数

### 基本用法

```javascript
import { supabaseAdmin } from '@/utils/supabase'

// 调用 RPC 函数
const { data, error } = await supabaseAdmin.rpc('function_name', {
  param1: value1,
  param2: value2
})

if (error) {
  console.error('RPC error:', error)
  return
}

// 使用 data
console.log(data)
```

### 示例：获取穿搭记录

```javascript
const { data: records, error } = await supabaseAdmin.rpc('get_wear_records_with_details', {
  p_user_id: userId,
  p_year: year ? parseInt(year) : null,
  p_month: month ? parseInt(month) : null,
  p_limit: limit,
  p_offset: offset
})

if (error) {
  throw error
}

// records 现在包含所有记录
```

### 示例：获取统计数据

```javascript
const { data: stats, error } = await supabaseAdmin.rpc('get_wear_stats', {
  p_user_id: userId,
  p_year: year,
  p_month: month
})

if (error) {
  throw error
}

// stats 是一个 JSON 对象，包含所有统计数据
console.log(stats.monthly_count)
console.log(stats.top_occasions)
```

## ⚠️ 注意事项

### 1. 数据类型
- UUID 类型：在代码中传递字符串，Supabase 会自动转换
- JSONB 类型：直接传递 JavaScript 对象或数组
- DATE 类型：传递 ISO 日期字符串 (YYYY-MM-DD)

### 2. 安全性
- 所有函数使用 `SECURITY DEFINER`，意味着以函数创建者的权限运行
- 使用 `supabaseAdmin`（service_role key）调用，绕过 RLS
- 函数内部应验证 `p_user_id` 权限（已在 WHERE 子句中处理）

### 3. 错误处理
```javascript
const { data, error } = await supabaseAdmin.rpc('function_name', params)

if (error) {
  // 处理错误
  console.error('RPC error:', error.message, error.code)
  // error.code 可能是 'P0001' (自定义异常) 或其他 PostgreSQL 错误码
}
```

### 4. 性能
- RPC 函数在数据库服务器上执行，性能通常比多次查询好
- 复杂查询使用 RPC 可以避免网络往返
- 可以考虑为常用查询添加索引

## 🔍 调试技巧

### 查看函数定义
```sql
SELECT pg_get_functiondef(oid)
FROM pg_proc
WHERE proname = 'function_name';
```

### 查看函数参数
```sql
SELECT 
  p.proname AS function_name,
  pg_get_function_arguments(p.oid) AS arguments,
  pg_get_function_result(p.oid) AS return_type
FROM pg_proc p
WHERE p.proname = 'function_name';
```

### 测试函数（带参数）
```sql
-- 替换为实际参数
SELECT * FROM function_name(
  'parameter1',
  123,
  'parameter3'
);
```

## 📚 参考资源

- [Supabase RPC 文档](https://supabase.com/docs/guides/database/postgrest-rpc)
- [PostgreSQL 函数文档](https://www.postgresql.org/docs/current/sql-createfunction.html)
- [PL/pgSQL 文档](https://www.postgresql.org/docs/current/plpgsql.html)
