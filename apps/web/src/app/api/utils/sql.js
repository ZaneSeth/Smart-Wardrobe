/**
 * ⚠️ 已弃用：此文件已被 Supabase 客户端替换
 * 
 * 请使用以下导入：
 * import { supabaseAdmin } from '@/utils/supabase'
 * 
 * 对于复杂查询，请使用 Supabase RPC 函数或查询构建器
 */

import { supabaseAdmin } from '@/utils/supabase'

// 为了向后兼容，提供一个包装函数
// 注意：这不能直接执行原始 SQL，需要重写查询逻辑
const sql = async (query, params = []) => {
  // 如果是模板字符串调用（sql`SELECT ...`），query 是第一个参数数组
  if (Array.isArray(query)) {
    throw new Error(
      'Template literal SQL queries are not supported with Supabase.\n' +
      'Please use Supabase client methods or RPC functions.\n' +
      'See migration guide: MIGRATE_TO_SUPABASE.md'
    )
  }

  // 对于参数化查询，也提示需要使用 Supabase 方法
  throw new Error(
    'Raw SQL queries are not supported with Supabase.\n' +
    `Attempted query: ${query}\n` +
    'Please migrate to Supabase client methods or RPC functions.\n' +
    'Example: await supabaseAdmin.from("table_name").select("*").eq("column", value)'
  )
}

export default sql
