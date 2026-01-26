-- ============================================
-- 将 auth_users.id 从 integer 迁移到 UUID
-- ============================================

-- 步骤 1: 备份现有数据
CREATE TABLE IF NOT EXISTS auth_users_backup AS SELECT * FROM auth_users;
CREATE TABLE IF NOT EXISTS auth_accounts_backup AS SELECT * FROM auth_accounts;

-- 步骤 2: 检查当前表结构
DO $$
DECLARE
    id_type text;
    default_val text;
BEGIN
    SELECT data_type INTO id_type
    FROM information_schema.columns
    WHERE table_name = 'auth_users' AND column_name = 'id';
    
    SELECT column_default INTO default_val
    FROM information_schema.columns
    WHERE table_name = 'auth_users' AND column_name = 'id';
    
    RAISE NOTICE '当前 id 类型: %, 默认值: %', id_type, default_val;
END $$;

-- 步骤 3: 删除 id 列的默认值（如果存在）
ALTER TABLE auth_users ALTER COLUMN id DROP DEFAULT;

-- 步骤 4: 删除相关的序列（如果存在）
DO $$
DECLARE
    seq_name text;
BEGIN
    -- 查找可能的序列名称
    SELECT pg_get_serial_sequence('auth_users', 'id') INTO seq_name;
    IF seq_name IS NOT NULL THEN
        RAISE NOTICE '找到序列: %', seq_name;
        -- 注意：序列会在步骤5中自动删除，但我们可以显式删除
        -- DROP SEQUENCE IF EXISTS seq_name;
    END IF;
END $$;

-- 步骤 5: 创建临时 UUID 列
ALTER TABLE auth_users ADD COLUMN IF NOT EXISTS id_new uuid;

-- 步骤 6: 为现有记录生成 UUID
UPDATE auth_users SET id_new = gen_random_uuid() WHERE id_new IS NULL;

-- 步骤 7: 删除所有指向 auth_users.id 的外键约束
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
END $$;

-- 步骤 8: 修改 auth_accounts.userId 类型（从 integer 改为 uuid）
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'auth_accounts' 
            AND column_name = 'userId'
            AND data_type = 'integer'
    ) THEN
        -- 步骤 1: 创建临时 uuid 列
        ALTER TABLE auth_accounts ADD COLUMN IF NOT EXISTS userId_uuid uuid;
        
        -- 步骤 2: 将 integer userId 映射到对应的 UUID
        UPDATE auth_accounts a
        SET userId_uuid = u.id_new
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
        -- 如果已经是 text，先更新值，然后转换类型
        UPDATE auth_accounts a
        SET "userId" = u.id_new::text
        FROM auth_users u
        WHERE a."userId" = u.id::text;
        
        ALTER TABLE auth_accounts ALTER COLUMN "userId" TYPE uuid USING "userId"::uuid;
        RAISE NOTICE '✅ 已将 auth_accounts.userId 从 text 改为 uuid';
    END IF;
END $$;

-- 步骤 9: 修改 auth_sessions.userId 类型（如果表存在）
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'auth_sessions') THEN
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
            SET userId_uuid = u.id_new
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
            SET "userId" = u.id_new::text
            FROM auth_users u
            WHERE a."userId" = u.id::text;
            
            ALTER TABLE auth_sessions ALTER COLUMN "userId" TYPE uuid USING "userId"::uuid;
            RAISE NOTICE '✅ 已将 auth_sessions.userId 从 text 改为 uuid';
        END IF;
    END IF;
END $$;

-- 步骤 10: 删除旧的 id 列
ALTER TABLE auth_users DROP COLUMN IF EXISTS id;

-- 步骤 11: 重命名新列为 id
ALTER TABLE auth_users RENAME COLUMN id_new TO id;

-- 步骤 12: 设置 id 列为主键和 NOT NULL
ALTER TABLE auth_users 
    ALTER COLUMN id SET NOT NULL,
    ADD PRIMARY KEY (id);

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

-- 步骤 13: 设置默认值为 gen_random_uuid()（可选，因为我们在代码中显式提供 UUID）
-- ALTER TABLE auth_users ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- 步骤 14: 验证迁移结果
DO $$
DECLARE
    id_type text;
    user_count integer;
    account_count integer;
BEGIN
    SELECT data_type INTO id_type
    FROM information_schema.columns
    WHERE table_name = 'auth_users' AND column_name = 'id';
    
    SELECT COUNT(*) INTO user_count FROM auth_users;
    SELECT COUNT(*) INTO account_count FROM auth_accounts;
    
    RAISE NOTICE '✅ 迁移完成！';
    RAISE NOTICE '   id 类型: %', id_type;
    RAISE NOTICE '   用户数: %', user_count;
    RAISE NOTICE '   账户数: %', account_count;
END $$;

-- 步骤 15: 显示迁移后的示例数据
SELECT 
    u.id as user_id,
    u.email,
    u.name,
    a."userId" as account_user_id,
    a.provider
FROM auth_users u
LEFT JOIN auth_accounts a ON a."userId" = u.id
LIMIT 5;
