"use client";

import React, { useState, useEffect } from "react";

export default function CheckTaskStatus() {
  const [taskId, setTaskId] = useState("c5a2f1b4-f47b-4988-9dee-e05aea07ee40"); // Your current task
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);

  const queryStatus = async () => {
    if (!taskId) return;

    setLoading(true);
    try {
      // Test both endpoints to see which one works
      const [oldEndpoint, newEndpoint] = await Promise.allSettled([
        fetch(`/api/doubao-video-test?taskId=${taskId}`),
        fetch(`/api/video-generation?taskId=${taskId}`),
      ]);

      let result = null;
      let endpoint = "";

      // Check old endpoint first
      if (oldEndpoint.status === "fulfilled" && oldEndpoint.value.ok) {
        result = await oldEndpoint.value.json();
        endpoint = "doubao-video-test (旧)";
      }
      // Then check new endpoint
      else if (newEndpoint.status === "fulfilled" && newEndpoint.value.ok) {
        result = await newEndpoint.value.json();
        endpoint = "video-generation (新)";
      }

      if (result) {
        setStatus({
          ...result,
          endpoint,
          timestamp: new Date().toLocaleTimeString(),
        });
      } else {
        setStatus({
          error: "两个端点都无法查询任务状态",
          timestamp: new Date().toLocaleTimeString(),
        });
      }
    } catch (error) {
      setStatus({
        error: error.message,
        timestamp: new Date().toLocaleTimeString(),
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    let interval;
    if (autoRefresh) {
      interval = setInterval(queryStatus, 3000);
    }
    return () => clearInterval(interval);
  }, [autoRefresh, taskId]);

  const toggleAutoRefresh = () => {
    setAutoRefresh(!autoRefresh);
    if (!autoRefresh) {
      queryStatus(); // Start immediately
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "monospace" }}>
      <h1>🔍 检查任务状态</h1>

      <div style={{ marginBottom: "20px" }}>
        <label>任务ID:</label>
        <input
          type="text"
          value={taskId}
          onChange={(e) => setTaskId(e.target.value)}
          style={{
            width: "300px",
            padding: "8px",
            margin: "0 10px",
            border: "1px solid #ccc",
            borderRadius: "4px",
          }}
        />

        <button
          onClick={queryStatus}
          disabled={loading || !taskId}
          style={{
            padding: "8px 16px",
            margin: "0 5px",
            backgroundColor: loading ? "#ccc" : "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "查询中..." : "查询状态"}
        </button>

        <button
          onClick={toggleAutoRefresh}
          style={{
            padding: "8px 16px",
            backgroundColor: autoRefresh ? "#dc3545" : "#28a745",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          {autoRefresh ? "🔄 停止自动刷新" : "🔄 开启自动刷新"}
        </button>
      </div>

      {status && (
        <div
          style={{
            backgroundColor: "#f8f9fa",
            border: "1px solid #ddd",
            borderRadius: "4px",
            padding: "15px",
            marginBottom: "20px",
          }}
        >
          <h3>📊 任务状态结果 ({status.timestamp})</h3>
          {status.endpoint && (
            <p>
              <strong>查询端点:</strong> {status.endpoint}
            </p>
          )}

          {status.error ? (
            <div style={{ color: "red" }}>
              <strong>错误:</strong> {status.error}
            </div>
          ) : (
            <div>
              <p>
                <strong>任务ID:</strong> {status.taskId || taskId}
              </p>
              <p>
                <strong>状态:</strong>
                <span
                  style={{
                    color:
                      status.status === "succeeded"
                        ? "green"
                        : status.status === "failed"
                          ? "red"
                          : "blue",
                    fontWeight: "bold",
                    marginLeft: "10px",
                  }}
                >
                  {status.status}
                </span>
              </p>
              <p>
                <strong>进度:</strong> {status.progress || 0}%
              </p>

              {status.videoUrl && (
                <div
                  style={{
                    marginTop: "15px",
                    padding: "10px",
                    backgroundColor: "#d4edda",
                    border: "1px solid #c3e6cb",
                    borderRadius: "4px",
                  }}
                >
                  <h4 style={{ color: "green" }}>🎉 视频生成成功!</h4>
                  <video
                    controls
                    style={{ width: "100%", maxWidth: "400px" }}
                    src={status.videoUrl}
                  >
                    Your browser does not support the video tag.
                  </video>
                  <br />
                  <a
                    href={status.videoUrl}
                    download
                    style={{
                      display: "inline-block",
                      marginTop: "10px",
                      padding: "8px 16px",
                      backgroundColor: "#28a745",
                      color: "white",
                      textDecoration: "none",
                      borderRadius: "4px",
                    }}
                  >
                    📥 下载视频
                  </a>
                </div>
              )}

              {status.error && (
                <div style={{ color: "red", marginTop: "10px" }}>
                  <strong>任务错误:</strong> {status.error}
                </div>
              )}
            </div>
          )}

          <details style={{ marginTop: "15px" }}>
            <summary style={{ cursor: "pointer", fontWeight: "bold" }}>
              🔍 查看完整响应
            </summary>
            <pre
              style={{
                marginTop: "10px",
                padding: "10px",
                backgroundColor: "#f1f1f1",
                border: "1px solid #ccc",
                borderRadius: "4px",
                overflow: "auto",
                fontSize: "12px",
              }}
            >
              {JSON.stringify(status, null, 2)}
            </pre>
          </details>
        </div>
      )}

      <div
        style={{
          backgroundColor: "#fff3cd",
          border: "1px solid #ffeaa7",
          borderRadius: "4px",
          padding: "15px",
        }}
      >
        <h3>📝 说明</h3>
        <ul>
          <li>
            您的任务ID已预填入: <code>{taskId}</code>
          </li>
          <li>这个页面会同时测试旧端点和新端点</li>
          <li>如果任务正在运行，建议开启自动刷新</li>
          <li>成功后可以直接在页面播放和下载视频</li>
        </ul>
      </div>
    </div>
  );
}
