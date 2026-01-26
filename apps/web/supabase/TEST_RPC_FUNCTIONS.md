# RPC 函数测试指南

## 📋 测试前准备

### 1. 确认 Supabase 项目信息

在开始测试前，请确认：
- ✅ 已登录 Supabase Dashboard
- ✅ 已选择正确的项目
- ✅ 已准备好测试用的用户 ID（UUID 格式）
- ✅ 数据库中已有测试数据（wear_history、outfits、occasions 等表）

## 🚀 第一步：创建 RPC 函数

### 步骤 1.1: 打开 SQL Editor

1. 在 Supabase Dashboard 左侧菜单，点击 **SQL Editor**
2. 点击 **New Query** 创建新查询

### 步骤 1.2: 创建第一个函数 - get_wear_records_with_details

1. 打开文件 `apps/web/supabase/rpc_functions.sql`
2. 找到 `get_wear_records_with_details` 函数的 SQL（从 `CREATE OR REPLACE FUNCTION get_wear_records_with_details` 开始）
3. 复制整个函数定义（到 `$$;` 结束）
4. 粘贴到 Supabase SQL Editor
5. 点击 **Run** 按钮执行

**预期结果**: 应该显示 "Success. No rows returned"

### 步骤 1.3: 验证函数已创建

在 SQL Editor 中运行以下查询：

```sql
SELECT 
  routine_name,
  routine_type,
  data_type as return_type
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name = 'get_wear_records_with_details';
```

**预期结果**: 应该返回一行，显示函数名称和返回类型

### 步骤 1.4: 继续创建其他函数

重复步骤 1.2，创建以下函数（按顺序）：

1. ✅ `get_wear_records_count`
2. ✅ `get_wear_stats`
3. ✅ `check_duplicate_wear_records`
4. ✅ `create_wear_record`

**提示**: 可以一次性复制所有函数并执行，但建议逐个创建以便于调试。

## 🧪 第二步：获取测试数据

### 步骤 2.1: 查找测试用的用户 ID

在 SQL Editor 中运行：

```sql
-- 查找有穿搭记录的用户
SELECT DISTINCT user_id::uuid as test_user_id
FROM wear_history 
LIMIT 1;

-- 如果 wear_history 为空，从 auth.users 获取
-- SELECT id as test_user_id FROM auth.users LIMIT 1;
```

记录一个 `user_id`（UUID 格式），例如：`16ebb72c-c90e-4227-9fe0-adc458d2872f`

### 步骤 2.2: 查看测试数据概况

```sql
-- 查看数据概况
SELECT 
  COUNT(*) as total_records,
  COUNT(DISTINCT user_id) as unique_users,
  MIN(worn_date) as earliest_date,
  MAX(worn_date) as latest_date
FROM wear_history;
```

### 步骤 2.3: 查找有数据的年月

```sql
-- 查找用户有记录的年份和月份
SELECT 
  EXTRACT(YEAR FROM worn_date) as year,
  EXTRACT(MONTH FROM worn_date) as month,
  COUNT(*) as count
FROM wear_history
WHERE user_id = '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid
GROUP BY EXTRACT(YEAR FROM worn_date), EXTRACT(MONTH FROM worn_date)
ORDER BY year DESC, month DESC
LIMIT 5;
```

记录一个有效的 `year` 和 `month`，例如：`2026` 和 `1`

## ✅ 第三步：测试每个 RPC 函数

### 测试 1: get_wear_records_with_details

**测试代码**:

```sql
-- 替换 YOUR_USER_ID 为实际的用户 ID
SELECT * FROM get_wear_records_with_details(
  'YOUR_USER_ID'::UUID,  -- p_user_id
  2024,                  -- p_year (可选，设为 NULL 则不筛选)
  1,                     -- p_month (可选，设为 NULL 则不筛选)
  10,                    -- p_limit
  0                      -- p_offset
);
```

**预期结果**: 
- ✅ 返回多行记录，包含所有字段
- ✅ 每个记录都包含 JOIN 后的数据（outfit_name, category_name 等）
- ✅ 按 `worn_date DESC` 排序

**如果出错**:
- ❌ 检查表名是否正确（wear_history, outfits, occasions, clothing_items, categories）
- ❌ 检查字段名是否正确
- ❌ 检查数据类型是否匹配

**简化测试（不带筛选）**:

```sql
SELECT * FROM get_wear_records_with_details(
  'YOUR_USER_ID'::UUID,
  NULL,  -- 不筛选年份
  NULL,  -- 不筛选月份
  5,     -- 只返回5条
  0
);
```

---

### 测试 2: get_wear_records_count

**测试代码**:

```sql
SELECT get_wear_records_count(
  'YOUR_USER_ID'::UUID,
  2024,  -- p_year
  1      -- p_month
) as total_count;
```

**预期结果**: 
- ✅ 返回一个整数，表示符合条件的记录总数
- ✅ 这个数字应该与 `get_wear_records_with_details` 返回的记录数相关（如果使用相同筛选条件）

**测试不带筛选**:

```sql
SELECT get_wear_records_count(
  'YOUR_USER_ID'::UUID,
  NULL,  -- 不筛选年份
  NULL   -- 不筛选月份
) as total_count;
```

---

### 测试 3: get_wear_stats（重点测试）

**测试代码**:

```sql
-- 格式化输出，便于查看
SELECT jsonb_pretty(
  get_wear_stats(
    '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid,
    2026,  -- p_year
    1      -- p_month
  )::jsonb
) as formatted_stats;
```

**预期结果**: 
- ✅ 返回格式化的 JSON 对象
- ✅ JSON 包含以下键：`monthly_count`, `top_occasions`, `top_rated_outfits`, `top_clothing_items`, `daily_records`, `avg_ratings`
- ✅ `daily_records` 是数组，每个元素包含 `worn_date`, `count`, `records`
- ✅ `records` 是数组，包含当天的所有记录详情

**验证各个统计项**:

```sql
-- 验证 monthly_count
SELECT (get_wear_stats('16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid, 2026, 1)::jsonb)->'monthly_count' as monthly_count;

-- 验证 daily_records 结构
SELECT 
  daily_record->>'worn_date' as date,
  (daily_record->>'count')::integer as count,
  jsonb_array_length(daily_record->'records') as records_count
FROM jsonb_array_elements(
  (get_wear_stats('16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid, 2026, 1)::jsonb)->'daily_records'
) as daily_record;

-- 验证 avg_ratings
SELECT (get_wear_stats('16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid, 2026, 1)::jsonb)->'avg_ratings' as avg_ratings;
```

```sql
-- 验证 monthly_count
SELECT (get_wear_stats('YOUR_USER_ID'::UUID, 2024, 1)->>'monthly_count')::INTEGER as monthly_count;

-- 验证 top_occasions（应该是数组）
SELECT get_wear_stats('YOUR_USER_ID'::UUID, 2024, 1)->'top_occasions' as top_occasions;

-- 验证 avg_ratings（应该是对象）
SELECT get_wear_stats('YOUR_USER_ID'::UUID, 2024, 1)->'avg_ratings' as avg_ratings;
```

---

### 测试 4: check_duplicate_wear_records

**步骤 4.1: 查找用户的搭配 ID**

```sql
-- 查找用户有记录的搭配 ID
SELECT DISTINCT outfit_id
FROM wear_history
WHERE user_id = 'YOUR_USER_ID'::UUID
  AND outfit_id IS NOT NULL
LIMIT 5;
```

记录一个 `outfit_id`，例如：`456e7890-e89b-12d3-a456-426614174001`

**步骤 4.2: 测试函数**

```sql
SELECT * FROM check_duplicate_wear_records(
  'YOUR_USER_ID'::UUID,
  'YOUR_OUTFIT_ID'::UUID
);
```

**预期结果**: 
- ✅ 返回过去6个月内使用相同搭配的所有记录
- ✅ 包含 occasion_name（来自 JOIN）
- ✅ 按 `worn_date DESC` 排序

---

### 测试 5: create_wear_record

**注意**: 这个函数用于创建新记录，测试时要注意不要创建重复数据。

**测试代码**:

```sql
SELECT * FROM create_wear_record(
  'YOUR_USER_ID'::UUID,           -- p_user_id
  'YOUR_OUTFIT_ID'::UUID,         -- p_outfit_id
  NULL,                            -- p_clothing_item_id
  NULL,                            -- p_occasion_id
  CURRENT_DATE,                    -- p_worn_date
  '测试地点',                      -- p_location
  5,                               -- p_rating
  4,                               -- p_comfort_rating
  5,                               -- p_style_rating
  '测试记录',                      -- p_notes
  '开心',                          -- p_mood
  '晴天',                          -- p_weather
  20,                              -- p_temperature_celsius
  '["朋友1", "朋友2"]'::jsonb     -- p_met_people
) as new_record;
```

**预期结果**: 
- ✅ 返回新创建的记录（id, worn_date, created_at）
- ✅ 新记录已插入到 wear_history 表

**验证记录已创建**:

```sql
-- 查看刚创建的记录
SELECT * FROM wear_history
WHERE user_id = 'YOUR_USER_ID'::UUID
ORDER BY created_at DESC
LIMIT 1;
```

**清理测试数据（可选）**:

```sql
-- 删除测试记录（如果不想保留）
DELETE FROM wear_history
WHERE notes = '测试记录'
  AND user_id = 'YOUR_USER_ID'::UUID;
```

---

## 🔍 第四步：测试错误处理

### 测试 4.1: 无效的用户 ID

```sql
-- 使用不存在的用户 ID
SELECT * FROM get_wear_records_with_details(
  '00000000-0000-0000-0000-000000000000'::UUID,
  NULL,
  NULL,
  10,
  0
);
```

**预期结果**: ✅ 返回空结果集（无错误）

### 测试 4.2: create_wear_record 缺少必填项

```sql
-- 同时缺少 outfit_id 和 clothing_item_id（应该报错）
SELECT * FROM create_wear_record(
  'YOUR_USER_ID'::UUID,
  NULL,  -- p_outfit_id
  NULL,  -- p_clothing_item_id（两个都是 NULL）
  NULL,
  CURRENT_DATE,
  NULL,
  NULL,
  NULL,
  NULL,
  NULL,
  NULL,
  NULL,
  NULL,
  NULL
);
```

**预期结果**: ❌ 应该抛出异常："必须提供搭配ID或衣物ID"

---

## 🌐 第五步：在代码中测试

### 步骤 5.1: 准备测试脚本

创建测试文件 `apps/web/src/app/api/test-rpc/route.js`:

```javascript
import { supabaseAdmin } from "@/utils/supabase";
import { auth } from "@/auth";

export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "未授权" }, { status: 401 });
    }

    const userId = session.user.id;
    const { searchParams } = new URL(request.url);
    const testType = searchParams.get("type") || "records";

    let result;

    switch (testType) {
      case "records":
        // 测试 get_wear_records_with_details
        const { data: records, error: recordsError } = await supabaseAdmin.rpc(
          "get_wear_records_with_details",
          {
            p_user_id: userId,
            p_year: null,
            p_month: null,
            p_limit: 5,
            p_offset: 0,
          }
        );
        
        if (recordsError) throw recordsError;
        result = { records, count: records?.length || 0 };
        break;

      case "count":
        // 测试 get_wear_records_count
        const { data: count, error: countError } = await supabaseAdmin.rpc(
          "get_wear_records_count",
          {
            p_user_id: userId,
            p_year: null,
            p_month: null,
          }
        );
        
        if (countError) throw countError;
        result = { total: count };
        break;

      case "stats":
        // 测试 get_wear_stats
        const currentYear = new Date().getFullYear();
        const currentMonth = new Date().getMonth() + 1;
        
        const { data: stats, error: statsError } = await supabaseAdmin.rpc(
          "get_wear_stats",
          {
            p_user_id: userId,
            p_year: currentYear,
            p_month: currentMonth,
          }
        );
        
        if (statsError) throw statsError;
        result = { stats };
        break;

      default:
        return Response.json({ error: "Invalid test type" }, { status: 400 });
    }

    return Response.json({
      success: true,
      test_type: testType,
      result,
    });
  } catch (error) {
    console.error("RPC test error:", error);
    return Response.json(
      {
        error: "测试失败",
        details: error.message,
        code: error.code,
      },
      { status: 500 }
    );
  }
}
```

### 步骤 5.2: 测试 API 端点

在浏览器或 Postman 中访问：

```
GET /api/test-rpc?type=records
GET /api/test-rpc?type=count
GET /api/test-rpc?type=stats
```

**预期结果**: 返回 JSON 响应，包含测试结果

---

## ✅ 第六步：验证清单

完成以下检查：

- [ ] 所有 5 个 RPC 函数都已成功创建
- [ ] `get_wear_records_with_details` 返回正确格式的数据
- [ ] `get_wear_records_count` 返回正确的整数
- [ ] `get_wear_stats` 返回完整的 JSON 对象
- [ ] `check_duplicate_wear_records` 返回相关记录
- [ ] `create_wear_record` 能成功创建记录
- [ ] 错误处理正常工作（无效参数等）
- [ ] 代码中的 API 调用正常工作

---

## 🐛 常见问题排查

### 问题 1: 函数不存在

**错误**: `function "get_wear_records_with_details" does not exist`

**解决方案**:
1. 检查函数名拼写是否正确
2. 确认函数已创建（使用 `SELECT routine_name FROM information_schema.routines`）
3. 重新执行 CREATE FUNCTION 语句

### 问题 2: 权限错误

**错误**: `permission denied for function`

**解决方案**:
1. 确认使用 `supabaseAdmin`（service_role key）调用
2. 检查函数是否使用 `SECURITY DEFINER`
3. 确认 RLS 策略配置正确

### 问题 3: 数据类型不匹配

**错误**: `invalid input syntax for type uuid`

**解决方案**:
1. 确认参数类型正确（UUID、INT、JSONB 等）
2. 检查 UUID 格式是否正确
3. 确认数据库中的实际类型与函数定义一致

### 问题 4: 表或字段不存在

**错误**: `relation "wear_history" does not exist`

**解决方案**:
1. 检查表名是否正确（区分大小写）
2. 确认表已存在于数据库中
3. 检查字段名是否正确

---

## 📞 需要帮助？

如果遇到问题，请检查：

1. **Supabase 日志**: Dashboard → Logs → Postgres Logs
2. **API 错误**: 查看浏览器控制台或服务器日志
3. **函数定义**: 使用 `\df function_name` 或 `pg_get_functiondef()` 查看函数定义

---

## 🎯 下一步

测试通过后，可以：
1. ✅ 开始使用更新后的 API 路由
2. ✅ 继续迁移其他 API 路由
3. ✅ 更新认证系统
