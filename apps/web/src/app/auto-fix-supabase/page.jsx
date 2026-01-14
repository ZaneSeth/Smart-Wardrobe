"use client";

import { useState, useEffect } from "react";

export default function AutoFixSupabase() {
  const [status, setStatus] = useState("ready"); // ready, running, success, error
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [logs, setLogs] = useState([]);

  const addLog = (message, type = "info") => {
    setLogs((prev) => [
      ...prev,
      { message, type, time: new Date().toLocaleTimeString() },
    ]);
  };

  const runAutoFix = async () => {
    setStatus("running");
    setError(null);
    setResult(null);
    setLogs([]);

    addLog("🚀 开始自动修复 Supabase 存储权限...", "info");

    try {
      addLog("🔧 调用自动修复 API...", "info");

      const response = await fetch("/api/fix-storage-policy", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      addLog("📊 收到修复结果", "success");

      setResult(data);

      // 分析结果
      if (data.success) {
        addLog("✅ 自动修复完成", "success");

        // 检查存储桶状态
        if (data.results.bucket_created) {
          addLog("📁 成功创建 clothing-images 存储桶", "success");
        } else {
          addLog("📁 存储桶已存在，跳过创建", "info");
        }

        // 检查策略状态
        const policies = data.results.policies || [];
        for (const policy of policies) {
          if (policy.status === "created") {
            addLog(`🔐 创建策略: ${policy.name}`, "success");
          } else if (policy.status === "exists") {
            addLog(`🔐 策略已存在: ${policy.name}`, "info");
          } else {
            addLog(`❌ 策略失败: ${policy.name} - ${policy.error}`, "error");
          }
        }

        // 检查上传测试
        if (data.results.upload_test?.success) {
          addLog("🧪 上传权限测试成功", "success");
          setStatus("success");
        } else {
          addLog(
            `🧪 上传测试失败: ${data.results.upload_test?.error}`,
            "error",
          );
          setStatus("error");
          setError("上传测试失败，权限可能仍有问题");
        }
      } else {
        throw new Error(data.error || "修复过程失败");
      }
    } catch (err) {
      console.error("Auto-fix error:", err);
      addLog(`❌ 修复失败: ${err.message}`, "error");
      setError(err.message);
      setStatus("error");
    }
  };

  // 自动运行修复
  useEffect(() => {
    runAutoFix();
  }, []);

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
      <h1
        style={{ color: "#1f2937", marginBottom: "20px", textAlign: "center" }}
      >
        🔧 Supabase 自动修复程序
      </h1>

      {/* 状态显示 */}
      <div
        style={{
          backgroundColor:
            status === "success"
              ? "#d1fae5"
              : status === "error"
                ? "#fee2e2"
                : status === "running"
                  ? "#dbeafe"
                  : "#f3f4f6",
          border: `1px solid ${
            status === "success"
              ? "#10b981"
              : status === "error"
                ? "#ef4444"
                : status === "running"
                  ? "#3b82f6"
                  : "#d1d5db"
          }`,
          borderRadius: "8px",
          padding: "16px",
          marginBottom: "20px",
          textAlign: "center",
        }}
      >
        <h2
          style={{
            margin: "0 0 8px 0",
            color:
              status === "success"
                ? "#065f46"
                : status === "error"
                  ? "#dc2626"
                  : status === "running"
                    ? "#1e40af"
                    : "#374151",
          }}
        >
          {status === "ready" && "⏳ 准备运行"}
          {status === "running" && "🔄 正在修复..."}
          {status === "success" && "✅ 修复完成！"}
          {status === "error" && "❌ 修复失败"}
        </h2>

        {status === "running" && (
          <div
            style={{
              animation: "spin 1s linear infinite",
              display: "inline-block",
              fontSize: "24px",
            }}
          >
            ⚙️
          </div>
        )}

        {status === "success" && (
          <p style={{ margin: "0", fontSize: "14px" }}>
            Supabase 存储权限已成功修复，现在可以正常上传文件了！
          </p>
        )}

        {status === "error" && (
          <p style={{ margin: "0", fontSize: "14px" }}>
            修复过程中遇到问题，请检查配置或手动修复。
          </p>
        )}
      </div>

      {/* 实时日志 */}
      <div
        style={{
          backgroundColor: "#1f2937",
          borderRadius: "8px",
          padding: "16px",
          marginBottom: "20px",
          fontFamily: "monospace",
          fontSize: "13px",
          maxHeight: "400px",
          overflowY: "auto",
        }}
      >
        <h3 style={{ color: "#f9fafb", margin: "0 0 12px 0" }}>📋 修复日志</h3>
        {logs.length === 0 && (
          <div style={{ color: "#9ca3af" }}>等待修复开始...</div>
        )}
        {logs.map((log, index) => (
          <div
            key={index}
            style={{
              color:
                log.type === "success"
                  ? "#34d399"
                  : log.type === "error"
                    ? "#f87171"
                    : "#d1d5db",
              marginBottom: "4px",
            }}
          >
            <span style={{ color: "#6b7280" }}>[{log.time}]</span> {log.message}
          </div>
        ))}
      </div>

      {/* 详细结果 */}
      {result && (
        <div
          style={{
            backgroundColor: "#f8fafc",
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            padding: "16px",
            marginBottom: "20px",
          }}
        >
          <h3 style={{ color: "#334155", margin: "0 0 12px 0" }}>
            📊 修复详情
          </h3>

          <div style={{ fontSize: "14px" }}>
            {/* 存储桶状态 */}
            <div style={{ marginBottom: "12px" }}>
              <strong>📁 存储桶状态:</strong>{" "}
              {result.results.bucket_created ? (
                <span style={{ color: "#10b981" }}>✅ 新创建</span>
              ) : (
                <span style={{ color: "#6b7280" }}>ℹ️ 已存在</span>
              )}
            </div>

            {/* 策略状态 */}
            <div style={{ marginBottom: "12px" }}>
              <strong>🔐 权限策略:</strong>
              <ul style={{ margin: "4px 0 0 20px" }}>
                {(result.results.policies || []).map((policy, index) => (
                  <li key={index} style={{ marginBottom: "2px" }}>
                    {policy.name}:{" "}
                    {policy.status === "created" ? (
                      <span style={{ color: "#10b981" }}>✅ 创建成功</span>
                    ) : policy.status === "exists" ? (
                      <span style={{ color: "#6b7280" }}>ℹ️ 已存在</span>
                    ) : (
                      <span style={{ color: "#ef4444" }}>
                        ❌ 失败 ({policy.error})
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* 测试结果 */}
            <div style={{ marginBottom: "12px" }}>
              <strong>🧪 上传测试:</strong>{" "}
              {result.results.upload_test?.success ? (
                <span style={{ color: "#10b981" }}>✅ 通过</span>
              ) : (
                <span style={{ color: "#ef4444" }}>
                  ❌ 失败 ({result.results.upload_test?.error})
                </span>
              )}
            </div>

            {/* 时间戳 */}
            <div style={{ fontSize: "12px", color: "#6b7280" }}>
              修复时间: {new Date(result.timestamp).toLocaleString()}
            </div>
          </div>
        </div>
      )}

      {/* 错误信息 */}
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
          <h3 style={{ color: "#dc2626", margin: "0 0 8px 0" }}>❌ 错误详情</h3>
          <code
            style={{
              backgroundColor: "#fef2f2",
              padding: "8px",
              borderRadius: "4px",
              display: "block",
              fontSize: "12px",
              wordBreak: "break-all",
            }}
          >
            {error}
          </code>
        </div>
      )}

      {/* 操作按钮 */}
      <div
        style={{
          display: "flex",
          gap: "12px",
          justifyContent: "center",
          marginTop: "20px",
        }}
      >
        <button
          onClick={runAutoFix}
          disabled={status === "running"}
          style={{
            backgroundColor: status === "running" ? "#9ca3af" : "#3b82f6",
            color: "white",
            border: "none",
            padding: "12px 24px",
            borderRadius: "8px",
            fontSize: "16px",
            fontWeight: "600",
            cursor: status === "running" ? "not-allowed" : "pointer",
            transition: "background-color 0.2s",
          }}
        >
          {status === "running" ? "修复中..." : "🔄 重新运行修复"}
        </button>

        <button
          onClick={() =>
            (window.location.href = "/fix-supabase-storage-permission")
          }
          style={{
            backgroundColor: "#6b7280",
            color: "white",
            border: "none",
            padding: "12px 24px",
            borderRadius: "8px",
            fontSize: "16px",
            fontWeight: "600",
            cursor: "pointer",
            transition: "background-color 0.2s",
          }}
        >
          📋 详细修复页面
        </button>
      </div>

      {/* 成功后的下一步 */}
      {status === "success" && (
        <div
          style={{
            backgroundColor: "#ecfdf5",
            border: "1px solid #10b981",
            borderRadius: "8px",
            padding: "16px",
            marginTop: "20px",
          }}
        >
          <h3 style={{ color: "#065f46", margin: "0 0 8px 0" }}>
            🎉 修复成功！
          </h3>
          <p
            style={{ margin: "0 0 8px 0", fontSize: "14px", color: "#065f46" }}
          >
            Supabase 存储权限已成功配置，你现在可以：
          </p>
          <ul
            style={{
              margin: "0",
              paddingLeft: "16px",
              fontSize: "14px",
              color: "#065f46",
            }}
          >
            <li>正常上传衣物图片</li>
            <li>使用背景移除功能</li>
            <li>保存处理后的图片到云存储</li>
          </ul>
        </div>
      )}

      <style jsx global>{`
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
