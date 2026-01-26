# wear_history 表列名分析

## 🔍 问题诊断

### 错误信息
```
ERROR: 42703: column "wear_date" of relation "wear_history" does not exist
```

### 问题分析

**核心问题**：列名不匹配

1. **尝试使用的列名**：`wear_date`
2. **实际存在的列名**：根据 `rpc_functions.sql`，应该是 `worn_date`

---

## 📋 证据分析

### 从 RPC 函数代码分析

在 `rpc_functions.sql` 中，所有 RPC 函数都使用 `worn_date`：

```sql
-- 示例 1: get_wear_records_with_details
SELECT 
    wh.worn_date,  -- ✅ 使用 worn_date
    ...
FROM wear_history wh

-- 示例 2: create_wear_record
INSERT INTO wear_history (
    user_id,
    outfit_id,
    ...
    worn_date,  -- ✅ 使用 worn_date
    ...
)
```

### 可能的列名

根据 RPC 函数代码，`wear_history` 表应该包含以下列：

| 列名 | 类型 | 说明 |
|------|------|------|
| `id` | integer/uuid | 主键 |
| `user_id` | uuid | 用户 ID（已迁移） |
| `outfit_id` | integer | 服装 ID |
| `clothing_item_id` | integer | 服装单品 ID |
| `occasion_id` | integer | 场合 ID |
| **`worn_date`** | **date** | **穿着日期** ⭐ |
| `location` | text | 地点 |
| `rating` | numeric | 总体评分 |
| `comfort_rating` | numeric | 舒适度评分 |
| `style_rating` | numeric | 风格评分 |
| `notes` | text | 备注 |
| `mood` | text | 心情 |
| `weather` | text | 天气 |
| `temperature_celsius` | numeric | 温度（摄氏度） |
| `created_at` | timestamp | 创建时间 |

---

## 🔎 可能的原因

### 1. 列名拼写错误
- **错误**：`wear_date`
- **正确**：`worn_date`

### 2. 表结构未创建
- `wear_history` 表可能不存在
- 或者表结构不完整

### 3. 迁移问题
- 表结构可能在某个迁移中被修改
- 列名可能在某个版本中被重命名

---

## ✅ 诊断步骤

### 步骤 1: 检查表结构

在 Supabase SQL Editor 执行 `CHECK_WEAR_HISTORY_SCHEMA.sql`：

```sql
-- 检查所有列
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'wear_history'
ORDER BY ordinal_position;
```

### 步骤 2: 确认列名

查看结果，确认：
- ✅ 是否存在 `worn_date` 列？
- ❌ 是否存在 `wear_date` 列？
- 📋 所有列名是什么？

### 步骤 3: 检查表是否存在

```sql
SELECT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_name = 'wear_history'
);
```

---

## 🎯 预期结果

### 如果表存在且结构正确

应该看到：
- ✅ `worn_date` 列存在（类型：`date`）
- ❌ `wear_date` 列不存在

### 如果表不存在

需要创建表结构。

### 如果列名不同

需要确认实际的列名，然后：
1. 更新代码使用正确的列名
2. 或者重命名列以匹配代码

---

## 📝 建议的解决方案（待确认表结构后）

### 方案 A: 修正列名（如果使用错误列名）

如果代码中使用了 `wear_date`，应该改为 `worn_date`：

```sql
-- ❌ 错误
INSERT INTO wear_history (..., wear_date, ...)

-- ✅ 正确
INSERT INTO wear_history (..., worn_date, ...)
```

### 方案 B: 重命名列（如果表中有不同列名）

如果表中实际列名不同，可以重命名：

```sql
ALTER TABLE wear_history 
RENAME COLUMN actual_column_name TO worn_date;
```

### 方案 C: 创建表（如果表不存在）

如果表不存在，需要创建完整的表结构。

---

## 🔍 下一步操作

1. **立即执行**：运行 `CHECK_WEAR_HISTORY_SCHEMA.sql` 诊断脚本
2. **查看结果**：确认实际的表结构和列名
3. **根据结果**：决定是修改代码还是修改表结构

---

## ⚠️ 重要提示

- **不要猜测**：必须通过诊断脚本确认实际的表结构
- **备份数据**：如果表存在且有数据，修改前先备份
- **一致性**：确保所有代码和 RPC 函数使用相同的列名

---

## 📞 需要的信息

请提供以下信息以便进一步诊断：

1. `CHECK_WEAR_HISTORY_SCHEMA.sql` 的执行结果
2. 表是否存在
3. 实际的列名列表
4. 是否有现有数据
