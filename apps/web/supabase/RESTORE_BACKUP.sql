-- ============================================
-- 恢复备份脚本 - 迁移失败时使用
-- ============================================
-- ⚠️ 警告：此脚本会删除当前数据并恢复备份
-- 仅在迁移失败需要回滚时使用！
-- ============================================

-- 步骤 1: 列出所有可用的备份
SELECT 
    table_name,
    pg_size_pretty(pg_total_relation_size(table_name::regclass)) as size,
    (SELECT COUNT(*) 
     FROM information_schema.columns 
     WHERE table_name = t.table_name) as column_count
FROM information_schema.tables t
WHERE table_name LIKE 'auth_%_backup%'
ORDER BY table_name DESC;

-- 步骤 2: 选择要恢复的备份（手动修改下面的表名）
-- 将 'auth_users_backup_YYYYMMDD_HHMMSS' 替换为实际的备份表名
DO $$
DECLARE
    -- ⚠️ 修改这里：输入你的备份表名
    backup_users_name text := 'auth_users_backup_20240101_120000';  -- 修改为实际备份表名
    backup_accounts_name text := 'auth_accounts_backup_20240101_120000';  -- 修改为实际备份表名
    
    original_count integer;
    backup_count integer;
BEGIN
    -- 检查备份表是否存在
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = backup_users_name) THEN
        RAISE EXCEPTION '备份表不存在: %', backup_users_name;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = backup_accounts_name) THEN
        RAISE EXCEPTION '备份表不存在: %', backup_accounts_name;
    END IF;
    
    -- 获取记录数
    SELECT COUNT(*) INTO original_count FROM auth_users;
    EXECUTE format('SELECT COUNT(*) FROM %I', backup_users_name) INTO backup_count;
    
    RAISE NOTICE '📊 恢复前状态:';
    RAISE NOTICE '   当前 auth_users 记录数: %', original_count;
    RAISE NOTICE '   备份 auth_users 记录数: %', backup_count;
    RAISE NOTICE '';
    RAISE NOTICE '⚠️ 准备恢复备份...';
    RAISE NOTICE '   备份表: %', backup_users_name;
    RAISE NOTICE '   备份表: %', backup_accounts_name;
    
    -- 注意：实际恢复操作在步骤 3 中执行
END $$;

-- ============================================
-- 步骤 3: 执行恢复（取消注释以执行）
-- ============================================
-- ⚠️ 警告：执行前请确认备份表名正确！
-- ⚠️ 警告：此操作会删除当前所有数据！

/*
DO $$
DECLARE
    -- ⚠️ 修改这里：输入你的备份表名
    backup_users_name text := 'auth_users_backup_20240101_120000';
    backup_accounts_name text := 'auth_accounts_backup_20240101_120000';
BEGIN
    -- 1. 删除当前表数据
    RAISE NOTICE '🗑️  删除当前数据...';
    TRUNCATE TABLE auth_users CASCADE;
    TRUNCATE TABLE auth_accounts CASCADE;
    
    -- 2. 从备份恢复
    RAISE NOTICE '📥 恢复 auth_users...';
    EXECUTE format('INSERT INTO auth_users SELECT * FROM %I', backup_users_name);
    
    RAISE NOTICE '📥 恢复 auth_accounts...';
    EXECUTE format('INSERT INTO auth_accounts SELECT * FROM %I', backup_accounts_name);
    
    RAISE NOTICE '✅ 恢复完成！';
END $$;
*/

-- 步骤 4: 验证恢复结果（恢复后执行）
SELECT 
    'auth_users' as table_name,
    COUNT(*) as record_count
FROM auth_users
UNION ALL
SELECT 
    'auth_accounts',
    COUNT(*)
FROM auth_accounts;

-- 步骤 5: 检查数据完整性
SELECT 
    u.id,
    u.email,
    u.name,
    COUNT(a.id) as account_count
FROM auth_users u
LEFT JOIN auth_accounts a ON a."userId" = u.id::text
GROUP BY u.id, u.email, u.name
ORDER BY u.id
LIMIT 10;
