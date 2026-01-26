-- =====================================================
-- 快速测试脚本 - 一键测试所有 RPC 函数
-- 使用方法：在 Supabase SQL Editor 中执行
-- =====================================================

-- 测试参数（根据实际情况修改以下值）
-- 测试用户 ID
-- 测试年份
-- 测试月份

-- =====================================================
-- 1. 验证所有函数已创建
-- =====================================================
SELECT 
  routine_name,
  CASE 
    WHEN routine_name = 'get_wear_records_with_details' THEN '✅ 获取记录列表'
    WHEN routine_name = 'get_wear_records_count' THEN '✅ 获取记录总数'
    WHEN routine_name = 'get_wear_stats' THEN '✅ 获取统计数据'
    WHEN routine_name = 'check_duplicate_wear_records' THEN '✅ 检查重复记录'
    WHEN routine_name = 'create_wear_record' THEN '✅ 创建记录'
    ELSE '❓ 未知函数'
  END as description,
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

-- =====================================================
-- 2. 测试 get_wear_records_with_details
-- =====================================================
SELECT '测试 1: get_wear_records_with_details' as test_name;
SELECT * FROM get_wear_records_with_details(
  '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid,
  2026,
  1,
  5,
  0
);

-- =====================================================
-- 3. 测试 get_wear_records_count
-- =====================================================
SELECT '测试 2: get_wear_records_count' as test_name;
SELECT get_wear_records_count(
  '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid,
  2026,
  1
) as total_count;

-- =====================================================
-- 4. 测试 get_wear_stats（格式化输出）
-- =====================================================
SELECT '测试 3: get_wear_stats' as test_name;
SELECT jsonb_pretty(
  get_wear_stats(
    '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid,
    2026,
    1
  )::jsonb
) as formatted_stats;

-- =====================================================
-- 5. 测试 check_duplicate_wear_records
-- =====================================================
-- 先获取有效的 outfit_id
SELECT '测试 4: check_duplicate_wear_records' as test_name;
SELECT * FROM check_duplicate_wear_records(
  '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid,
  (SELECT outfit_id FROM wear_history WHERE user_id = '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid AND outfit_id IS NOT NULL LIMIT 1)::integer
);

-- =====================================================
-- 6. 测试 create_wear_record（可选，会创建新记录）
-- =====================================================
-- 取消注释以测试创建功能
-- SELECT '测试 5: create_wear_record' as test_name;
-- SELECT * FROM create_wear_record(
--   '16ebb72c-c90e-4227-9fe0-adc458d2872f'::uuid,
--   (SELECT id FROM outfits LIMIT 1)::integer,
--   NULL,
--   NULL,
--   CURRENT_DATE,
--   '测试地点',
--   5,
--   5,
--   5,
--   '测试记录',
--   '开心',
--   '晴天',
--   20
-- );

-- =====================================================
-- 测试完成
-- =====================================================
SELECT '✅ 所有测试完成！' as status;
