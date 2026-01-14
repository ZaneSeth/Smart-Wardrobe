/**
 * Supabase Client for React Native (Expo)
 * 使用原生 fetch API 实现,无需额外 SDK
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

// 配置常量
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_KEY;

// 检查环境变量但不抛出错误
const ENV_VARS_MISSING = !SUPABASE_URL || !SUPABASE_ANON_KEY;

if (ENV_VARS_MISSING) {
  console.warn(
    "⚠️ Missing Supabase environment variables. Please set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY",
  );
  console.warn("Current values:", {
    EXPO_PUBLIC_SUPABASE_URL: SUPABASE_URL || "NOT SET",
    EXPO_PUBLIC_SUPABASE_KEY: SUPABASE_ANON_KEY ? "SET" : "NOT SET",
  });
}

// 认证相关常量
const AUTH_KEY = "supabase.auth.token";

/**
 * Supabase 客户端类
 */
class SupabaseClient {
  constructor(url, key) {
    this.url = url;
    this.anonKey = key;
    this.accessToken = null;
    this.refreshToken = null;
    this.user = null;
    this.isConfigured = !!(url && key);

    // 只有在配置正确时才恢复会话
    if (this.isConfigured) {
      this.restoreSession();
    } else {
      console.warn(
        "⚠️ Supabase client not configured - skipping session restore",
      );
    }
  }

  /**
   * 检查客户端是否已配置
   */
  checkConfigured() {
    if (!this.isConfigured) {
      const error = new Error(
        "Supabase is not configured. Please set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY environment variables.",
      );
      console.error("❌", error.message);
      return false;
    }
    return true;
  }

  /**
   * 获取通用请求头
   */
  getHeaders(useAuth = true) {
    const headers = {
      "Content-Type": "application/json",
      apikey: this.anonKey,
      Prefer: "return=representation",
    };

    if (useAuth && this.accessToken) {
      headers["Authorization"] = `Bearer ${this.accessToken}`;
    }

    return headers;
  }

  /**
   * 通用请求方法
   */
  async request(endpoint, options = {}) {
    if (!this.checkConfigured()) {
      throw new Error("Supabase client not configured");
    }

    try {
      const url = `${this.url}${endpoint}`;
      const config = {
        ...options,
        headers: {
          ...this.getHeaders(options.useAuth !== false),
          ...options.headers,
        },
      };

      console.log(`🌐 Supabase ${config.method || "GET"}: ${endpoint}`);

      const response = await fetch(url, config);

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ Supabase request failed:`, {
          status: response.status,
          statusText: response.statusText,
          error: errorText,
        });
        throw new Error(
          `Supabase request failed: ${response.status} - ${errorText}`,
        );
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("❌ Supabase request error:", error);
      throw error;
    }
  }

  /**
   * 数据库查询构建器
   */
  from(table) {
    return new QueryBuilder(this, table);
  }

  /**
   * Storage 客户端
   */
  get storage() {
    return new StorageClient(this);
  }

  /**
   * 认证客户端
   */
  get auth() {
    return new AuthClient(this);
  }

  /**
   * 恢复认证会话
   */
  async restoreSession() {
    try {
      const sessionData = await AsyncStorage.getItem(AUTH_KEY);
      if (sessionData) {
        const session = JSON.parse(sessionData);
        this.accessToken = session.access_token;
        this.refreshToken = session.refresh_token;
        this.user = session.user;

        // 检查 token 是否过期，如果过期则刷新
        if (this.isTokenExpired(session.access_token)) {
          await this.auth.refreshSession();
        }

        console.log("✅ Supabase session restored");
      }
    } catch (error) {
      console.error("❌ Failed to restore session:", error);
    }
  }

  /**
   * 保存认证会话
   */
  async saveSession(session) {
    try {
      this.accessToken = session.access_token;
      this.refreshToken = session.refresh_token;
      this.user = session.user;

      await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(session));
      console.log("✅ Supabase session saved");
    } catch (error) {
      console.error("❌ Failed to save session:", error);
    }
  }

  /**
   * 清除认证会话
   */
  async clearSession() {
    try {
      this.accessToken = null;
      this.refreshToken = null;
      this.user = null;

      await AsyncStorage.removeItem(AUTH_KEY);
      console.log("✅ Supabase session cleared");
    } catch (error) {
      console.error("❌ Failed to clear session:", error);
    }
  }

  /**
   * 检查 token 是否过期
   */
  isTokenExpired(token) {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      return payload.exp < currentTime;
    } catch (error) {
      return true; // 如果解析失败，认为已过期
    }
  }
}

/**
 * 查询构建器
 */
class QueryBuilder {
  constructor(client, table) {
    this.client = client;
    this.table = table;
    this.queryParams = new URLSearchParams();
    this.selectFields = "*";
  }

  select(fields = "*") {
    this.selectFields = fields;
    if (fields !== "*") {
      this.queryParams.set("select", fields);
    }
    return this;
  }

  eq(column, value) {
    this.queryParams.set(column, `eq.${value}`);
    return this;
  }

  neq(column, value) {
    this.queryParams.set(column, `neq.${value}`);
    return this;
  }

  gt(column, value) {
    this.queryParams.set(column, `gt.${value}`);
    return this;
  }

  gte(column, value) {
    this.queryParams.set(column, `gte.${value}`);
    return this;
  }

  lt(column, value) {
    this.queryParams.set(column, `lt.${value}`);
    return this;
  }

  lte(column, value) {
    this.queryParams.set(column, `lte.${value}`);
    return this;
  }

  like(column, value) {
    this.queryParams.set(column, `like.${value}`);
    return this;
  }

  ilike(column, value) {
    this.queryParams.set(column, `ilike.${value}`);
    return this;
  }

  in(column, values) {
    this.queryParams.set(column, `in.(${values.join(",")})`);
    return this;
  }

  order(column, { ascending = true } = {}) {
    this.queryParams.set("order", `${column}.${ascending ? "asc" : "desc"}`);
    return this;
  }

  limit(count) {
    this.queryParams.set("limit", count);
    return this;
  }

  offset(count) {
    this.queryParams.set("offset", count);
    return this;
  }

  // 执行查询
  async execute() {
    const queryString = this.queryParams.toString();
    const endpoint = `/rest/v1/${this.table}${queryString ? `?${queryString}` : ""}`;

    const data = await this.client.request(endpoint, {
      method: "GET",
    });

    return { data, error: null };
  }

  // 插入数据
  async insert(data) {
    const endpoint = `/rest/v1/${this.table}`;

    try {
      const result = await this.client.request(endpoint, {
        method: "POST",
        body: JSON.stringify(Array.isArray(data) ? data : [data]),
      });

      return { data: result, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  // 更新数据
  async update(data) {
    const queryString = this.queryParams.toString();
    const endpoint = `/rest/v1/${this.table}${queryString ? `?${queryString}` : ""}`;

    try {
      const result = await this.client.request(endpoint, {
        method: "PATCH",
        body: JSON.stringify(data),
      });

      return { data: result, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  // 删除数据
  async delete() {
    const queryString = this.queryParams.toString();
    const endpoint = `/rest/v1/${this.table}${queryString ? `?${queryString}` : ""}`;

    try {
      const result = await this.client.request(endpoint, {
        method: "DELETE",
      });

      return { data: result, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }
}

/**
 * 认证客户端
 */
class AuthClient {
  constructor(client) {
    this.client = client;
  }

  /**
   * 邮箱密码注册
   */
  async signUp({ email, password, options = {} }) {
    try {
      const data = await this.client.request("/auth/v1/signup", {
        method: "POST",
        useAuth: false,
        body: JSON.stringify({
          email,
          password,
          data: options.data || {},
        }),
      });

      if (data.access_token) {
        await this.client.saveSession(data);
      }

      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  /**
   * 邮箱密码登录
   */
  async signInWithPassword({ email, password }) {
    try {
      const data = await this.client.request(
        "/auth/v1/token?grant_type=password",
        {
          method: "POST",
          useAuth: false,
          body: JSON.stringify({ email, password }),
        },
      );

      if (data.access_token) {
        await this.client.saveSession(data);
      }

      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  /**
   * 退出登录
   */
  async signOut() {
    try {
      if (this.client.accessToken) {
        await this.client.request("/auth/v1/logout", {
          method: "POST",
        });
      }

      await this.client.clearSession();
      return { error: null };
    } catch (error) {
      // 即使请求失败，也要清除本地会话
      await this.client.clearSession();
      return { error };
    }
  }

  /**
   * 获取当前用户
   */
  async getUser() {
    try {
      if (!this.client.accessToken) {
        return { data: { user: null }, error: null };
      }

      const data = await this.client.request("/auth/v1/user", {
        method: "GET",
      });

      return { data: { user: data }, error: null };
    } catch (error) {
      return { data: { user: null }, error };
    }
  }

  /**
   * 刷新会话
   */
  async refreshSession() {
    try {
      if (!this.client.refreshToken) {
        throw new Error("No refresh token available");
      }

      const data = await this.client.request(
        "/auth/v1/token?grant_type=refresh_token",
        {
          method: "POST",
          useAuth: false,
          body: JSON.stringify({
            refresh_token: this.client.refreshToken,
          }),
        },
      );

      await this.client.saveSession(data);
      return { data, error: null };
    } catch (error) {
      // 刷新失败，清除会话
      await this.client.clearSession();
      return { data: null, error };
    }
  }

  /**
   * 获取会话状态
   */
  getSession() {
    return {
      access_token: this.client.accessToken,
      refresh_token: this.client.refreshToken,
      user: this.client.user,
    };
  }

  /**
   * 监听认证状态变化
   */
  onAuthStateChange(callback) {
    // 简单实现，可以扩展为事件系统
    const checkAuth = () => {
      const session = this.getSession();
      callback("SIGNED_IN", session);
    };

    // 立即检查一次
    checkAuth();

    // 返回取消订阅的函数
    return () => {
      // 清理逻辑
    };
  }
}

/**
 * Storage 客户端
 */
class StorageClient {
  constructor(client) {
    this.client = client;
  }

  from(bucketName) {
    return new StorageBucket(this.client, bucketName);
  }
}

/**
 * Storage Bucket
 */
class StorageBucket {
  constructor(client, bucketName) {
    this.client = client;
    this.bucketName = bucketName;
  }

  /**
   * 上传文件
   */
  async upload(path, file, options = {}) {
    try {
      const endpoint = `/storage/v1/object/${this.bucketName}/${path}`;

      // 处理不同的文件类型
      let body;
      let contentType = "application/octet-stream";

      if (typeof file === "string") {
        // Base64 字符串
        if (file.startsWith("data:")) {
          const matches = file.match(/^data:([^;]+);base64,(.+)$/);
          if (matches) {
            contentType = matches[1];
            body = matches[2]; // base64 部分
          }
        } else {
          body = file;
        }
      } else {
        // 其他类型的文件
        body = file;
        contentType = options.contentType || contentType;
      }

      const result = await this.client.request(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "max-age=3600",
          "x-upsert": options.upsert ? "true" : "false",
        },
        body,
      });

      return { data: result, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  /**
   * 获取公开 URL
   */
  getPublicUrl(path) {
    return {
      data: {
        publicUrl: `${this.client.url}/storage/v1/object/public/${this.bucketName}/${path}`,
      },
    };
  }

  /**
   * 删除文件
   */
  async remove(paths) {
    try {
      const endpoint = `/storage/v1/object/${this.bucketName}`;

      const result = await this.client.request(endpoint, {
        method: "DELETE",
        body: JSON.stringify({
          prefixes: Array.isArray(paths) ? paths : [paths],
        }),
      });

      return { data: result, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }
}

// 创建并导出 Supabase 客户端实例
const supabase = new SupabaseClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default supabase;
export { supabase };

// 导出类型和工具函数
export const createClient = (url, key) => new SupabaseClient(url, key);

console.log("✅ Supabase client initialized");
