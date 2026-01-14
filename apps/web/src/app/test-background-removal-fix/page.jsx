"use client";

import { useState } from "react";

export default function TestBackgroundRemovalFix() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const testBackgroundRemoval = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      console.log("🧪 Testing background removal with sample data...");

      // 创建一个简单的测试图片数据
      const testImageData = {
        name: "测试衣物",
        category_id: 1,
        image_url:
          "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop",
        color: "蓝色",
        brand: "测试品牌",
        season: "spring_summer",
        auto_remove_background: true,
        processing_type: "rembg",
        keep_original: true,
      };

      console.log("📨 Sending test request:", testImageData);

      const response = await fetch("/api/clothing", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(testImageData),
      });

      console.log("📡 Response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log("✅ Response data:", data);

      setResult(data);
    } catch (err) {
      console.error("❌ Test failed:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const testRembgService = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      console.log("🧪 Testing rembg service directly...");

      const response = await fetch("/api/rembg?action=info");
      const data = await response.json();

      console.log("📡 rembg service info:", data);
      setResult(data);
    } catch (err) {
      console.error("❌ rembg service test failed:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            🔧 背景移除功能修复测试
          </h1>

          <div className="space-y-4 mb-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h2 className="text-lg font-semibold text-blue-900 mb-2">
                🎯 修复内容
              </h2>
              <ul className="text-blue-800 space-y-1">
                <li>
                  • 修复了服务器端自调用问题：直接调用内部函数而不是HTTP请求
                </li>
                <li>• 避免了 ECONNREFUSED 连接错误</li>
                <li>• 优化了背景移除处理流程：内部函数调用 → 更快响应</li>
                <li>• 增强了 rembg 服务的 fallback 机制：自动降级到 AI 处理</li>
                <li>• 改进了错误处理和日志记录</li>
              </ul>
            </div>

            <div className="flex gap-4">
              <button
                onClick={testBackgroundRemoval}
                disabled={loading}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "测试中..." : "🧪 测试背景移除功能"}
              </button>

              <button
                onClick={testRembgService}
                disabled={loading}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "检查中..." : "🔍 检查 rembg 服务状态"}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <h3 className="text-lg font-semibold text-red-900 mb-2">
                ❌ 错误信息
              </h3>
              <pre className="text-red-800 text-sm whitespace-pre-wrap">
                {error}
              </pre>
            </div>
          )}

          {result && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-green-900 mb-2">
                ✅ 测试结果
              </h3>
              <pre className="text-green-800 text-sm whitespace-pre-wrap overflow-auto max-h-96">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          )}

          <div className="mt-8 bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              📋 测试说明
            </h3>
            <div className="text-gray-700 space-y-2">
              <p>
                <strong>背景移除功能测试：</strong>{" "}
                发送一个包含背景移除选项的衣物创建请求
              </p>
              <p>
                <strong>rembg 服务状态：</strong> 检查 rembg
                微服务的连接状态和配置
              </p>
              <p>
                <strong>预期行为：</strong> 如果 rembg 服务未配置，应该自动
                fallback 到 AI 处理
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
