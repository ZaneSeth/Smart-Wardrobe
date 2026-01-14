"use client";

import React, { useState } from "react";

export default function TestDoubaoFixed() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const addResult = (result) => {
    setResults((prev) => [
      ...prev,
      {
        ...result,
        timestamp: new Date().toLocaleTimeString(),
      },
    ]);
  };

  // 测试1: 纯文生视频
  const testTextToVideo = async () => {
    addResult({ type: "info", message: "🔍 开始测试: 纯文生视频" });
    setLoading(true);

    try {
      const response = await fetch("/api/video-generation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          // 不提供userPhotoUrl，只用文本
          userPhotoUrl: null,
          clothingItems: [{ name: "白色T恤" }],
          prompt: "一个模特试穿白色T恤，自然的姿态，专业时装摄影风格",
          options: {
            ratio: "9:16",
            resolution: "720p",
            duration: 5,
            framerate: 24,
          },
        }),
      });

      const data = await response.json();

      if (response.ok) {
        addResult({
          type: "success",
          message: `✅ 文生视频任务创建成功`,
          data: {
            taskId: data.taskId,
            status: data.status,
            modelId: data.modelId,
          },
        });

        // 开始轮询状态
        if (data.taskId) {
          pollTaskStatus(data.taskId, "文生视频");
        }
      } else {
        addResult({
          type: "error",
          message: `❌ 文生视频失败: ${data.error}`,
          data: {
            details: data.details,
            suggestions: data.suggestions,
            errorType: data.errorType,
          },
        });
      }
    } catch (error) {
      addResult({
        type: "error",
        message: `❌ 文生视频请求失败: ${error.message}`,
      });
    }

    setLoading(false);
  };

  // 测试2: 图生视频（使用可靠的公共图片URL）
  const testImageToVideo = async () => {
    // 使用Unsplash的可靠图片URL
    const publicImageUrl =
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=600&fit=crop";

    addResult({
      type: "info",
      message: "🔍 开始测试: 图生视频",
      data: { imageUrl: publicImageUrl },
    });
    setLoading(true);

    try {
      const response = await fetch("/api/video-generation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userPhotoUrl: publicImageUrl,
          clothingItems: [{ name: "黑色夹克" }],
          prompt:
            "模特试穿黑色夹克，自然的姿态和表情，展示服装效果，专业时装摄影风格",
          options: {
            ratio: "9:16",
            resolution: "720p",
            duration: 6,
            framerate: 24,
          },
        }),
      });

      const data = await response.json();

      if (response.ok) {
        addResult({
          type: "success",
          message: `✅ 图生视频任务创建成功`,
          data: {
            taskId: data.taskId,
            status: data.status,
            modelId: data.modelId,
            modelType: data.modelType,
          },
        });

        // 开始轮询状态
        if (data.taskId) {
          pollTaskStatus(data.taskId, "图生视频");
        }
      } else {
        addResult({
          type: "error",
          message: `❌ 图生视频失败: ${data.error}`,
          data: {
            details: data.details,
            suggestions: data.suggestions,
            errorType: data.errorType,
            urlTestResult: data.urlTestResult,
          },
        });
      }
    } catch (error) {
      addResult({
        type: "error",
        message: `❌ 图生视频请求失败: ${error.message}`,
      });
    }

    setLoading(false);
  };

  // 轮询任务状态
  const pollTaskStatus = async (taskId, testType) => {
    const maxAttempts = 20;
    let attempts = 0;

    const poll = async () => {
      if (attempts >= maxAttempts) {
        addResult({
          type: "warning",
          message: `⏱️ ${testType}任务轮询超时，停止查询`,
        });
        return;
      }

      attempts++;

      try {
        const response = await fetch(`/api/video-generation?taskId=${taskId}`);
        const data = await response.json();

        addResult({
          type: "info",
          message: `📊 ${testType}任务状态 (${attempts}/${maxAttempts}): ${data.status} - ${data.progress || 0}%`,
          data: {
            taskId: data.taskId,
            status: data.status,
            progress: data.progress,
            hasVideo: !!data.videoUrl,
          },
        });

        if (data.status === "succeeded" && data.videoUrl) {
          addResult({
            type: "success",
            message: `🎉 ${testType}生成成功！`,
            data: {
              videoUrl: data.videoUrl,
              usage: data.usage,
            },
          });
          return;
        } else if (data.status === "failed") {
          addResult({
            type: "error",
            message: `❌ ${testType}生成失败`,
            data: { error: data.error },
          });
          return;
        } else if (["created", "queued", "running"].includes(data.status)) {
          // 继续轮询
          setTimeout(poll, 3000);
        }
      } catch (error) {
        addResult({
          type: "error",
          message: `❌ ${testType}状态查询失败: ${error.message}`,
        });
      }
    };

    poll();
  };

  const clearResults = () => {
    setResults([]);
  };

  return (
    <div
      style={{
        padding: "20px",
        fontFamily: "monospace",
        backgroundColor: "#f8f9fa",
      }}
    >
      <h1
        style={{
          color: "#333",
          borderBottom: "2px solid #ddd",
          paddingBottom: "10px",
        }}
      >
        豆包视频生成API - 完全修复版测试
      </h1>

      <div style={{ marginBottom: "20px" }}>
        <button
          onClick={testTextToVideo}
          disabled={loading}
          style={{
            padding: "10px 20px",
            margin: "0 10px 10px 0",
            backgroundColor: loading ? "#ccc" : "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "测试中..." : "测试1: 纯文生视频"}
        </button>

        <button
          onClick={testImageToVideo}
          disabled={loading}
          style={{
            padding: "10px 20px",
            margin: "0 10px 10px 0",
            backgroundColor: loading ? "#ccc" : "#28a745",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "测试中..." : "测试2: 图生视频 (Unsplash图片)"}
        </button>

        <button
          onClick={clearResults}
          style={{
            padding: "10px 20px",
            margin: "0 10px 10px 0",
            backgroundColor: "#6c757d",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          清空结果
        </button>
      </div>

      <div
        style={{
          backgroundColor: "#fff",
          border: "1px solid #ddd",
          borderRadius: "4px",
          maxHeight: "600px",
          overflowY: "auto",
        }}
      >
        <div
          style={{
            padding: "10px",
            backgroundColor: "#f1f1f1",
            borderBottom: "1px solid #ddd",
            fontWeight: "bold",
          }}
        >
          测试结果 ({results.length} 条)
        </div>

        {results.length === 0 ? (
          <div style={{ padding: "20px", textAlign: "center", color: "#666" }}>
            点击上方按钮开始测试
          </div>
        ) : (
          results.map((result, index) => (
            <div
              key={index}
              style={{
                padding: "10px",
                borderBottom: "1px solid #eee",
                backgroundColor:
                  result.type === "success"
                    ? "#d4edda"
                    : result.type === "error"
                      ? "#f8d7da"
                      : result.type === "warning"
                        ? "#fff3cd"
                        : "#d1ecf1",
              }}
            >
              <div
                style={{
                  fontSize: "12px",
                  color: "#666",
                  marginBottom: "4px",
                }}
              >
                {result.timestamp}
              </div>

              <div style={{ marginBottom: "8px" }}>{result.message}</div>

              {result.data && (
                <details style={{ fontSize: "12px", color: "#555" }}>
                  <summary style={{ cursor: "pointer", fontWeight: "bold" }}>
                    查看详细数据
                  </summary>
                  <pre
                    style={{
                      marginTop: "8px",
                      padding: "8px",
                      backgroundColor: "#f8f9fa",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      overflow: "auto",
                    }}
                  >
                    {JSON.stringify(result.data, null, 2)}
                  </pre>
                </details>
              )}
            </div>
          ))
        )}
      </div>

      <div
        style={{
          marginTop: "20px",
          padding: "15px",
          backgroundColor: "#e9ecef",
          borderRadius: "4px",
          fontSize: "12px",
        }}
      >
        <h3>修复内容说明:</h3>
        <ul>
          <li>✅ 移除了提示词中的 --ratio、--duration 等不支持的参数</li>
          <li>✅ 更换为 doubao-seedance-1-0-lite-i2v 模型</li>
          <li>✅ 添加图片URL可访问性预检测</li>
          <li>✅ 使用真实的Unsplash图片URL替代placeholder</li>
          <li>✅ 增强了错误处理和诊断信息</li>
          <li>✅ 支持纯文生视频和图生视频两种模式</li>
        </ul>
      </div>
    </div>
  );
}
