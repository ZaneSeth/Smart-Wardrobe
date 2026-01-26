# Neon 到 Supabase 迁移状态

## ✅ 已完成

1. **创建 Supabase 客户端工具**
   - ✅ `apps/web/src/utils/supabase.js` - Supabase 客户端工具
   - ✅ `apps/web/src/app/api/utils/sql.js` - 已更新为向后兼容的包装器

2. **更新的 API 路由**
   - ✅ `apps/web/src/app/api/user/profile/route.js` - 已迁移到 Supabase

## 🔄 待更新（28 个文件）

### 高优先级（核心功能）

1. **穿搭记录相关**
   - ⏳ `apps/web/src/app/api/wear-records/route.js` - **需要 RPC 或多次查询**（复杂 JOIN）
   - ⏳ `apps/web/src/app/api/wear-records/stats/route.js` - **需要 RPC**（复杂聚合查询）
   - ⏳ `apps/web/src/app/api/wear-records/check-duplicate/route.js` - **需要 RPC 或多次查询**（复杂 JOIN）

### 中等优先级

2. **用户相关**
   - ⏳ `apps/web/src/app/api/user/preferences/route.js`

3. **其他功能**
   - ⏳ `apps/web/src/app/api/stats/route.js`
   - ⏳ `apps/web/src/app/api/try-on/route.js`
   - ⏳ `apps/web/src/app/api/test-supabase-connection/route.js`
   - ⏳ `apps/web/src/app/api/test-orphaned-favorites/route.js`
   - ⏳ `apps/web/src/app/api/performance-optimization/route.js`

### 认证系统

4. **认证相关（关键）**
   - ⏳ `apps/web/src/auth.js` - 使用 Neon Pool
   - ⏳ `apps/web/__create/index.ts` - 使用 Neon Pool
   - ⏳ `apps/web/__create/adapter.ts` - Neon Adapter

## 📝 迁移策略

### 对于简单查询（SELECT/INSERT/UPDATE/DELETE）

直接使用 Supabase 查询方法：

```javascript
// 替换前
const users = await sql`SELECT * FROM users WHERE email = ${email}`;

// 替换后
const { data: users, error } = await supabaseAdmin
  .from('users')
  .select('*')
  .eq('email', email);
```

### 对于复杂查询（JOIN、聚合函数、子查询）

**选项 1: 使用 Supabase RPC 函数（推荐）**

在 Supabase 中创建 PostgreSQL 函数：

```sql
CREATE OR REPLACE FUNCTION get_wear_records_with_joins(
  p_user_id UUID,
  p_year INT DEFAULT NULL,
  p_month INT DEFAULT NULL,
  p_limit INT DEFAULT 50,
  p_offset INT DEFAULT 0
)
RETURNS TABLE (
  -- 定义返回的列
) AS $$
BEGIN
  -- 复杂的 SQL 查询
END;
$$ LANGUAGE plpgsql;
```

然后在代码中调用：

```javascript
const { data, error } = await supabaseAdmin.rpc('get_wear_records_with_joins', {
  p_user_id: userId,
  p_year: year,
  p_month: month,
  p_limit: limit,
  p_offset: offset
});
```

**选项 2: 应用层多次查询**

将复杂的 JOIN 查询拆分为多个简单查询：

```javascript
// 先查询主表
const { data: records } = await supabaseAdmin
  .from('wear_history')
  .select('id, outfit_id, clothing_item_id')
  .eq('user_id', userId);

// 再查询关联数据
const outfitIds = [...new Set(records.map(r => r.outfit_id).filter(Boolean))];
const { data: outfits } = await supabaseAdmin
  .from('outfits')
  .select('*')
  .in('id', outfitIds);

// 在应用层合并数据
```

## 🔧 下一步操作

1. **创建 RPC 函数** - 为复杂查询创建 PostgreSQL 函数
2. **批量更新 API 路由** - 按优先级逐个迁移
3. **更新认证系统** - 迁移 auth.js 和 adapter.ts
4. **测试验证** - 确保所有功能正常

## ⚠️ 注意事项

1. **RLS 策略**: 确保 Supabase 表的 RLS 策略正确配置
2. **数据类型**: 检查 JSON/JSONB 字段的处理
3. **错误处理**: Supabase 返回 `{ data, error }` 格式，需要相应处理
4. **事务**: Supabase 不支持传统事务，需要使用 RPC 函数
