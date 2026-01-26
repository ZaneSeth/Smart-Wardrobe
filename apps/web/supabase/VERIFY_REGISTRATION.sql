-- 验证注册状态（使用正确的表名：auth_users 和 auth_accounts）
-- 1. 检查 auth_users 表
SELECT 
  id,
  email,
  name,
  "emailVerified" as email_verified,
  created_at
FROM auth_users
WHERE email = 'zaneseth365@gmail.com';

-- 2. 检查 auth_accounts 表（关键：密码是否保存）
SELECT 
  "userId",
  type,
  provider,
  "providerAccountId",
  -- 不显示完整密码，只检查是否存在
  CASE 
    WHEN password IS NOT NULL THEN '✅ 密码已设置 (长度: ' || LENGTH(password) || ' 字符)'
    ELSE '❌ 密码未设置'
  END as password_status,
  -- 检查密码格式
  CASE 
    WHEN password LIKE '$argon2%' THEN '✅ Argon2 格式正确'
    WHEN password IS NOT NULL
    THEN '⚠️ 密码格式异常：' || SUBSTRING(password, 1, 20) || '...'
    ELSE '❌ 无密码'
  END as password_format,
  created_at
FROM auth_accounts
WHERE provider = 'credentials'
  AND "userId" IN (
    SELECT id FROM auth_users WHERE email = 'zaneseth365@gmail.com'
  );

-- 3. 检查 session（如果登录过）
SELECT 
  COUNT(*) as session_count,
  MAX(expires) as latest_session_expires
FROM auth_sessions
WHERE "userId" IN (
  SELECT id FROM auth_users WHERE email = 'zaneseth365@gmail.com'
);

-- 4. 总结
SELECT 
  CASE 
    WHEN EXISTS (SELECT 1 FROM auth_users WHERE email = 'zaneseth365@gmail.com') 
    THEN '✅ 用户已注册'
    ELSE '❌ 用户未注册'
  END as registration_status,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM auth_accounts a
      JOIN auth_users u ON a."userId" = u.id
      WHERE u.email = 'zaneseth365@gmail.com' 
      AND a.provider = 'credentials'
      AND a.password IS NOT NULL
    )
    THEN '✅ 密码已保存'
    ELSE '❌ 密码未保存'
  END as password_status;
