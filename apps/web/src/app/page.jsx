"use client";

import React from "react";

export default function HomePage() {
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
