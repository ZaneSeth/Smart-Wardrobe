-- 检查 auth_users 表结构
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_name = 'auth_users'
ORDER BY ordinal_position;

-- 检查现有用户
SELECT 
  id,
  email,
  name,
  pg_typeof(id) as id_type
FROM auth_users
WHERE email = 'zaneseth365@gmail.com';

-- 检查 wear_history 表的 user_id 类型
SELECT 
  column_name, 
  data_type
FROM information_schema.columns
WHERE table_name = 'wear_history' 
  AND column_name = 'user_id';
