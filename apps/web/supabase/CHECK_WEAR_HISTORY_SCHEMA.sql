-- ============================================
-- 检查 wear_history 表结构
-- ============================================
-- 用途：诊断列名不匹配问题
-- 执行位置：Supabase SQL Editor
-- ============================================

-- 步骤 1: 检查表是否存在
SELECT 
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM information_schema.tables 
            WHERE table_name = 'wear_history'
        ) THEN '✅ 表存在'
        ELSE '❌ 表不存在'
    END as table_status;

-- 步骤 2: 列出所有列及其类型
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default,
    ordinal_position
FROM information_schema.columns
WHERE table_name = 'wear_history'
ORDER BY ordinal_position;

-- 步骤 3: 检查日期相关列
SELECT 
    column_name,
    data_type
FROM information_schema.columns
WHERE table_name = 'wear_history'
    AND (
        column_name LIKE '%date%' 
        OR column_name LIKE '%Date%'
        OR data_type = 'date'
        OR data_type = 'timestamp'
    )
ORDER BY column_name;

-- 步骤 4: 检查所有列名（用于对比）
SELECT 
    string_agg(column_name, ', ' ORDER BY ordinal_position) as all_columns
FROM information_schema.columns
WHERE table_name = 'wear_history';

-- 步骤 5: 检查主键和约束
SELECT 
    conname as constraint_name,
    contype as constraint_type,
    pg_get_constraintdef(oid) as constraint_definition
FROM pg_constraint
WHERE conrelid = 'wear_history'::regclass
ORDER BY contype, conname;

-- 步骤 6: 检查外键关系
SELECT 
    tc.constraint_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
    AND tc.table_name = 'wear_history';

-- 步骤 7: 检查示例数据（如果存在）
SELECT 
    COUNT(*) as total_records
FROM wear_history;

-- 如果有数据，显示第一条记录的列名
SELECT 
    *
FROM wear_history
LIMIT 1;
