-- =====================================================
-- Supabase RPC 函数模板
-- 用于替换 Neon Database 的复杂 SQL 查询
-- 
-- 使用方法：
-- 1. 在 Supabase Dashboard 中打开 SQL Editor
-- 2. 复制对应的函数 SQL
-- 3. 执行创建函数
-- 4. 更新 API 路由使用 supabaseAdmin.rpc() 调用
-- =====================================================

-- =====================================================
-- 删除旧函数（如果存在）
-- =====================================================
DROP FUNCTION IF EXISTS get_wear_records_with_details(uuid, integer, integer, integer, integer);
DROP FUNCTION IF EXISTS get_wear_records_count(uuid, integer, integer);
DROP FUNCTION IF EXISTS get_wear_stats(uuid, integer, integer);
DROP FUNCTION IF EXISTS check_duplicate_wear_records(uuid, integer);
DROP FUNCTION IF EXISTS create_wear_record(uuid, integer, integer, integer, date, text, numeric, numeric, numeric, text, text, text, numeric, jsonb);
DROP FUNCTION IF EXISTS create_wear_record(uuid, integer, integer, integer, date, text, numeric, numeric, numeric, text, text, text, numeric);

-- =====================================================
-- 1. 获取穿搭记录列表（带 JOIN）
-- 对应: GET /api/wear-records
-- =====================================================
CREATE OR REPLACE FUNCTION get_wear_records_with_details(
  p_user_id UUID,
  p_year INT DEFAULT NULL,
  p_month INT DEFAULT NULL,
  p_limit INT DEFAULT 50,
  p_offset INT DEFAULT 0
)
RETURNS TABLE (
  id INTEGER,
  worn_date DATE,
  outfit_id INTEGER,
  clothing_item_id INTEGER,
  occasion_id INTEGER,
  location VARCHAR(100),
  rating INTEGER,
  comfort_rating INTEGER,
  style_rating INTEGER,
  notes TEXT,
  mood VARCHAR(50),
  photo_url TEXT,
  weather VARCHAR(30),
  temperature_celsius INTEGER,
 
  outfit_name VARCHAR(100),
  outfit_image_url TEXT,
  outfit_description TEXT,
  occasion_name VARCHAR(100),
  formality_level INTEGER,
  item_name VARCHAR(100),
  item_image_url TEXT,
  category_id INTEGER,
  category_name VARCHAR(50),
  created_at TIMESTAMP
) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    wh.id,
    wh.worn_date,
    wh.outfit_id,
    wh.clothing_item_id,
    wh.occasion_id,
    wh.location,
    wh.rating,
    wh.comfort_rating,
    wh.style_rating,
    wh.notes,
    wh.mood,
    wh.photo_url,
    wh.weather,
    wh.temperature_celsius,

    o.name as outfit_name,
    o.image_url as outfit_image_url,
    o.description as outfit_description,
    oc.name as occasion_name,
    oc.formality_level,
    ci.name as item_name,
    ci.image_url as item_image_url,
    ci.category_id,
    c.name as category_name,
    wh.created_at
  FROM wear_history wh
  LEFT JOIN outfits o ON wh.outfit_id = o.id
  LEFT JOIN occasions oc ON wh.occasion_id = oc.id
  LEFT JOIN clothing_items ci ON wh.clothing_item_id = ci.id
  LEFT JOIN categories c ON ci.category_id = c.id
  WHERE wh.user_id = p_user_id::uuid
    AND (p_year IS NULL OR EXTRACT(YEAR FROM wh.worn_date) = p_year)
    AND (p_month IS NULL OR EXTRACT(MONTH FROM wh.worn_date) = p_month)
  ORDER BY wh.worn_date DESC, wh.created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$$;

-- =====================================================
-- 2. 获取穿搭记录总数
-- 对应: GET /api/wear-records (count query)
-- =====================================================
CREATE OR REPLACE FUNCTION get_wear_records_count(
  p_user_id UUID,
  p_year INT DEFAULT NULL,
  p_month INT DEFAULT NULL
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count
  FROM wear_history wh
  WHERE wh.user_id = p_user_id
    AND (p_year IS NULL OR EXTRACT(YEAR FROM wh.worn_date) = p_year)
    AND (p_month IS NULL OR EXTRACT(MONTH FROM wh.worn_date) = p_month);
  
  RETURN v_count;
END;
$$;

-- =====================================================
-- 3. 获取穿搭统计数据
-- 对应: GET /api/wear-records/stats
-- =====================================================
CREATE OR REPLACE FUNCTION get_wear_stats(
  p_user_id UUID,
  p_year INT,
  p_month INT
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result JSON;
  v_daily_records JSON;
BEGIN
  -- 单独计算 daily_records，使用相关子查询避免嵌套聚合
  SELECT COALESCE((
    SELECT json_agg(
      json_build_object(
        'worn_date', dc.worn_date,
        'count', dc.count,
        'records', (
          -- 使用相关子查询获取每天的记录列表
          SELECT COALESCE(
            json_agg(
              json_build_object(
                'id', wh2.id,
                'outfit_id', wh2.outfit_id,
                'outfit_name', o2.name,
                'rating', wh2.rating
              )
            ),
            '[]'::json
          )
          FROM wear_history wh2
          LEFT JOIN outfits o2 ON wh2.outfit_id = o2.id
          WHERE wh2.user_id = p_user_id
            AND wh2.worn_date = dc.worn_date
            AND EXTRACT(YEAR FROM wh2.worn_date) = p_year
            AND EXTRACT(MONTH FROM wh2.worn_date) = p_month
        )
      ) ORDER BY dc.worn_date
    )
    FROM (
      SELECT 
        wh.worn_date,
        COUNT(*)::INTEGER as count
      FROM wear_history wh
      WHERE wh.user_id = p_user_id
        AND EXTRACT(YEAR FROM wh.worn_date) = p_year
        AND EXTRACT(MONTH FROM wh.worn_date) = p_month
      GROUP BY wh.worn_date
    ) dc
  ), '[]'::json)
  INTO v_daily_records;

  -- 构建最终结果
  SELECT json_build_object(
    'monthly_count', (
      SELECT COUNT(*)::INTEGER
      FROM wear_history
      WHERE user_id = p_user_id
        AND EXTRACT(YEAR FROM worn_date) = p_year
        AND EXTRACT(MONTH FROM worn_date) = p_month
    ),
    'top_occasions', COALESCE((
      SELECT json_agg(row_to_json(t))
      FROM (
        SELECT oc.name, COUNT(*)::INTEGER as count
        FROM wear_history wh
        LEFT JOIN occasions oc ON wh.occasion_id = oc.id
        WHERE wh.user_id = p_user_id
          AND EXTRACT(YEAR FROM wh.worn_date) = p_year
          AND EXTRACT(MONTH FROM wh.worn_date) = p_month
          AND wh.occasion_id IS NOT NULL
        GROUP BY oc.id, oc.name
        ORDER BY count DESC
        LIMIT 5
      ) t
    ), '[]'::json),
    'top_rated_outfits', COALESCE((
      SELECT json_agg(row_to_json(t))
      FROM (
        SELECT o.id, o.name, o.image_url,
          ROUND(AVG(wh.rating)::NUMERIC, 2) as avg_rating,
          COUNT(*)::INTEGER as wear_count
        FROM wear_history wh
        INNER JOIN outfits o ON wh.outfit_id = o.id
        WHERE wh.user_id = p_user_id
          AND EXTRACT(YEAR FROM wh.worn_date) = p_year
          AND EXTRACT(MONTH FROM wh.worn_date) = p_month
          AND wh.rating IS NOT NULL
        GROUP BY o.id, o.name, o.image_url
        ORDER BY avg_rating DESC, wear_count DESC
        LIMIT 5
      ) t
    ), '[]'::json),
    'top_clothing_items', COALESCE((
      SELECT json_agg(row_to_json(t))
      FROM (
        SELECT ci.id, ci.name, ci.image_url, c.name as category_name,
          COUNT(*)::INTEGER as wear_count
        FROM wear_history wh
        INNER JOIN clothing_items ci ON wh.clothing_item_id = ci.id
        LEFT JOIN categories c ON ci.category_id = c.id
        WHERE wh.user_id = p_user_id
          AND EXTRACT(YEAR FROM wh.worn_date) = p_year
          AND EXTRACT(MONTH FROM wh.worn_date) = p_month
        GROUP BY ci.id, ci.name, ci.image_url, c.name
        ORDER BY wear_count DESC
        LIMIT 10
      ) t
    ), '[]'::json),
    'daily_records', v_daily_records,
    'avg_ratings', COALESCE((
      SELECT json_build_object(
        'overall', ROUND(AVG(rating)::NUMERIC, 1),
        'comfort', ROUND(AVG(comfort_rating)::NUMERIC, 1),
        'style', ROUND(AVG(style_rating)::NUMERIC, 1)
      )
      FROM wear_history
      WHERE user_id = p_user_id
        AND EXTRACT(YEAR FROM worn_date) = p_year
        AND EXTRACT(MONTH FROM worn_date) = p_month
        AND rating IS NOT NULL
    ), '{}'::json)
  ) INTO v_result;
  
  RETURN v_result;
END;
$$;

-- =====================================================
-- 4. 检查重复穿搭记录
-- 对应: POST /api/wear-records/check-duplicate
-- =====================================================
CREATE OR REPLACE FUNCTION check_duplicate_wear_records(
  p_user_id UUID,
  p_outfit_id INTEGER
)
RETURNS TABLE (
  id INTEGER,
  worn_date DATE,
  occasion_id INTEGER,
  rating INTEGER,
  location VARCHAR(100),
  notes TEXT,
  occasion_name VARCHAR(100)
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    wh.id,
    wh.worn_date,
    wh.occasion_id,
    wh.rating,
    wh.location,
    wh.notes,
    oc.name as occasion_name
  FROM wear_history wh
  LEFT JOIN occasions oc ON wh.occasion_id = oc.id
  WHERE wh.user_id = p_user_id
    AND wh.outfit_id = p_outfit_id
    AND wh.worn_date >= CURRENT_DATE - INTERVAL '6 months'
  ORDER BY wh.worn_date DESC
  LIMIT 20;
END;
$$;

-- =====================================================
-- 5. 创建穿搭记录
-- 对应: POST /api/wear-records
-- 注意：这个可以使用 Supabase 客户端，但提供 RPC 版本作为示例
-- =====================================================
CREATE OR REPLACE FUNCTION create_wear_record(
  p_user_id UUID,
  p_outfit_id INTEGER DEFAULT NULL,
  p_clothing_item_id INTEGER DEFAULT NULL,
  p_occasion_id INTEGER DEFAULT NULL,
  p_worn_date DATE DEFAULT CURRENT_DATE,
  p_location TEXT DEFAULT NULL,
  p_rating NUMERIC DEFAULT NULL,
  p_comfort_rating NUMERIC DEFAULT NULL,
  p_style_rating NUMERIC DEFAULT NULL,
  p_notes TEXT DEFAULT NULL,
  p_mood TEXT DEFAULT NULL,
  p_weather TEXT DEFAULT NULL,
  p_temperature_celsius NUMERIC DEFAULT NULL
)
RETURNS TABLE (
  id INTEGER,
  worn_date DATE,
  created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_record_id INTEGER;
  v_record_date DATE;
  v_created_at TIMESTAMPTZ;
BEGIN
  -- 验证至少需要 outfit_id 或 clothing_item_id
  IF p_outfit_id IS NULL AND p_clothing_item_id IS NULL THEN
    RAISE EXCEPTION '必须提供搭配ID或衣物ID';
  END IF;

  -- 插入记录
  INSERT INTO wear_history (
    user_id,
    outfit_id,
    clothing_item_id,
    occasion_id,
    worn_date,
    location,
    rating,
    comfort_rating,
    style_rating,
    notes,
    mood,
    weather,
    temperature_celsius
  ) VALUES (
    p_user_id,
    p_outfit_id,
    p_clothing_item_id,
    p_occasion_id,
    p_worn_date,
    p_location,
    p_rating,
    p_comfort_rating,
    p_style_rating,
    p_notes,
    p_mood,
    p_weather,
    p_temperature_celsius
  )
  RETURNING wear_history.id, wear_history.worn_date, wear_history.created_at
  INTO v_record_id, v_record_date, v_created_at;

  RETURN QUERY SELECT v_record_id, v_record_date, v_created_at;
END;
$$;

-- =====================================================
-- 权限设置
-- 确保这些函数可以被服务端调用
-- =====================================================
-- 注意：SECURITY DEFINER 意味着函数以创建者的权限运行
-- 在 Supabase 中，这通常意味着使用 service_role key 调用

-- 如果需要，可以授予执行权限给特定角色
-- GRANT EXECUTE ON FUNCTION get_wear_records_with_details TO authenticated;
-- GRANT EXECUTE ON FUNCTION get_wear_records_count TO authenticated;
-- GRANT EXECUTE ON FUNCTION get_wear_stats TO authenticated;
-- GRANT EXECUTE ON FUNCTION check_duplicate_wear_records TO authenticated;
-- GRANT EXECUTE ON FUNCTION create_wear_record TO authenticated;
