# UUID 迁移后处理指南

## 🔍 问题说明

迁移完成后，**现有用户的 session 可能仍包含旧的 integer ID**，导致 RPC 调用失败。

### 原因

1. ✅ 数据库迁移已完成：`auth_users.id` 现在是 UUID 类型
2. ⚠️ 旧 session 未更新：迁移前创建的 session 仍使用 integer ID
3. ❌ RPC 函数需要 UUID：无法接受 integer ID

---

## ✅ 解决方案

### 方案 1: 重新登录（推荐）

**最简单且最彻底的方法**：

1. **退出登录**
   - 访问 `/account/logout` 或点击"退出登录"按钮

2. **重新登录**
   - 使用相同的邮箱和密码登录
   - 新的 session 将使用 UUID 格式的 ID

3. **验证**
   - 访问 `/api/test-rpc?type=all`
   - 应该能成功调用 RPC 函数

---

### 方案 2: 自动查询 UUID（已实现）

**代码已自动处理**：

`/api/test-rpc` 路由现在会：
1. 检测到 integer ID 时
2. 通过 email 自动查询对应的 UUID
3. 使用查询到的 UUID 调用 RPC 函数

**注意**：这只是临时解决方案，建议重新登录以更新 session。

---

## 🔧 技术细节

### Session 存储位置

- **表**: `auth_sessions`
- **列**: `userId` (已迁移为 UUID)
- **问题**: 旧的 session token 可能仍引用旧的 integer ID

### 验证当前状态

在 Supabase SQL Editor 执行：

```sql
-- 检查 session 中的 userId 类型
SELECT 
    s."userId",
    pg_typeof(s."userId") as id_type,
    u.email,
    u.id as user_uuid
FROM auth_sessions s
LEFT JOIN auth_users u ON s."userId" = u.id
LIMIT 10;
```

**预期结果**：
- `id_type` 应该是 `uuid`
- `userId` 应该等于 `user_uuid`

---

## 📋 迁移验证清单

- [x] `auth_users.id` 类型为 `uuid`
- [x] `auth_accounts.userId` 类型为 `uuid`
- [x] `auth_sessions.userId` 类型为 `uuid`（如果表存在）
- [x] 所有账户正确链接
- [x] 外键约束已重建
- [ ] **用户重新登录以更新 session** ⭐
- [ ] RPC 功能测试通过

---

## 🚀 下一步

1. **立即操作**：重新登录以更新 session
2. **测试 RPC**：访问 `/api/test-rpc?type=all`
3. **验证功能**：确认所有 RPC 函数正常工作

---

## ⚠️ 重要提示

- **新用户注册**：自动使用 UUID 格式的 ID，无需额外操作
- **现有用户**：需要重新登录一次以更新 session
- **备份数据**：备份表 `auth_users_backup` 和 `auth_accounts_backup` 已创建，可在需要时恢复

---

## 🐛 故障排除

### 问题：重新登录后仍显示 integer ID

**可能原因**：
- Session cookie 未清除
- 浏览器缓存问题

**解决方法**：
1. 清除浏览器 cookies
2. 使用隐私模式重新登录
3. 检查 `/api/auth/session` 返回的 `user.id` 是否为 UUID

### 问题：RPC 调用仍然失败

**检查步骤**：
1. 确认 `session.user.id` 是否为 UUID 格式
2. 在 Supabase SQL Editor 验证用户 ID：
   ```sql
   SELECT id, email FROM auth_users WHERE email = 'your-email@example.com';
   ```
3. 检查 RPC 函数参数类型是否正确

---

## 📞 需要帮助？

如果遇到问题：
1. 检查 Supabase Dashboard 中的表结构
2. 验证 session 数据
3. 查看服务器日志中的错误信息
