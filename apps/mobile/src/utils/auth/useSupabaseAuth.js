/**
 * Supabase Authentication Hook for React Native (Expo)
 * 认证状态管理和持久化
 */

import { useState, useEffect } from "react";
import supabase from "../supabase";

/**
 * Supabase 认证 Hook
 * 提供认证状态和方法
 */
export function useSupabaseAuth() {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        // 恢复会话
        await supabase.restoreSession();

        // 获取当前用户
        const { data } = await supabase.auth.getUser();

        if (mounted) {
          setUser(data.user);
          setSession(supabase.auth.getSession());
          setIsLoading(false);
          setIsInitialized(true);
        }
      } catch (error) {
        console.error("❌ Auth initialization error:", error);
        if (mounted) {
          setIsLoading(false);
          setIsInitialized(true);
        }
      }
    };

    initializeAuth();

    // 监听认证状态变化
    const { unsubscribe } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (mounted) {
          console.log("🔄 Auth state changed:", event);
          setSession(session);
          setUser(session?.user || null);
        }
      },
    );

    return () => {
      mounted = false;
      if (typeof unsubscribe === "function") {
        unsubscribe();
      }
    };
  }, []);

  /**
   * 邮箱密码注册
   */
  const signUp = async (email, password, options = {}) => {
    try {
      setIsLoading(true);

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options,
      });

      if (error) {
        throw error;
      }

      if (data?.access_token) {
        setUser(data.user);
        setSession(supabase.auth.getSession());
      }

      return { data, error: null };
    } catch (error) {
      console.error("❌ Sign up error:", error);
      return { data: null, error };
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * 邮箱密码登录
   */
  const signIn = async (email, password) => {
    try {
      setIsLoading(true);

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw error;
      }

      if (data?.access_token) {
        setUser(data.user);
        setSession(supabase.auth.getSession());
      }

      return { data, error: null };
    } catch (error) {
      console.error("❌ Sign in error:", error);
      return { data: null, error };
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * 退出登录
   */
  const signOut = async () => {
    try {
      setIsLoading(true);

      const { error } = await supabase.auth.signOut();

      // 清除本地状态
      setUser(null);
      setSession(null);

      return { error };
    } catch (error) {
      console.error("❌ Sign out error:", error);
      return { error };
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * 刷新会话
   */
  const refreshSession = async () => {
    try {
      const { data, error } = await supabase.auth.refreshSession();

      if (error) {
        throw error;
      }

      if (data?.access_token) {
        setUser(data.user);
        setSession(supabase.auth.getSession());
      }

      return { data, error: null };
    } catch (error) {
      console.error("❌ Refresh session error:", error);
      return { data: null, error };
    }
  };

  /**
   * 获取用户信息
   */
  const getCurrentUser = async () => {
    try {
      const { data, error } = await supabase.auth.getUser();

      if (data?.user) {
        setUser(data.user);
      }

      return { data, error };
    } catch (error) {
      console.error("❌ Get user error:", error);
      return { data: null, error };
    }
  };

  return {
    // 状态
    user,
    session,
    isLoading,
    isInitialized,
    isAuthenticated: !!user,

    // 方法
    signUp,
    signIn,
    signOut,
    refreshSession,
    getCurrentUser,

    // Supabase 客户端实例（用于直接操作）
    supabase,
  };
}

/**
 * 轻量级认证状态检查 Hook
 * 仅提供认证状态，不包含方法
 */
export function useSupabaseUser() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const checkUser = async () => {
      try {
        await supabase.restoreSession();
        const { data } = await supabase.auth.getUser();

        if (mounted) {
          setUser(data.user);
          setIsLoading(false);
        }
      } catch (error) {
        console.error("❌ User check error:", error);
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    checkUser();

    // 监听认证状态变化
    const { unsubscribe } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (mounted) {
          setUser(session?.user || null);
        }
      },
    );

    return () => {
      mounted = false;
      if (typeof unsubscribe === "function") {
        unsubscribe();
      }
    };
  }, []);

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
  };
}

export default useSupabaseAuth;
