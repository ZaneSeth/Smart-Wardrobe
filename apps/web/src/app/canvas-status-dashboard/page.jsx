/**
 * 📊 Canvas状态仪表板
 * 实时监控Canvas环境状态和性能
 */

"use client";

import { useState, useEffect } from "react";

export default function CanvasStatusDashboard() {
  const [status, setStatus] = useState({
    canvas: "checking",
    api: "checking",
    processing: "checking",
  });
  const [metrics, setMetrics] = useState({
    lastCheck: null,
    responseTime: null,
    processingTime: null,
    successRate: null,
  });
  const [realTimeLog, setRealTimeLog] = useState([]);

  useEffect(() => {
    performFullCheck();
    const interval = setInterval(performQuickCheck, 30000); // 每30秒检查一次
    return () => clearInterval(interval);
  }, []);

  const addLog = (message, type = "info") => {
    const timestamp = new Date().toLocaleTimeString();
    setRealTimeLog((prev) => [
      { timestamp, message, type },
      ...prev.slice(0, 19), // 保持最新20条
    ]);
  };

  const performFullCheck = async () => {
    addLog("🔄 开始完整Canvas环境检查", "info");

    try {
      // 检查API可用性
      const startTime = Date.now();
      const response = await fetch("/api/add-background?action=test");
      const responseTime = Date.now() - startTime;

      const data = await response.json();

      if (response.ok) {
        setStatus((prev) => ({ ...prev, api: "online" }));
        addLog("✅ API连接正常", "success");

        if (data.canvas_available) {
          setStatus((prev) => ({ ...prev, canvas: "available" }));
          addLog("✅ Canvas库检测到", "success");

          // 测试实际处理
          await testProcessing();
        } else {
          setStatus((prev) => ({ ...prev, canvas: "unavailable" }));
          addLog("❌ Canvas库不可用", "error");
        }
      } else {
        setStatus((prev) => ({ ...prev, api: "offline" }));
        addLog("❌ API连接失败", "error");
      }

      setMetrics((prev) => ({
        ...prev,
        lastCheck: new Date(),
        responseTime: responseTime,
      }));
    } catch (error) {
      addLog(`❌ 检查失败: ${error.message}`, "error");
      setStatus((prev) => ({ ...prev, api: "error", canvas: "error" }));
    }
  };

  const testProcessing = async () => {
    try {
      const startTime = Date.now();

      const response = await fetch("/api/add-background", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transparent_image:
            "iVBORw0KGgoAAAANSUhEUgAAAGQAAABkCAYAAABw4pVUAAAAE0lEQVR4nO3BMQEAAADCoPVP7QwhoAAAeAMBfAABjshCIgAAAABJRU5ErkJggg==",
          background_color: "#4F46E5",
          size_info: { width: 100, height: 100 },
        }),
      });

      const result = await response.json();
      const processingTime = Date.now() - startTime;

      if (response.ok && result.success) {
        setStatus((prev) => ({ ...prev, processing: "working" }));
        addLog("✅ Canvas处理测试通过", "success");

        setMetrics((prev) => ({
          ...prev,
          processingTime: result.processing_time * 1000,
          successRate: 100,
        }));
      } else {
        setStatus((prev) => ({ ...prev, processing: "failed" }));
        addLog("❌ Canvas处理测试失败", "error");
      }
    } catch (error) {
      setStatus((prev) => ({ ...prev, processing: "error" }));
      addLog(`❌ 处理测试错误: ${error.message}`, "error");
    }
  };

  const performQuickCheck = async () => {
    try {
      const response = await fetch("/api/add-background?action=test");
      if (response.ok) {
        addLog("🔄 快速检查通过", "info");
      } else {
        addLog("⚠️ 快速检查发现问题", "warning");
      }
    } catch (error) {
      addLog("❌ 快速检查失败", "error");
    }
  };

  const getStatusInfo = (statusKey) => {
    const statusValue = status[statusKey];
    const configs = {
      canvas: {
        available: {
          color: "text-green-600",
          bg: "bg-green-100",
          icon: "✅",
          label: "Canvas可用",
        },
        unavailable: {
          color: "text-red-600",
          bg: "bg-red-100",
          icon: "❌",
          label: "Canvas不可用",
        },
        checking: {
          color: "text-yellow-600",
          bg: "bg-yellow-100",
          icon: "⏳",
          label: "检查中...",
        },
        error: {
          color: "text-red-600",
          bg: "bg-red-100",
          icon: "🚨",
          label: "检查错误",
        },
      },
      api: {
        online: {
          color: "text-green-600",
          bg: "bg-green-100",
          icon: "🟢",
          label: "API在线",
        },
        offline: {
          color: "text-red-600",
          bg: "bg-red-100",
          icon: "🔴",
          label: "API离线",
        },
        checking: {
          color: "text-yellow-600",
          bg: "bg-yellow-100",
          icon: "⏳",
          label: "检查中...",
        },
        error: {
          color: "text-red-600",
          bg: "bg-red-100",
          icon: "🚨",
          label: "API错误",
        },
      },
      processing: {
        working: {
          color: "text-green-600",
          bg: "bg-green-100",
          icon: "⚡",
          label: "处理正常",
        },
        failed: {
          color: "text-red-600",
          bg: "bg-red-100",
          icon: "❌",
          label: "处理失败",
        },
        checking: {
          color: "text-yellow-600",
          bg: "bg-yellow-100",
          icon: "⏳",
          label: "测试中...",
        },
        error: {
          color: "text-red-600",
          bg: "bg-red-100",
          icon: "🚨",
          label: "处理错误",
        },
      },
    };

    return configs[statusKey][statusValue] || configs[statusKey].checking;
  };

  const getLogColor = (type) => {
    switch (type) {
      case "success":
        return "text-green-600";
      case "error":
        return "text-red-600";
      case "warning":
        return "text-yellow-600";
      default:
        return "text-blue-600";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* 页头 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            📊 Canvas状态仪表板
          </h1>
          <p className="text-gray-600">实时监控Canvas环境状态和API性能指标</p>
        </div>

        {/* 状态卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {Object.entries({
            canvas: "Canvas库",
            api: "API服务",
            processing: "图像处理",
          }).map(([key, label]) => {
            const statusInfo = getStatusInfo(key);
            return (
              <div key={key} className="bg-white rounded-lg shadow-lg p-6">
                <div
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium mb-3 ${statusInfo.bg} ${statusInfo.color}`}
                >
                  <span className="mr-2">{statusInfo.icon}</span>
                  {statusInfo.label}
                </div>
                <h3 className="text-lg font-semibold text-gray-800">{label}</h3>
                <p className="text-sm text-gray-600 mt-1">
                  {key === "canvas"
                    ? "后端Canvas库状态"
                    : key === "api"
                      ? "API服务连通性"
                      : "图像处理功能状态"}
                </p>
              </div>
            );
          })}
        </div>

        {/* 性能指标 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">性能指标</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {metrics.responseTime ? `${metrics.responseTime}ms` : "-"}
              </div>
              <div className="text-sm text-gray-600">API响应时间</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {metrics.processingTime
                  ? `${Math.round(metrics.processingTime)}ms`
                  : "-"}
              </div>
              <div className="text-sm text-gray-600">图像处理时间</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {metrics.successRate ? `${metrics.successRate}%` : "-"}
              </div>
              <div className="text-sm text-gray-600">成功率</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {metrics.lastCheck
                  ? metrics.lastCheck.toLocaleTimeString()
                  : "-"}
              </div>
              <div className="text-sm text-gray-600">最后检查</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 控制面板 */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4">控制面板</h2>
            <div className="space-y-3">
              <button
                onClick={performFullCheck}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                🔄 完整检查
              </button>
              <button
                onClick={testProcessing}
                className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
              >
                🎨 测试图像处理
              </button>
              <button
                onClick={() =>
                  window.open("/canvas-environment-check", "_blank")
                }
                className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors"
              >
                🔧 详细环境检查
              </button>
            </div>
          </div>

          {/* 实时日志 */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4">实时日志</h2>
            <div className="bg-gray-50 rounded-lg p-4 h-64 overflow-y-auto">
              {realTimeLog.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  <div className="text-2xl mb-2">📋</div>
                  <p>日志将在这里显示</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {realTimeLog.map((log, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className={getLogColor(log.type)}>
                        {log.message}
                      </span>
                      <span className="text-gray-400">{log.timestamp}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Canvas安装状态 */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-800 mb-3">
            💡 Anything平台Canvas说明
          </h3>
          <div className="space-y-2 text-blue-700">
            <p>
              ✅ <strong>自动配置:</strong>{" "}
              Anything平台预配置Canvas库，无需手动安装
            </p>
            <p>
              ✅ <strong>环境管理:</strong> 平台自动处理所有依赖和环境配置
            </p>
            <p>
              ✅ <strong>版本控制:</strong> 使用稳定的Canvas版本，确保兼容性
            </p>
            <p>
              📊 <strong>监控:</strong> 本仪表板提供实时状态监控
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
