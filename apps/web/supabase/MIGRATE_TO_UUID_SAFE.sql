-- ============================================
-- 安全迁移：将 auth_users.id 从 integer 迁移到 UUID
-- 此版本更保守，分步执行，每步可单独验证
-- ============================================

-- ========== 步骤 1: 备份数据 ==========
CREATE TABLE IF NOT EXISTS auth_users_backup AS SELECT * FROM auth_users;
CREATE TABLE IF NOT EXISTS auth_accounts_backup AS SELECT * FROM auth_accounts;

-- 验证备份
SELECT 
    'auth_users 备份' as table_name,
    COUNT(*) as record_count
FROM auth_users_backup
UNION ALL
SELECT 
    'auth_accounts 备份',
    COUNT(*)
FROM auth_accounts_backup;

-- ========== 步骤 2: 检查当前状态 ==========
SELECT 
    column_name,
    data_type,
    column_default,
    is_nullable
FROM information_schema.columns
WHERE table_name = 'auth_users' 
    AND column_name = 'id';

-- ========== 步骤 3: 删除默认值 ==========
-- 执行此步骤以解决 "default cannot be cast" 错误
ALTER TABLE auth_users ALTER COLUMN id DROP DEFAULT;

-- 验证默认值已删除
SELECT 
    column_name,
    column_default
FROM information_schema.columns
WHERE table_name = 'auth_users' 
    AND column_name = 'id';

-- ========== 步骤 4: 创建临时 UUID 列 ==========
ALTER TABLE auth_users ADD COLUMN IF NOT EXISTS id_uuid uuid;

-- ========== 步骤 5: 为现有记录生成 UUID ==========
UPDATE auth_users 
SET id_uuid = gen_random_uuid() 
WHERE id_uuid IS NULL;

-- 验证 UUID 生成
SELECT 
    id as old_id,
    id_uuid as new_uuid,
    email
FROM auth_users
LIMIT 5;

-- ========== 步骤 6: 检查并删除所有外键约束 ==========
-- 首先检查所有指向 auth_users.id 的外键约束
SELECT 
    conname as constraint_name,
    conrelid::regclass as table_name,
    confrelid::regclass as referenced_table
FROM pg_constraint
WHERE confrelid = 'auth_users'::regclass
    AND contype = 'f';

-- 删除所有指向 auth_users.id 的外键约束
DO $$
DECLARE
    fk_record record;
BEGIN
    -- 查找所有外键约束
    FOR fk_record IN
        SELECT conname, conrelid::regclass as table_name
        FROM pg_constraint
        WHERE confrelid = 'auth_users'::regclass
            AND contype = 'f'
    LOOP
        EXECUTE format('ALTER TABLE %I DROP CONSTRAINT IF EXISTS %I', fk_record.table_name, fk_record.conname);
        RAISE NOTICE '✅ 已删除外键约束: % (表: %)', fk_record.conname, fk_record.table_name;
    END LOOP;
    
    IF NOT FOUND THEN
        RAISE NOTICE 'ℹ️  未找到外键约束';
    END IF;
END $$;

-- ========== 步骤 7: 检查并修改 auth_accounts.userId 类型 ==========
-- 首先检查 userId 的类型
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_name = 'auth_accounts' 
    AND column_name = 'userId';

-- 如果 userId 是 integer 类型，先创建临时 uuid 列，更新值，然后替换
DO $$
BEGIN
    -- 检查当前类型
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'auth_accounts' 
            AND column_name = 'userId'
            AND data_type = 'integer'
    ) THEN
        -- 步骤 1: 创建临时 uuid 列
        ALTER TABLE auth_accounts ADD COLUMN IF NOT EXISTS userId_uuid uuid;
        
        -- 步骤 2: 将 integer userId 映射到对应的 UUID（通过匹配 auth_users）
        UPDATE auth_accounts a
        SET userId_uuid = u.id_uuid
        FROM auth_users u
        WHERE a."userId" = u.id;
        
        -- 步骤 3: 删除旧列并重命名
        ALTER TABLE auth_accounts DROP COLUMN "userId";
        ALTER TABLE auth_accounts RENAME COLUMN userId_uuid TO "userId";
        
        RAISE NOTICE '✅ 已将 auth_accounts.userId 从 integer 改为 uuid';
    ELSIF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'auth_accounts' 
            AND column_name = 'userId'
            AND data_type = 'text'
    ) THEN
        -- 如果已经是 text，先更新值（匹配到 UUID），然后转换类型
        UPDATE auth_accounts a
        SET "userId" = u.id_uuid::text
        FROM auth_users u
        WHERE a."userId" = u.id::text;
        
        -- 转换为 uuid
        ALTER TABLE auth_accounts ALTER COLUMN "userId" TYPE uuid USING "userId"::uuid;
        RAISE NOTICE '✅ 已将 auth_accounts.userId 从 text 改为 uuid';
    ELSIF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'auth_accounts' 
            AND column_name = 'userId'
            AND data_type = 'uuid'
    ) THEN
        RAISE NOTICE 'ℹ️  auth_accounts.userId 已经是 uuid 类型';
    ELSE
        RAISE WARNING '⚠️  无法确定 auth_accounts.userId 的类型';
    END IF;
END $$;

-- ========== 步骤 8: 检查并修改 auth_sessions.userId 类型（如果表存在） ==========
-- 首先检查 auth_sessions 表是否存在
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'auth_sessions') THEN
        -- 检查 userId 的类型
        IF EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name = 'auth_sessions' 
                AND column_name = 'userId'
                AND data_type = 'integer'
        ) THEN
            -- 创建临时 uuid 列
            ALTER TABLE auth_sessions ADD COLUMN IF NOT EXISTS userId_uuid uuid;
            
            -- 将 integer userId 映射到对应的 UUID
            UPDATE auth_sessions a
            SET userId_uuid = u.id_uuid
            FROM auth_users u
            WHERE a."userId" = u.id;
            
            -- 删除旧列并重命名
            ALTER TABLE auth_sessions DROP COLUMN "userId";
            ALTER TABLE auth_sessions RENAME COLUMN userId_uuid TO "userId";
            
            RAISE NOTICE '✅ 已将 auth_sessions.userId 从 integer 改为 uuid';
        ELSIF EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name = 'auth_sessions' 
                AND column_name = 'userId'
                AND data_type = 'text'
        ) THEN
            -- 如果已经是 text，先更新值，然后转换类型
            UPDATE auth_sessions a
            SET "userId" = u.id_uuid::text
            FROM auth_users u
            WHERE a."userId" = u.id::text;
            
            ALTER TABLE auth_sessions ALTER COLUMN "userId" TYPE uuid USING "userId"::uuid;
            RAISE NOTICE '✅ 已将 auth_sessions.userId 从 text 改为 uuid';
        ELSIF EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name = 'auth_sessions' 
                AND column_name = 'userId'
                AND data_type = 'uuid'
        ) THEN
            RAISE NOTICE 'ℹ️  auth_sessions.userId 已经是 uuid 类型';
        END IF;
    ELSE
        RAISE NOTICE 'ℹ️  auth_sessions 表不存在，跳过';
    END IF;
END $$;

-- ========== 步骤 9: 验证 auth_accounts 和 auth_sessions 的 userId 已正确更新 ==========
-- 检查是否有未匹配的记录
SELECT 
    COUNT(*) as unmatched_accounts
FROM auth_accounts a
LEFT JOIN auth_users u ON a."userId" = u.id_uuid
WHERE u.id_uuid IS NULL;

-- 验证更新
SELECT 
    a."userId" as account_user_id,
    u.id_uuid as user_uuid,
    a.provider
FROM auth_accounts a
JOIN auth_users u ON a."userId" = u.id_uuid
LIMIT 5;

-- ========== 步骤 10: 删除旧 id 列 ==========
-- ⚠️ 警告：执行此步骤前，请确认步骤 6 已成功
ALTER TABLE auth_users DROP COLUMN IF EXISTS id;

-- ========== 步骤 11: 重命名 UUID 列为 id ==========
ALTER TABLE auth_users RENAME COLUMN id_uuid TO id;

-- ========== 步骤 12: 设置约束和重新创建外键 ==========
ALTER TABLE auth_users 
    ALTER COLUMN id SET NOT NULL;

-- 如果 id 不是主键，添加主键约束
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'auth_users_pkey'
    ) THEN
        ALTER TABLE auth_users ADD PRIMARY KEY (id);
    END IF;
END $$;

-- 重新创建所有外键约束（指向 UUID 类型的 id）
DO $$
BEGIN
    -- 重新创建 auth_accounts 的外键约束
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'auth_accounts'::regclass
            AND contype = 'f'
            AND confrelid = 'auth_users'::regclass
    ) THEN
        ALTER TABLE auth_accounts 
        ADD CONSTRAINT auth_accounts_userId_fkey 
        FOREIGN KEY ("userId") 
        REFERENCES auth_users(id) 
        ON DELETE CASCADE;
        RAISE NOTICE '✅ 已重新创建外键约束: auth_accounts_userId_fkey';
    END IF;
    
    -- 重新创建 auth_sessions 的外键约束（如果表存在）
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'auth_sessions') THEN
        IF NOT EXISTS (
            SELECT 1 FROM pg_constraint
            WHERE conrelid = 'auth_sessions'::regclass
                AND contype = 'f'
                AND confrelid = 'auth_users'::regclass
        ) THEN
            ALTER TABLE auth_sessions 
            ADD CONSTRAINT auth_sessions_userId_fkey 
            FOREIGN KEY ("userId") 
            REFERENCES auth_users(id) 
            ON DELETE CASCADE;
            RAISE NOTICE '✅ 已重新创建外键约束: auth_sessions_userId_fkey';
        END IF;
    END IF;
END $$;

-- ========== 步骤 13: 最终验证 ==========
SELECT 
    '迁移后状态' as status,
    column_name,
    data_type,
    column_default
FROM information_schema.columns
WHERE table_name = 'auth_users' 
    AND column_name = 'id';

-- 检查数据完整性
SELECT 
    COUNT(*) as total_users,
    COUNT(DISTINCT id) as unique_ids
FROM auth_users;

-- 检查关联完整性
SELECT 
    COUNT(*) as total_accounts,
    COUNT(CASE WHEN u.id IS NOT NULL THEN 1 END) as linked_accounts
FROM auth_accounts a
LEFT JOIN auth_users u ON a."userId" = u.id;
