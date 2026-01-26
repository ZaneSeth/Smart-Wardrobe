# Supabase 备份指南

## 📋 目录
1. [Dashboard 备份快照](#方法1-dashboard-备份快照)
2. [SQL 导出备份](#方法2-sql-导出备份)
3. [Point-in-Time Recovery (PITR)](#方法3-point-in-time-recovery-pitr)
4. [命令行备份](#方法4-命令行备份)

---

## 方法 1: Dashboard 备份快照

### 步骤 1: 进入项目设置
1. 登录 [Supabase Dashboard](https://app.supabase.com)
2. 选择你的项目（`ap-northeast-1` 区域）
3. 点击左侧菜单的 **Settings**（设置）⚙️

### 步骤 2: 访问 Database 设置
1. 在 Settings 页面，点击 **Database** 标签
2. 向下滚动到 **Backups**（备份）部分

### 步骤 3: 创建备份
**注意**：备份功能取决于你的订阅计划：
- **Free 计划**：通常不提供自动备份快照
- **Pro 计划及以上**：可以使用 Point-in-Time Recovery (PITR)

#### 如果看到 "Backups" 选项：
1. 点击 **Create backup** 或 **Take snapshot**
2. 输入备份名称（例如：`pre-uuid-migration-2024-01-XX`）
3. 等待备份完成（通常几分钟）

#### 如果没有备份选项（Free 计划）：
使用下面的**方法 2**（SQL 导出）进行手动备份。

---

## 方法 2: SQL 导出备份（推荐，适用于所有计划）

### 步骤 1: 打开 SQL Editor
1. 在 Supabase Dashboard 中，点击左侧菜单的 **SQL Editor**
2. 点击 **New query**（新建查询）

### 步骤 2: 执行备份脚本
复制并执行以下 SQL 脚本：

```sql
-- ============================================
-- 完整数据库备份脚本
-- ============================================

-- 1. 备份 auth_users 表
CREATE TABLE IF NOT EXISTS auth_users_backup_manual AS 
SELECT * FROM auth_users;

-- 2. 备份 auth_accounts 表
CREATE TABLE IF NOT EXISTS auth_accounts_backup_manual AS 
SELECT * FROM auth_accounts;

-- 3. 备份 auth_sessions 表（如果存在）
CREATE TABLE IF NOT EXISTS auth_sessions_backup_manual AS 
SELECT * FROM auth_sessions;

-- 4. 备份其他相关表（根据你的项目调整）
-- CREATE TABLE IF NOT EXISTS wear_history_backup_manual AS 
-- SELECT * FROM wear_history;

-- 5. 验证备份
SELECT 
    'auth_users' as table_name,
    COUNT(*) as backup_count,
    (SELECT COUNT(*) FROM auth_users) as original_count
FROM auth_users_backup_manual
UNION ALL
SELECT 
    'auth_accounts',
    COUNT(*),
    (SELECT COUNT(*) FROM auth_accounts)
FROM auth_accounts_backup_manual;
```

### 步骤 3: 验证备份
执行验证查询，确认备份记录数与原表一致。

### 步骤 4: 导出备份（可选）
如果需要下载备份文件：

1. 在 SQL Editor 中执行：
```sql
-- 导出 auth_users 备份为 CSV（在结果中右键下载）
SELECT * FROM auth_users_backup_manual;
```

2. 或者使用 Supabase CLI（见方法 4）

---

## 方法 3: Point-in-Time Recovery (PITR)

**仅适用于 Pro 计划及以上**

### 步骤 1: 启用 PITR
1. 进入 **Settings** → **Database**
2. 找到 **Point-in-Time Recovery** 部分
3. 如果未启用，点击 **Enable PITR**

### 步骤 2: 创建恢复点
PITR 会自动创建恢复点，你可以：
1. 在 **Database** → **Backups** 中查看所有恢复点
2. 选择特定时间点进行恢复

### 步骤 3: 恢复到备份点
如果需要恢复：
1. 进入 **Database** → **Backups**
2. 选择要恢复的时间点
3. 点击 **Restore**（恢复）

**⚠️ 警告**：恢复操作会覆盖当前数据库！

---

## 方法 4: 命令行备份（使用 Supabase CLI）

### 步骤 1: 安装 Supabase CLI
```bash
# Windows (使用 PowerShell)
npm install -g supabase

# 或使用 Scoop
scoop bucket add supabase https://github.com/supabase/scoop-bucket.git
scoop install supabase
```

### 步骤 2: 登录 Supabase
```bash
supabase login
```

### 步骤 3: 链接项目
```bash
cd apps/web
supabase link --project-ref YOUR_PROJECT_REF
```

### 步骤 4: 导出数据库
```bash
# 导出完整数据库结构
supabase db dump -f backup_schema.sql

# 导出数据
supabase db dump --data-only -f backup_data.sql

# 导出特定表
supabase db dump --table auth_users --table auth_accounts -f backup_auth.sql
```

### 步骤 5: 恢复备份
```bash
# 恢复数据库
supabase db reset --db-url postgresql://... < backup_schema.sql
```

---

## 📝 推荐备份流程（迁移前）

### 完整备份清单

在执行 UUID 迁移前，建议按以下顺序备份：

```sql
-- ============================================
-- 迁移前完整备份脚本
-- ============================================

-- 1. 创建备份表（带时间戳）
DO $$
DECLARE
    backup_suffix text := to_char(now(), 'YYYYMMDD_HH24MISS');
BEGIN
    EXECUTE format('CREATE TABLE auth_users_backup_%s AS SELECT * FROM auth_users', backup_suffix);
    EXECUTE format('CREATE TABLE auth_accounts_backup_%s AS SELECT * FROM auth_accounts', backup_suffix);
    
    RAISE NOTICE '✅ 备份完成，后缀: %', backup_suffix;
END $$;

-- 2. 验证备份
SELECT 
    'auth_users' as table_name,
    COUNT(*) as records
FROM auth_users
UNION ALL
SELECT 
    'auth_accounts',
    COUNT(*)
FROM auth_accounts;

-- 3. 列出所有备份表
SELECT 
    table_name,
    (SELECT COUNT(*) FROM information_schema.tables t2 
     WHERE t2.table_name = t1.table_name) as exists
FROM information_schema.tables t1
WHERE table_name LIKE 'auth_%_backup%'
ORDER BY table_name;
```

---

## 🔄 恢复备份

### 如果迁移失败，恢复数据：

```sql
-- ============================================
-- 恢复备份脚本
-- ============================================

-- 1. 删除当前表数据（谨慎！）
TRUNCATE TABLE auth_users CASCADE;
TRUNCATE TABLE auth_accounts CASCADE;

-- 2. 从备份恢复
INSERT INTO auth_users 
SELECT * FROM auth_users_backup_manual;

INSERT INTO auth_accounts 
SELECT * FROM auth_accounts_backup_manual;

-- 3. 验证恢复
SELECT COUNT(*) FROM auth_users;
SELECT COUNT(*) FROM auth_accounts;
```

---

## ⚠️ 重要提示

1. **备份频率**：在执行任何结构变更前，务必创建备份
2. **备份验证**：备份后立即验证记录数是否一致
3. **备份保留**：建议保留多个时间点的备份
4. **测试恢复**：在测试环境先验证恢复流程
5. **备份位置**：备份表会占用数据库空间，迁移成功后可以删除

---

## 📞 需要帮助？

如果遇到备份问题：
1. 检查 Supabase Dashboard 的 **Database** → **Backups** 页面
2. 查看 Supabase 文档：[Database Backups](https://supabase.com/docs/guides/platform/backups)
3. 联系 Supabase 支持（Pro 计划用户）
