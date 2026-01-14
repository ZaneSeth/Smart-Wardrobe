"use client";

import { useState } from "react";

export default function TestReplicateToken() {
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState(null);

  const testToken = async () => {
    setTesting(true);
    setResult(null);

    try {
      const response = await fetch("/api/test-replicate-token", {
        method: "POST",
      });

      const data = await response.json();
      setResult(data);
    } catch (error) {
      setResult({
        success: false,
        error: error.message,
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div style={{ maxWidth: "800px", margin: "40px auto", padding: "20px" }}>
      <h1 style={{ fontSize: "32px", fontWeight: "bold", marginBottom: "8px" }}>
        🔑 Replicate Token Test
      </h1>
      <p style={{ color: "#6b7280", marginBottom: "32px" }}>
        Test if your REPLICATE_API_TOKEN is configured and working
      </p>

      <button
        onClick={testToken}
        disabled={testing}
        style={{
          backgroundColor: testing ? "#e5e7eb" : "#3b82f6",
          color: "white",
          padding: "12px 24px",
          borderRadius: "8px",
          border: "none",
          cursor: testing ? "not-allowed" : "pointer",
          fontSize: "16px",
          fontWeight: "600",
          marginBottom: "24px",
        }}
      >
        {testing ? "🔄 Testing..." : "🚀 Test Replicate Token"}
      </button>

      {result && (
        <div
          style={{
            backgroundColor: result.success ? "#d1fae5" : "#fee2e2",
            border: `2px solid ${result.success ? "#10b981" : "#ef4444"}`,
            borderRadius: "12px",
            padding: "20px",
          }}
        >
          <h2
            style={{
              fontSize: "20px",
              fontWeight: "bold",
              color: result.success ? "#047857" : "#dc2626",
              marginBottom: "16px",
            }}
          >
            {result.success ? "✅ Token is Valid!" : "❌ Token Test Failed"}
          </h2>

          <div style={{ fontSize: "14px", color: "#374151" }}>
            <div style={{ marginBottom: "12px" }}>
              <strong>Token Configured:</strong>{" "}
              {result.configured ? "Yes ✓" : "No ✗"}
            </div>

            {result.status && (
              <div style={{ marginBottom: "12px" }}>
                <strong>HTTP Status:</strong> {result.status}
              </div>
            )}

            {result.accessible !== undefined && (
              <div style={{ marginBottom: "12px" }}>
                <strong>API Accessible:</strong>{" "}
                {result.accessible ? "Yes ✓" : "No ✗"}
              </div>
            )}

            {result.models_count !== undefined && (
              <div style={{ marginBottom: "12px" }}>
                <strong>Models Available:</strong> {result.models_count}
              </div>
            )}

            {result.error && (
              <div
                style={{
                  marginTop: "16px",
                  padding: "12px",
                  backgroundColor: "#fef3c7",
                  borderRadius: "8px",
                  borderLeft: "4px solid #f59e0b",
                }}
              >
                <strong>Error:</strong>
                <pre
                  style={{
                    marginTop: "8px",
                    fontSize: "12px",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                  }}
                >
                  {result.error}
                </pre>
              </div>
            )}

            {result.details && (
              <div
                style={{
                  marginTop: "16px",
                  padding: "12px",
                  backgroundColor: "#f3f4f6",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
              >
                <strong>Details:</strong>
                <pre
                  style={{
                    marginTop: "8px",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                  }}
                >
                  {result.details}
                </pre>
              </div>
            )}
          </div>

          {!result.success && (
            <div
              style={{
                marginTop: "20px",
                padding: "16px",
                backgroundColor: "white",
                borderRadius: "8px",
              }}
            >
              <h3
                style={{
                  fontSize: "16px",
                  fontWeight: "600",
                  marginBottom: "12px",
                }}
              >
                💡 How to Fix:
              </h3>
              <ol style={{ paddingLeft: "20px", lineHeight: "1.8" }}>
                <li>Go to your Anything project settings</li>
                <li>
                  Add environment variable: <code>REPLICATE_API_TOKEN</code>
                </li>
                <li>
                  Get your token from{" "}
                  <a
                    href="https://replicate.com/account/api-tokens"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "#3b82f6", textDecoration: "underline" }}
                  >
                    Replicate.com
                  </a>
                </li>
                <li>Restart your dev server</li>
              </ol>
            </div>
          )}
        </div>
      )}

      <div
        style={{
          marginTop: "32px",
          padding: "16px",
          backgroundColor: "#f9fafb",
          borderRadius: "8px",
          fontSize: "14px",
          color: "#6b7280",
        }}
      >
        <h3 style={{ fontWeight: "600", marginBottom: "8px" }}>
          ℹ️ About This Test
        </h3>
        <p>
          This page tests your Replicate API token by calling{" "}
          <code>https://api.replicate.com/v1/models</code> with your token. If
          successful, it means your token is valid and you can use Replicate
          services.
        </p>
      </div>
    </div>
  );
}
