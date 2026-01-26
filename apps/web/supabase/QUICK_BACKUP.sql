-- ============================================
-- 快速备份脚本 - 迁移前执行
-- ============================================
-- 用途：在执行 UUID 迁移前创建完整备份
-- 执行位置：Supabase SQL Editor
-- ============================================

-- 步骤 1: 创建带时间戳的备份表
DO $$
DECLARE
    backup_suffix text := to_char(now(), 'YYYYMMDD_HH24MISS');
    backup_users text := 'auth_users_backup_' || backup_suffix;
    backup_accounts text := 'auth_accounts_backup_' || backup_suffix;
    backup_sessions text := 'auth_sessions_backup_' || backup_suffix;
BEGIN
    -- 备份 auth_users
    EXECUTE format('DROP TABLE IF EXISTS %I CASCADE', backup_users);
    EXECUTE format('CREATE TABLE %I AS SELECT * FROM auth_users', backup_users);
    
    -- 备份 auth_accounts
    EXECUTE format('DROP TABLE IF EXISTS %I CASCADE', backup_accounts);
    EXECUTE format('CREATE TABLE %I AS SELECT * FROM auth_accounts', backup_accounts);
    
    -- 备份 auth_sessions（如果存在）
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'auth_sessions') THEN
        EXECUTE format('DROP TABLE IF EXISTS %I CASCADE', backup_sessions);
        EXECUTE format('CREATE TABLE %I AS SELECT * FROM auth_sessions', backup_sessions);
    END IF;
    
    RAISE NOTICE '✅ 备份完成！';
    RAISE NOTICE '   备份表后缀: %', backup_suffix;
    RAISE NOTICE '   auth_users 备份: %', backup_users;
    RAISE NOTICE '   auth_accounts 备份: %', backup_accounts;
END $$;

-- 步骤 2: 验证备份完整性
SELECT 
    'auth_users' as table_name,
    (SELECT COUNT(*) FROM auth_users) as original_count,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM information_schema.tables 
            WHERE table_name LIKE 'auth_users_backup%'
        ) THEN 1 
        ELSE 0 
    END as backup_exists
UNION ALL
SELECT 
    'auth_accounts',
    (SELECT COUNT(*) FROM auth_accounts),
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM information_schema.tables 
            WHERE table_name LIKE 'auth_accounts_backup%'
        ) THEN 1 
        ELSE 0 
    END;

-- 步骤 3: 显示备份表信息
SELECT 
    table_name,
    (SELECT COUNT(*) 
     FROM information_schema.columns 
     WHERE table_name = t.table_name) as column_count
FROM information_schema.tables t
WHERE table_name LIKE 'auth_%_backup%'
ORDER BY table_name DESC
LIMIT 5;

-- 步骤 4: 比较原表和备份表的记录数
DO $$
DECLARE
    backup_users_name text;
    original_count integer;
    backup_count integer;
BEGIN
    -- 获取最新的备份表名
    SELECT table_name INTO backup_users_name
    FROM information_schema.tables
    WHERE table_name LIKE 'auth_users_backup%'
    ORDER BY table_name DESC
    LIMIT 1;
    
    IF backup_users_name IS NOT NULL THEN
        -- 获取原表记录数
        SELECT COUNT(*) INTO original_count FROM auth_users;
        
        -- 获取备份表记录数
        EXECUTE format('SELECT COUNT(*) FROM %I', backup_users_name) INTO backup_count;
        
        RAISE NOTICE '📊 记录数对比:';
        RAISE NOTICE '   原表 (auth_users): % 条', original_count;
        RAISE NOTICE '   备份表 (%): % 条', backup_users_name, backup_count;
        
        IF original_count = backup_count THEN
            RAISE NOTICE '✅ 备份验证成功！记录数一致。';
        ELSE
            RAISE WARNING '⚠️ 警告：备份记录数不一致！';
        END IF;
    END IF;
END $$;

-- ============================================
-- 备份完成提示
-- ============================================
SELECT 
    '✅ 备份完成！' as status,
    '现在可以安全执行 UUID 迁移脚本' as next_step,
    '备份表已创建，可在需要时恢复' as note;
