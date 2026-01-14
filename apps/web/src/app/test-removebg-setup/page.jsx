/**
 * 🎯 Remove.bg 配置测试页面
 * 帮助用户验证Remove.bg API配置和功能
 */
"use client";
import { useState } from "react";

export default function TestRemoveBgSetup() {
  const [apiStatus, setApiStatus] = useState(null);
  const [testImage, setTestImage] = useState(null);
  const [processedImage, setProcessedImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 检查API配置状态
  const checkApiStatus = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/removebg?action=info");
      const data = await response.json();
      setApiStatus(data);
      setError(null);
    } catch (err) {
      setError(`检查API状态失败: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // 处理图片选择
  const handleImageSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setTestImage(e.target.result);
        setProcessedImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  // 测试背景移除
  const testBackgroundRemoval = async () => {
    if (!testImage) {
      setError("请先选择一张图片");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/removebg", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: testImage,
          size: "auto",
        }),
      });

      const data = await response.json();

      if (data.success && data.segmented_image_url) {
        setProcessedImage(data.segmented_image_url);
        setError(null);
      } else {
        setError(data.error || "处理失败");
      }
    } catch (err) {
      setError(`处理失败: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* 标题 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            🎯 Remove.bg 配置测试
          </h1>
          <p className="text-gray-600">
            验证Remove.bg API配置并测试背景移除功能
          </p>
        </div>

        {/* Step 1: 检查API状态 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            📋 Step 1: 检查API配置
          </h2>

          <button
            onClick={checkApiStatus}
            disabled={loading}
            className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50"
          >
            {loading ? "检查中..." : "检查API状态"}
          </button>

          {apiStatus && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-2">API状态:</h3>
              <div className="space-y-2 text-sm">
                <p>
                  <strong>状态:</strong> {apiStatus.status}
                </p>
                <p>
                  <strong>API密钥:</strong>
                  <span
                    className={
                      apiStatus.api_key_status === "configured"
                        ? "text-green-600"
                        : "text-red-600"
                    }
                  >
                    {apiStatus.api_key_status === "configured"
                      ? " ✅ 已配置"
                      : " ❌ 未配置"}
                  </span>
                </p>

                {apiStatus.api_key_status === "not_configured" && (
                  <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <h4 className="font-medium text-red-800 mb-2">
                      ⚠️ 需要配置API密钥
                    </h4>
                    <ol className="text-red-700 text-sm space-y-1">
                      <li>
                        1. 访问{" "}
                        <a
                          href="https://www.remove.bg/api"
                          target="_blank"
                          className="underline"
                        >
                          https://www.remove.bg/api
                        </a>
                      </li>
                      <li>2. 注册并获取免费API密钥</li>
                      <li>
                        3. 在Project Settings → Secrets中添加:{" "}
                        <code className="bg-red-100 px-1">
                          REMOVEBG_API_KEY
                        </code>
                      </li>
                      <li>4. 重新加载此页面</li>
                    </ol>
                  </div>
                )}

                {apiStatus.api_key_status === "configured" && (
                  <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <h4 className="font-medium text-green-800 mb-2">
                      ✅ API配置成功
                    </h4>
                    <div className="text-green-700 text-sm space-y-1">
                      <p>
                        <strong>密钥预览:</strong>{" "}
                        {apiStatus.api_info?.key_preview}
                      </p>
                      <p>
                        <strong>免费额度:</strong> 每月50张图片
                      </p>
                      <p>
                        <strong>支持格式:</strong> JPG, PNG, WebP
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Step 2: 测试背景移除 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            🧪 Step 2: 测试背景移除
          </h2>

          <div className="space-y-4">
            {/* 图片选择 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                选择测试图片:
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
            </div>

            {/* 图片预览 */}
            {testImage && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">
                    原图:
                  </h4>
                  <img
                    src={testImage}
                    alt="Original"
                    className="w-full max-w-xs h-auto border rounded-lg"
                  />
                </div>

                {processedImage && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">
                      处理后:
                    </h4>
                    <img
                      src={processedImage}
                      alt="Processed"
                      className="w-full max-w-xs h-auto border rounded-lg"
                    />
                  </div>
                )}
              </div>
            )}

            {/* 处理按钮 */}
            {testImage && (
              <button
                onClick={testBackgroundRemoval}
                disabled={
                  loading ||
                  !apiStatus ||
                  apiStatus.api_key_status !== "configured"
                }
                className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "处理中..." : "🎯 移除背景"}
              </button>
            )}
          </div>

          {/* 错误显示 */}
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}
        </div>

        {/* 使用说明 */}
        <div className="bg-blue-50 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            📚 使用说明
          </h2>
          <div className="space-y-3 text-sm text-gray-700">
            <div>
              <strong>🎯 Remove.bg优势:</strong>
              <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                <li>专业AI背景移除，处理质量极高</li>
                <li>支持人物、产品、动物、汽车等多种类型</li>
                <li>每月免费50张，足够个人使用</li>
                <li>API稳定可靠，处理速度快</li>
              </ul>
            </div>

            <div>
              <strong>💡 最佳实践:</strong>
              <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                <li>使用高质量、清晰的原图效果更好</li>
                <li>主体与背景对比明显的图片处理效果最佳</li>
                <li>避免复杂背景和主体重叠的情况</li>
              </ul>
            </div>

            <div>
              <strong>🔧 配置完成后:</strong>
              <p className="ml-4 mt-1">
                返回你的衣橱APP，"智能移除背景"功能将使用Remove.bg专业服务！
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
