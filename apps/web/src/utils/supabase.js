/**
 * Supabase 客户端工具
 * 替换原来的 Neon Database 连接
 */

import { createClient } from '@supabase/supabase-js'

// 环境变量：优先使用 VITE_ 前缀（Vite 自动加载），fallback 到 NEXT_PUBLIC_ 和无前缀
const isServer = typeof process !== 'undefined' && process.env
const supabaseUrl = isServer 
  ? (process.env.VITE_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL)
  : (import.meta.env.VITE_SUPABASE_URL || import.meta.env.NEXT_PUBLIC_SUPABASE_URL)

const supabaseAnonKey = isServer
  ? (process.env.VITE_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY)
  : (import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)

const supabaseServiceRoleKey = isServer
  ? (process.env.VITE_SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)
  : (import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY || import.meta.env.SUPABASE_SERVICE_ROLE_KEY)

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '⚠️ Missing Supabase environment variables. Please set NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL) and NEXT_PUBLIC_SUPABASE_ANON_KEY (or SUPABASE_ANON_KEY)'
  )
}

// 客户端（使用 anon key，受 RLS 限制）
export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '', {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

// 服务端客户端（使用 service_role key，绕过 RLS）
// 用于服务端 API 路由，需要管理员权限时使用
export const supabaseAdmin = supabaseServiceRoleKey
  ? createClient(supabaseUrl || '', supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })
  : supabase

// 为了向后兼容，提供一个类似的接口
// 注意：Supabase 使用不同的查询方式，不能直接执行原始 SQL
// 这个方法主要用于过渡期，最终所有代码都应该使用 Supabase 客户端方法
const sql = {
  /**
   * 不支持原始 SQL 查询
   * 请使用 Supabase 客户端方法：supabase.from('table').select()
   */
  async query(text, params) {
    throw new Error(
      'Raw SQL queries are not supported. Use Supabase client methods instead.\n' +
      `Attempted query: ${text}\n` +
      'Example: await supabase.from("table_name").select("*").eq("column", value)'
    )
  }
}

export default supabase
export { sql }
