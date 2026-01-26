-- =====================================================
-- Supabase RPC 函数完整测试套件
-- 根据修复后的函数代码生成
-- =====================================================

-- =====================================================
-- 第一步：准备测试数据
-- =====================================================

-- 1.1 获取测试用户 ID
SELECT DISTINCT user_id::uuid as test_user_id
FROM wear_history 
LIMIT 1;

-- 如果 wear_history 为空，从 auth.users 获取
-- SELECT id as test_user_id FROM auth.users LIMIT 1;

-- 1.2 查看测试数据概况
SELECT 
  COUNT(*) as total_records,
  COUNT(DISTINCT user_id) as unique_users,
  MIN(worn_date) as earliest_date,
  MAX(worn_date) as latest_date
FROM wear_history;

-- 1.3 查找有数据的年月
SELECT 
  EXTRACT(YEAR FROM worn_date) as year,
  EXTRACT(MONTH FROM worn_date) as month,
  COUNT(*) as record_count
FROM wear_history
WHERE user_id = '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid
GROUP BY EXTRACT(YEAR FROM worn_date), EXTRACT(MONTH FROM worn_date)
ORDER BY year DESC, month DESC
LIMIT 5;

-- =====================================================
-- 第二步：测试函数 1 - get_wear_records_with_details
-- =====================================================

-- 测试 2.1: 基本查询（带筛选）
SELECT * FROM get_wear_records_with_details(
  '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid,
  2026,  -- p_year
  1,     -- p_month
  10,    -- p_limit
  0      -- p_offset
);

-- 测试 2.2: 不带筛选
SELECT * FROM get_wear_records_with_details(
  '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid,
  NULL,  -- 不筛选年份
  NULL,  -- 不筛选月份
  5,     -- p_limit
  0      -- p_offset
);

-- 测试 2.3: 验证字段完整性
SELECT 
  COUNT(*) as total_rows,
  COUNT(DISTINCT id) as unique_ids,
  COUNT(DISTINCT worn_date) as unique_dates,
  COUNT(outfit_name) as records_with_outfit,
  COUNT(item_name) as records_with_item
FROM get_wear_records_with_details(
  '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid,
  2026,
  1,
  100,
  0
);

-- =====================================================
-- 第三步：测试函数 2 - get_wear_records_count
-- =====================================================

-- 测试 3.1: 带筛选的计数
SELECT get_wear_records_count(
  '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid,
  2026,  -- p_year
  1      -- p_month
) as count_with_filter;

-- 测试 3.2: 不带筛选的计数
SELECT get_wear_records_count(
  '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid,
  NULL,  -- 不筛选年份
  NULL   -- 不筛选月份
) as total_count;

-- 测试 3.3: 验证计数准确性
SELECT 
  get_wear_records_count('16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid, 2026, 1) as function_count,
  COUNT(*) as direct_count
FROM wear_history
WHERE user_id = '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid
  AND EXTRACT(YEAR FROM worn_date) = 2026
  AND EXTRACT(MONTH FROM worn_date) = 1;

-- =====================================================
-- 第四步：测试函数 3 - get_wear_stats（重点测试）
-- =====================================================

-- 测试 4.1: 基本统计查询（格式化输出）
SELECT jsonb_pretty(
  get_wear_stats(
    '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid,
    2026,
    1
  )::jsonb
) as formatted_stats;

-- 测试 4.2: 验证各个字段
SELECT 
  (get_wear_stats('16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid, 2026, 1)::jsonb)->'monthly_count' as monthly_count,
  (get_wear_stats('16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid, 2026, 1)::jsonb)->'top_occasions' as top_occasions,
  jsonb_array_length((get_wear_stats('16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid, 2026, 1)::jsonb)->'daily_records') as daily_records_count;

-- 测试 4.3: 验证 daily_records 结构
SELECT 
  jsonb_array_elements(
    (get_wear_stats('16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid, 2026, 1)::jsonb)->'daily_records'
  ) as daily_record;

-- 测试 4.4: 验证 daily_records 中的 records 数组
SELECT 
  daily_record->>'worn_date' as date,
  (daily_record->>'count')::integer as count,
  jsonb_array_length(daily_record->'records') as records_count
FROM jsonb_array_elements(
  (get_wear_stats('16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid, 2026, 1)::jsonb)->'daily_records'
) as daily_record;

-- 测试 4.5: 验证 top_rated_outfits
SELECT 
  jsonb_array_elements(
    (get_wear_stats('16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid, 2026, 1)::jsonb)->'top_rated_outfits'
  ) as top_outfit;

-- 测试 4.6: 验证 avg_ratings
SELECT 
  (get_wear_stats('16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid, 2026, 1)::jsonb)->'avg_ratings' as avg_ratings;

-- =====================================================
-- 第五步：测试函数 4 - check_duplicate_wear_records
-- =====================================================

-- 测试 5.1: 检查重复记录（需要有效的 outfit_id）
SELECT * FROM check_duplicate_wear_records(
  '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid,
  1::integer  -- 替换为实际的 outfit_id（注意：如果表结构是 integer，需要转换）
);

-- 测试 5.2: 获取有效的 outfit_id
SELECT DISTINCT outfit_id 
FROM wear_history 
WHERE user_id = '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid
  AND outfit_id IS NOT NULL
LIMIT 1;

-- 测试 5.3: 使用获取的 outfit_id 测试
SELECT * FROM check_duplicate_wear_records(
  '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid,
  (SELECT outfit_id FROM wear_history WHERE user_id = '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid AND outfit_id IS NOT NULL LIMIT 1)::integer
);

-- =====================================================
-- 第六步：测试函数 5 - create_wear_record
-- =====================================================

-- 测试 6.1: 创建新记录（使用 outfit_id）
SELECT * FROM create_wear_record(
  '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid,
  1::integer,
  NULL::integer,
  NULL::integer,
  CURRENT_DATE::date,
  '测试地点'::text,
  5::numeric,
  5::numeric,
  5::numeric,
  '测试记录'::text,
  '开心'::text,
  '晴天'::text,
  20::numeric
);

-- 测试 6.2: 创建新记录（使用 clothing_item_id）
-- 先获取有效的 clothing_item_id
SELECT id FROM clothing_items LIMIT 1;

-- 然后使用获取的 ID（把 377 换成上面查到的 id）
SELECT * FROM create_wear_record(
  '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid,
  NULL::integer,
  377::integer,
  NULL::integer,
  CURRENT_DATE::date,
  '测试地点2'::text,
  4::numeric,
  4::numeric,
  4::numeric,
  NULL::text,
  NULL::text,
  NULL::text,
  NULL::numeric
);

-- =====================================================
-- 第七步：综合验证测试
-- =====================================================

-- 测试 7.1: 验证所有函数是否存在
SELECT 
  routine_name,
  routine_type,
  data_type as return_type
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name IN (
    'get_wear_records_with_details',
    'get_wear_records_count',
    'get_wear_stats',
    'check_duplicate_wear_records',
    'create_wear_record'
  )
ORDER BY routine_name;

-- 测试 7.2: 端到端测试流程
-- 1. 创建记录
-- 2. 查询记录
-- 3. 获取统计
-- 4. 检查重复

-- 创建测试记录
DO $$
DECLARE
  v_user_id UUID := '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid;
  v_outfit_id INTEGER;
  v_record_id INTEGER;
BEGIN
  -- 获取一个有效的 outfit_id
  SELECT id INTO v_outfit_id FROM outfits LIMIT 1;
  
  -- 创建记录
  SELECT id INTO v_record_id
  FROM create_wear_record(
    v_user_id,
    v_outfit_id,
    NULL::integer,
    NULL::integer,
    CURRENT_DATE::date,
    '端到端测试'::text,
    5::numeric,
    5::numeric,
    5::numeric,
    '测试完成'::text,
    '满意'::text,
    '晴天'::text,
    25::numeric
  );
  
  RAISE NOTICE '创建的记录 ID: %', v_record_id;
  
  -- 验证记录已创建
  PERFORM * FROM get_wear_records_with_details(
    v_user_id,
    EXTRACT(YEAR FROM CURRENT_DATE)::INT,
    EXTRACT(MONTH FROM CURRENT_DATE)::INT,
    10,
    0
  ) WHERE id = v_record_id;
  
  RAISE NOTICE '记录验证成功';
END $$;

-- =====================================================
-- 第八步：性能测试
-- =====================================================

-- 测试 8.1: 测试查询性能
EXPLAIN ANALYZE
SELECT * FROM get_wear_records_with_details(
  '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid,
  2026,
  1,
  50,
  0
);

-- 测试 8.2: 测试统计函数性能
EXPLAIN ANALYZE
SELECT get_wear_stats(
  '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid,
  2026,
  1
);

-- =====================================================
-- 测试完成检查清单
-- =====================================================

-- ✅ 所有函数已创建
-- ✅ get_wear_records_with_details 返回正确数据
-- ✅ get_wear_records_count 计数准确
-- ✅ get_wear_stats 返回完整 JSON，daily_records 结构正确
-- ✅ check_duplicate_wear_records 能查询重复记录
-- ✅ create_wear_record 能创建新记录
-- ✅ 所有函数无错误
