-- 检查用户是否成功注册
-- 1. 检查 users 表
SELECT 
  id,
  email,
  name,
  email_verified,
  created_at
FROM users
WHERE email = 'zaneseth365@gmail.com';

-- 2. 检查 accounts 表（关键：密码是否保存）
SELECT 
  user_id,
  type,
  provider,
  provider_account_id,
  -- 不显示完整密码，只检查是否存在
  CASE 
    WHEN password IS NOT NULL THEN '✅ 密码已设置 (长度: ' || LENGTH(password) || ')'
    ELSE '❌ 密码未设置'
  END as password_status,
  created_at
FROM accounts
WHERE provider = 'credentials'
  AND user_id IN (
    SELECT id FROM users WHERE email = 'zaneseth365@gmail.com'
  );

-- 3. 检查表结构
SELECT 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns
WHERE table_name = 'accounts'
  AND column_name IN ('password', 'user_id', 'provider')
ORDER BY ordinal_position;
