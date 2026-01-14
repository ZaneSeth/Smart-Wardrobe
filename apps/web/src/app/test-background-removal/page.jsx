"use client";

import { useState } from "react";

export default function TestBackgroundRemoval() {
  const [image, setImage] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [serviceType, setServiceType] = useState("auto"); // 'auto', 'removebg', 'rembg', 'simple'

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async () => {
    if (!image) return;

    setProcessing(true);
    setError(null);
    setResult(null);

    try {
      let endpoint = "/api/rembg-simple";
      let payload = {
        image: image,
        model: "simple",
      };

      if (serviceType === "removebg") {
        endpoint = "/api/removebg";
        payload = {
          image: image,
          size: "auto",
        };
      } else if (serviceType === "rembg") {
        endpoint = "/api/rembg";
        payload = {
          image: image,
          model: "isnet-general-use",
        };
      } else if (serviceType === "auto") {
        // 智能选择：先尝试Remove.bg，再尝试rembg，最后使用简化版
        endpoint = "/api/removebg";
        payload = {
          image: image,
          size: "auto",
        };
      }

      console.log("🎯 调用背景移除服务:", endpoint);
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        if (serviceType === "auto") {
          // 尝试fallback到rembg
          console.log("⚠️ 尝试rembg服务...");
          const rembgResponse = await fetch("/api/rembg", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              image: image,
              model: "isnet-general-use",
            }),
          });

          if (!rembgResponse.ok) {
            // 最后尝试简化版
            console.log("⚠️ 尝试简化版背景移除...");
            const fallbackResponse = await fetch("/api/rembg-simple", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                image: image,
                model: "simple",
              }),
            });

            if (!fallbackResponse.ok) {
              throw new Error("所有背景移除服务都不可用");
            }

            const fallbackData = await fallbackResponse.json();
            setResult(fallbackData);
            return;
          }

          const rembgData = await rembgResponse.json();
          setResult(rembgData);
          return;
        }

        throw new Error(`API错误: ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error("❌ 背景移除失败:", err);
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
            🎯 背景移除服务测试
          </h1>

          {/* 服务类型选择 */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              选择背景移除服务:
            </label>
            <div className="flex gap-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="serviceType"
                  value="auto"
                  checked={serviceType === "auto"}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="mr-2"
                />
                智能选择 (推荐)
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="serviceType"
                  value="removebg"
                  checked={serviceType === "removebg"}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="mr-2"
                />
                Remove.bg
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="serviceType"
                  value="rembg"
                  checked={serviceType === "rembg"}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="mr-2"
                />
                完整版 rembg
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="serviceType"
                  value="simple"
                  checked={serviceType === "simple"}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="mr-2"
                />
                简化版处理
              </label>
            </div>
          </div>

          {/* 图片上传 */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              上传图片:
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>

          {/* 原始图片预览 */}
          {image && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-2">📷 原始图片</h3>
              <div className="border rounded-lg p-4 bg-gray-50">
                <img
                  src={image}
                  alt="Original"
                  className="max-w-full h-auto max-h-64 mx-auto rounded-lg"
                />
              </div>
            </div>
          )}

          {/* 处理按钮 */}
          <div className="text-center mb-6">
            <button
              onClick={processImage}
              disabled={!image || processing}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200"
            >
              {processing ? "⏳ 处理中..." : "🎯 开始背景移除"}
            </button>
          </div>

          {/* 错误信息 */}
          {error && (
            <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
              <h4 className="font-semibold">❌ 处理失败</h4>
              <p>{error}</p>
            </div>
          )}

          {/* 处理结果 */}
          {result && (
            <div className="space-y-6">
              {/* 成功信息 */}
              <div className="p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
                <h4 className="font-semibold">✅ 处理成功</h4>
                <p>{result.message || "背景移除完成"}</p>
                {result.analysis && (
                  <div className="mt-2 text-sm">
                    <p>🤖 模型: {result.analysis.model_used}</p>
                    <p>⏱️ 处理时间: {result.analysis.processing_time}秒</p>
                    <p>📊 质量等级: {result.analysis.quality_level}</p>
                    <p>
                      🎯 置信度: {(result.analysis.confidence * 100).toFixed(1)}
                      %
                    </p>
                  </div>
                )}
              </div>

              {/* 结果图片对比 */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold mb-2">📷 原始图片</h3>
                  <div className="border rounded-lg p-4 bg-gray-50">
                    <img
                      src={image}
                      alt="Original"
                      className="w-full h-auto rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-2">✨ 处理后</h3>
                  <div className="border rounded-lg p-4 bg-gray-50">
                    {result.segmented_image_url && (
                      <img
                        src={result.segmented_image_url}
                        alt="Processed"
                        className="w-full h-auto rounded-lg"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* 详细信息 */}
              {result.metadata && (
                <div className="p-4 bg-gray-100 rounded-lg">
                  <h4 className="font-semibold mb-2">📊 处理详情</h4>
                  <div className="text-sm space-y-1">
                    <p>
                      <strong>处理类型:</strong> {result.processing_type}
                    </p>
                    <p>
                      <strong>服务类型:</strong> {result.metadata.service_type}
                    </p>
                    <p>
                      <strong>处理版本:</strong>{" "}
                      {result.metadata.processing_version}
                    </p>
                    <p>
                      <strong>时间戳:</strong>{" "}
                      {new Date(result.metadata.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 服务状态信息 */}
          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold mb-2">ℹ️ 服务说明</h4>
            <div className="text-sm space-y-2">
              <p>
                <strong>智能选择:</strong>{" "}
                先尝试完整版rembg，失败时自动使用简化版
              </p>
              <p>
                <strong>完整版 rembg:</strong>{" "}
                使用专业AI模型，需要部署Python服务
              </p>
              <p>
                <strong>简化版处理:</strong>{" "}
                内置基础处理，响应快速，无需额外部署
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
