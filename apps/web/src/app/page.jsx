"use client";

import React from "react";
import { useNavigate } from "react-router";

export default function HomePage() {
  const [user, setUser] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const navigate = useNavigate();

  // 直接调用 API 获取 session
  React.useEffect(() => {
    async function checkSession() {
      try {
        const response = await fetch("/api/auth/session", {
          credentials: "include", // 重要：包含 cookies
        });
        if (response.ok) {
          const data = await response.json();
          if (data?.user) {
            setUser(data.user);
          }
        }
      } catch (error) {
        console.error("Session check failed:", error);
      } finally {
        setLoading(false);
      }
    }
    checkSession();
  }, []);

  // 如果正在加载，显示加载状态
  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        }}
      >
        <div style={{ color: "white", fontSize: "18px" }}>加载中...</div>
      </div>
    );
  }

  // 如果已登录，显示欢迎信息
  if (user) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "24px",
            padding: "48px",
            maxWidth: "500px",
            width: "90%",
            textAlign: "center",
            boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
          }}
        >
          <h1 style={{ fontSize: "32px", fontWeight: "bold", marginBottom: "16px" }}>
            👋 欢迎回来！
          </h1>
          <p style={{ fontSize: "16px", color: "#64748b", marginBottom: "32px" }}>
            您已成功登录为: <strong>{user.email}</strong>
          </p>
          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
            <a
              href="/api/test-rpc?type=all"
              style={{
                padding: "12px 24px",
                backgroundColor: "#3b82f6",
                color: "white",
                borderRadius: "8px",
                textDecoration: "none",
                fontWeight: "600",
                display: "inline-block",
              }}
            >
              测试 RPC 功能
            </a>
            <a
              href="/account/signup"
              style={{
                padding: "12px 24px",
                backgroundColor: "white",
                color: "#3b82f6",
                border: "2px solid #3b82f6",
                borderRadius: "8px",
                textDecoration: "none",
                fontWeight: "600",
                display: "inline-block",
              }}
            >
              注册新账号
            </a>
            <a
              href="/account/logout"
              style={{
                padding: "12px 24px",
                backgroundColor: "#ef4444",
                color: "white",
                borderRadius: "8px",
                textDecoration: "none",
                fontWeight: "600",
                display: "inline-block",
              }}
            >
              退出登录
            </a>
          </div>
        </div>
      </div>
    );
  }

  // 未登录，显示原来的登录/注册页面
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <div
        style={{
          backgroundColor: "white",
          borderRadius: "24px",
          padding: "48px",
          maxWidth: "500px",
          width: "90%",
          textAlign: "center",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        }}
      >
        {/* Icon */}
        <div style={{ fontSize: "64px", marginBottom: "24px" }}>👔</div>

        {/* Title */}
        <h1
          style={{
            fontSize: "32px",
            fontWeight: "bold",
            marginBottom: "16px",
            color: "#1a202c",
          }}
        >
          Smart Wardrobe
        </h1>

        {/* Subtitle */}
        <p
          style={{
            fontSize: "16px",
            color: "#64748b",
            marginBottom: "32px",
            lineHeight: "1.6",
          }}
        >
          Your AI-Powered Fashion Assistant
          <br />
          <span style={{ fontSize: "14px", color: "#94a3b8" }}>
            Manage your wardrobe, create outfits, and try on clothes virtually
          </span>
        </p>

        {/* Action Buttons */}
        <div
          style={{
            display: "flex",
            gap: "16px",
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <a
            href="/account/signin"
            style={{
              padding: "12px 24px",
              backgroundColor: "#3b82f6",
              color: "white",
              borderRadius: "8px",
              textDecoration: "none",
              fontWeight: "600",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = "#2563eb";
              e.target.style.transform = "translateY(-2px)";
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = "#3b82f6";
              e.target.style.transform = "translateY(0)";
            }}
          >
            Sign In
          </a>
          <a
            href="/account/signup"
            style={{
              padding: "12px 24px",
              backgroundColor: "white",
              color: "#3b82f6",
              border: "2px solid #3b82f6",
              borderRadius: "8px",
              textDecoration: "none",
              fontWeight: "600",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = "#eff6ff";
              e.target.style.transform = "translateY(-2px)";
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = "white";
              e.target.style.transform = "translateY(0)";
            }}
          >
            Get Started
          </a>
        </div>

        {/* Features */}
        <div
          style={{
            marginTop: "40px",
            paddingTop: "32px",
            borderTop: "1px solid #e2e8f0",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "16px",
              fontSize: "14px",
            }}
          >
            <div>
              <div style={{ fontSize: "24px", marginBottom: "8px" }}>📸</div>
              <div style={{ fontWeight: "600", color: "#1a202c" }}>Upload</div>
              <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                Add clothes
              </div>
            </div>
            <div>
              <div style={{ fontSize: "24px", marginBottom: "8px" }}>🎨</div>
              <div style={{ fontWeight: "600", color: "#1a202c" }}>
                Organize
              </div>
              <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                Create outfits
              </div>
            </div>
            <div>
              <div style={{ fontSize: "24px", marginBottom: "8px" }}>✨</div>
              <div style={{ fontWeight: "600", color: "#1a202c" }}>Try On</div>
              <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                AI virtual
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            marginTop: "32px",
            fontSize: "12px",
            color: "#94a3b8",
          }}
        >
          Powered by AI • Built with ❤️
        </div>
      </div>
    </div>
  );
}
