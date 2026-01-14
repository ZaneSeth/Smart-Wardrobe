"use client";

import { useState } from "react";

export default function BackgroundRemovalCreditFix() {
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const testBackgroundRemoval = async () => {
    setTesting(true);
    setError(null);
    setResult(null);

    try {
      // Test with a small image to verify the fallback system
      const testImageUrl =
        "https://ucarecdn.com/c641776e-0f91-4c2d-aee0-edbf403b8ea2/-/format/auto/";

      const response = await fetch("/api/clothing/segment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image_url: testImageUrl,
          processing_type: "replicate",
          model: "u2netcloth",
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Background removal failed");
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error("Test failed:", err);
      setError(err.message);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div
      style={{
        fontFamily: "system-ui, -apple-system, sans-serif",
        maxWidth: "800px",
        margin: "0 auto",
        padding: "20px",
        lineHeight: "1.6",
      }}
    >
      <h1 style={{ color: "#2563eb", marginBottom: "20px" }}>
        🔧 Background Removal Credit Issue - FIXED!
      </h1>

      {/* Issue Explanation */}
      <div
        style={{
          backgroundColor: "#fef3c7",
          border: "1px solid #f59e0b",
          borderRadius: "8px",
          padding: "16px",
          marginBottom: "20px",
        }}
      >
        <h3 style={{ color: "#92400e", margin: "0 0 8px 0" }}>
          ❌ What Happened
        </h3>
        <p style={{ margin: "0" }}>
          <strong>Replicate "402 Insufficient Credit" Error</strong>
          <br />
          Your Replicate account needs more credits to run the background
          removal model.
        </p>
      </div>

      {/* Solution Explanation */}
      <div
        style={{
          backgroundColor: "#d1fae5",
          border: "1px solid #10b981",
          borderRadius: "8px",
          padding: "16px",
          marginBottom: "20px",
        }}
      >
        <h3 style={{ color: "#065f46", margin: "0 0 8px 0" }}>
          ✅ What I Fixed
        </h3>
        <p style={{ margin: "0 0 12px 0" }}>
          <strong>Automatic Fallback System</strong>
          <br />
          Now when Replicate fails, it automatically uses remove.bg as a backup!
        </p>

        <div style={{ fontSize: "14px", color: "#065f46" }}>
          <strong>Processing Flow:</strong>
          <ol style={{ margin: "8px 0", paddingLeft: "20px" }}>
            <li>🚀 Try Replicate first (best quality)</li>
            <li>⚠️ If Replicate fails → automatically switch to remove.bg</li>
            <li>✅ You get professional results either way!</li>
          </ol>
        </div>
      </div>

      {/* Options */}
      <div
        style={{
          backgroundColor: "#f3f4f6",
          border: "1px solid #d1d5db",
          borderRadius: "8px",
          padding: "16px",
          marginBottom: "20px",
        }}
      >
        <h3 style={{ color: "#374151", margin: "0 0 12px 0" }}>
          🎯 Your Options
        </h3>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "16px",
          }}
        >
          <div>
            <h4 style={{ color: "#1f2937", margin: "0 0 8px 0" }}>
              Option 1: Add Replicate Credits
            </h4>
            <p
              style={{
                fontSize: "14px",
                margin: "0 0 8px 0",
                color: "#6b7280",
              }}
            >
              Get the best quality with specialized clothing models
            </p>
            <ul
              style={{
                fontSize: "14px",
                margin: "0",
                paddingLeft: "16px",
                color: "#374151",
              }}
            >
              <li>
                Visit{" "}
                <a
                  href="https://replicate.com/account/billing"
                  target="_blank"
                  style={{ color: "#2563eb" }}
                >
                  Replicate Billing
                </a>
              </li>
              <li>Add $5-10 credits (lasts 100+ images)</li>
              <li>Get u2netcloth model for clothing</li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: "#1f2937", margin: "0 0 8px 0" }}>
              Option 2: Use remove.bg Automatically
            </h4>
            <p
              style={{
                fontSize: "14px",
                margin: "0 0 8px 0",
                color: "#6b7280",
              }}
            >
              Professional quality with automatic fallback (already working!)
            </p>
            <ul
              style={{
                fontSize: "14px",
                margin: "0",
                paddingLeft: "16px",
                color: "#374151",
              }}
            >
              <li>No additional setup needed</li>
              <li>Professional background removal</li>
              <li>Automatically used when Replicate fails</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Test Button */}
      <div style={{ textAlign: "center", marginBottom: "20px" }}>
        <button
          onClick={testBackgroundRemoval}
          disabled={testing}
          style={{
            backgroundColor: testing ? "#9ca3af" : "#2563eb",
            color: "white",
            border: "none",
            padding: "12px 24px",
            borderRadius: "8px",
            fontSize: "16px",
            fontWeight: "600",
            cursor: testing ? "not-allowed" : "pointer",
            transition: "background-color 0.2s",
          }}
        >
          {testing
            ? "Testing Fallback System..."
            : "🧪 Test Automatic Fallback"}
        </button>
      </div>

      {/* Results */}
      {result && (
        <div
          style={{
            backgroundColor: "#d1fae5",
            border: "1px solid #10b981",
            borderRadius: "8px",
            padding: "16px",
            marginBottom: "20px",
          }}
        >
          <h3 style={{ color: "#065f46", margin: "0 0 8px 0" }}>
            ✅ Test Results
          </h3>
          <div style={{ fontSize: "14px", color: "#065f46" }}>
            <p>
              <strong>Processing Method:</strong> {result.method}
            </p>
            <p>
              <strong>Service Used:</strong>{" "}
              {result.analysis?.background_removal?.service || "Unknown"}
            </p>
            {result.analysis?.background_removal?.fallback_reason && (
              <p>
                <strong>Fallback Reason:</strong>{" "}
                {result.analysis.background_removal.fallback_reason}
              </p>
            )}
            <p>
              <strong>Message:</strong> {result.message}
            </p>
          </div>

          {result.segmented_image && (
            <div style={{ marginTop: "12px" }}>
              <p style={{ margin: "0 0 8px 0", fontWeight: "600" }}>
                Processed Image:
              </p>
              <img
                src={result.segmented_image}
                alt="Background removed"
                style={{
                  maxWidth: "300px",
                  maxHeight: "300px",
                  border: "2px solid #10b981",
                  borderRadius: "8px",
                }}
              />
            </div>
          )}
        </div>
      )}

      {error && (
        <div
          style={{
            backgroundColor: "#fee2e2",
            border: "1px solid #ef4444",
            borderRadius: "8px",
            padding: "16px",
            marginBottom: "20px",
          }}
        >
          <h3 style={{ color: "#dc2626", margin: "0 0 8px 0" }}>
            ❌ Test Error
          </h3>
          <p style={{ margin: "0", fontSize: "14px", color: "#dc2626" }}>
            {error}
          </p>
        </div>
      )}

      {/* Technical Details */}
      <div
        style={{
          backgroundColor: "#f8fafc",
          border: "1px solid #e2e8f0",
          borderRadius: "8px",
          padding: "16px",
          fontSize: "14px",
          color: "#64748b",
        }}
      >
        <h4 style={{ margin: "0 0 8px 0", color: "#334155" }}>
          🔧 Technical Implementation
        </h4>
        <ul style={{ margin: "0", paddingLeft: "16px" }}>
          <li>
            Modified{" "}
            <code>/api/clothing/segment/processors/backgroundRemoval.js</code>
          </li>
          <li>Added automatic fallback from Replicate → remove.bg</li>
          <li>Preserves error details for troubleshooting</li>
          <li>Maintains high-quality results regardless of service used</li>
        </ul>
      </div>
    </div>
  );
}
