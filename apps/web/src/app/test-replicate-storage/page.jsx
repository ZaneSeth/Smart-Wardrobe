"use client";

import { useState, useRef } from "react";

// 图片压缩函数
const compressImage = async (file, maxSizeKB = 1024, quality = 0.8) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();

      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        // 限制最大尺寸
        const maxDimension = 2048;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = (height / width) * maxDimension;
            width = maxDimension;
          } else {
            width = (width / height) * maxDimension;
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("压缩失败"));
              return;
            }

            const sizeKB = Math.round(blob.size / 1024);
            console.log(`✅ 图片压缩完成: ${sizeKB}KB (质量: ${quality})`);

            if (sizeKB > maxSizeKB && quality > 0.3) {
              console.log(`⚠️ 图片仍然过大，降低质量重新压缩...`);
              const newFile = new File([blob], file.name, {
                type: "image/jpeg",
              });
              compressImage(newFile, maxSizeKB, quality - 0.1)
                .then(resolve)
                .catch(reject);
            } else {
              resolve(blob);
            }
          },
          "image/jpeg",
          quality,
        );
      };

      img.onerror = () => reject(new Error("图片加载失败"));
      img.src = e.target.result;
    };

    reader.onerror = () => reject(new Error("文件读取失败"));
    reader.readAsDataURL(file);
  });
};

// Replicate 模型配置
const REPLICATE_MODELS = [
  {
    name: "u2net",
    label: "U²-Net (通用)",
    description: "通用抠图模型，适合多种物体",
  },
  {
    name: "u2netcloth",
    label: "U²-Net-Cloth (服装专用)",
    description: "专门针对服装优化的模型",
  },
  {
    name: "u2netp",
    label: "U²-Net-P (轻量)",
    description: "轻量版本，处理速度更快",
  },
  {
    name: "silueta",
    label: "Silueta",
    description: "人像剪影专用模型",
  },
];

export default function TestReplicateStoragePage() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [compressionInfo, setCompressionInfo] = useState(null);
  const [logs, setLogs] = useState([]);
  const [selectedModel, setSelectedModel] = useState("u2netcloth");
  const [alphaMatting, setAlphaMatting] = useState(false);
  const [clothingItemId, setClothingItemId] = useState("");
  const fileInputRef = useRef(null);

  // 添加日志
  const addLog = (type, message, data = null) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [
      ...prev,
      {
        type,
        message,
        data,
        timestamp,
        id: Date.now() + Math.random(),
      },
    ]);
    console.log(`[${type.toUpperCase()}] ${message}`, data || "");
  };

  // 清除日志
  const clearLogs = () => {
    setLogs([]);
    console.clear();
  };

  // 处理文件选择
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setError("请选择图片文件");
        return;
      }

      if (file.size > 50 * 1024 * 1024) {
        setError("图片文件过大，请选择小于50MB的图片");
        return;
      }

      setSelectedFile(file);
      setError(null);
      setCompressionInfo(null);

      const url = URL.createObjectURL(file);
      setPreviewUrl(url);

      addLog("info", "文件选择成功", {
        name: file.name,
        size: `${Math.round(file.size / 1024)}KB`,
        type: file.type,
      });
    }
  };

  // 清除选择的文件
  const clearFile = () => {
    setSelectedFile(null);
    setPreviewUrl("");
    setUploadedImageUrl("");
    setCompressionInfo(null);
    setResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    addLog("info", "已清除文件选择");
  };

  // 上传图片到服务器
  const uploadImage = async () => {
    if (!selectedFile) {
      setError("请先选择图片");
      return;
    }

    setUploading(true);
    setError(null);
    addLog("info", "开始上传图片...");

    try {
      const originalSizeKB = Math.round(selectedFile.size / 1024);
      addLog("info", `原始文件大小: ${originalSizeKB}KB`);

      let fileToUpload = selectedFile;

      // 图片压缩
      if (originalSizeKB > 1024) {
        addLog("info", "图片较大，开始压缩...");
        const compressedBlob = await compressImage(selectedFile, 1024, 0.8);
        const compressedSizeKB = Math.round(compressedBlob.size / 1024);

        fileToUpload = new File([compressedBlob], selectedFile.name, {
          type: "image/jpeg",
        });

        const ratio = ((1 - compressedSizeKB / originalSizeKB) * 100).toFixed(
          1,
        );
        setCompressionInfo({
          original: originalSizeKB,
          compressed: compressedSizeKB,
          ratio: ratio,
        });

        addLog("success", "图片压缩完成", {
          original: `${originalSizeKB}KB`,
          compressed: `${compressedSizeKB}KB`,
          ratio: `${ratio}%`,
        });
      }

      const formData = new FormData();
      formData.append("file", fileToUpload);
      formData.append(
        "options",
        JSON.stringify({
          folder: "test-replicate-storage",
          bucket: "clothing-images",
        }),
      );

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.details || data.error || "上传失败");
      }

      setUploadedImageUrl(data.url);
      addLog("success", "图片上传成功", { url: data.url });
    } catch (err) {
      console.error("❌ Upload error:", err);
      setError(`上传失败: ${err.message}`);
      addLog("error", "图片上传失败", { error: err.message });
    } finally {
      setUploading(false);
    }
  };

  // 测试Replicate抠图和存储
  const testReplicateStorage = async () => {
    if (!uploadedImageUrl) {
      setError("请先上传图片");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    addLog("info", "开始Replicate抠图测试...");

    try {
      const requestBody = {
        image_url: uploadedImageUrl,
        model: selectedModel,
        alpha_matting: alphaMatting,
        test_mode: true, // 标识这是测试请求
      };

      // 如果提供了服装项目ID，则使用完整流程
      if (clothingItemId) {
        requestBody.clothing_item_id = parseInt(clothingItemId);
        addLog("info", "使用完整流程（更新数据库）", {
          clothing_item_id: clothingItemId,
        });
      } else {
        addLog("info", "使用测试模式（不更新数据库）");
      }

      addLog("info", "发送Replicate请求", {
        model: selectedModel,
        alpha_matting: alphaMatting,
        image_url: uploadedImageUrl,
      });

      const startTime = Date.now();

      const response = await fetch("/api/clothing/remove-bg", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();
      const totalTime = Date.now() - startTime;

      addLog("info", `API响应完成 (${totalTime}ms)`, {
        status: response.status,
      });

      if (!response.ok) {
        throw new Error(data.details || data.error || "Unknown error");
      }

      setResult(data);
      addLog("success", "Replicate抠图成功", {
        duration: `${totalTime}ms`,
        original_url: data.original_url,
        processed_url: data.processed_url,
        storage_info: data.storage_info,
      });
    } catch (err) {
      console.error("❌ Error:", err);
      setError(err.message);
      addLog("error", "Replicate抠图失败", { error: err.message });
    } finally {
      setLoading(false);
    }
  };

  // 测试配置
  const testConfiguration = async () => {
    addLog("info", "测试Replicate配置...");

    try {
      const response = await fetch("/api/replicate-test");
      const data = await response.json();

      if (response.ok) {
        addLog("success", "配置测试通过", data);
      } else {
        addLog("error", "配置测试失败", data);
      }
    } catch (err) {
      addLog("error", "配置测试错误", { error: err.message });
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">
          🚀 Replicate 抠图存储测试中心
        </h1>

        <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-3">
            🎯 测试功能
          </h2>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <h3 className="font-semibold text-blue-800 mb-2">✨ 核心功能</h3>
              <ul className="space-y-1 text-gray-700">
                <li>• Replicate API 多模型抠图</li>
                <li>• Supabase Storage 自动存储</li>
                <li>• 数据库自动更新（可选）</li>
                <li>• 完整日志追踪</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-purple-800 mb-2">
                🔧 测试模式
              </h3>
              <ul className="space-y-1 text-gray-700">
                <li>• 纯抠图测试（不更新数据库）</li>
                <li>• 完整流程测试（需要服装ID）</li>
                <li>• 多模型对比测试</li>
                <li>• 配置验证测试</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* 左侧：控制面板 */}
          <div className="space-y-6">
            {/* 配置测试 */}
            <div className="bg-yellow-50 p-4 rounded-lg">
              <h3 className="font-semibold text-yellow-800 mb-2">
                🔧 配置测试
              </h3>
              <button
                onClick={testConfiguration}
                className="w-full px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors font-medium"
              >
                测试 Replicate 配置
              </button>
            </div>

            {/* 文件上传 */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold text-gray-800 mb-3">📁 图片上传</h3>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />

              {selectedFile && (
                <div className="mt-3 flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <span className="text-green-800 text-sm">
                      📎 {selectedFile.name}
                    </span>
                    <span className="text-green-600 text-xs">
                      ({(selectedFile.size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                  <button
                    onClick={clearFile}
                    className="text-red-600 hover:text-red-800 text-sm"
                  >
                    ✕
                  </button>
                </div>
              )}

              {compressionInfo && (
                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm font-medium text-blue-800 mb-1">
                    🗜️ 图片已压缩
                  </p>
                  <p className="text-xs text-blue-600">
                    {compressionInfo.original}KB → {compressionInfo.compressed}
                    KB (节省 {compressionInfo.ratio}%)
                  </p>
                </div>
              )}

              <button
                onClick={uploadImage}
                disabled={uploading || !selectedFile}
                className={`w-full mt-3 px-4 py-2 rounded-md font-medium ${
                  uploading || !selectedFile
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-green-600 hover:bg-green-700"
                } text-white transition-colors`}
              >
                {uploading ? "📤 上传中..." : "📤 上传图片"}
              </button>

              {uploadedImageUrl && (
                <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm font-medium text-green-800 mb-1">
                    ✅ 上传成功
                  </p>
                  <p className="text-xs text-green-600 break-all">
                    {uploadedImageUrl}
                  </p>
                </div>
              )}
            </div>

            {/* 抠图配置 */}
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="font-semibold text-purple-800 mb-3">⚙️ 抠图配置</h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Replicate 模型
                  </label>
                  <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {REPLICATE_MODELS.map((model) => (
                      <option key={model.name} value={model.name}>
                        {model.label}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-600 mt-1">
                    {
                      REPLICATE_MODELS.find((m) => m.name === selectedModel)
                        ?.description
                    }
                  </p>
                </div>

                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="alphaMatting"
                    checked={alphaMatting}
                    onChange={(e) => setAlphaMatting(e.target.checked)}
                    className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                  />
                  <label
                    htmlFor="alphaMatting"
                    className="text-sm text-gray-700"
                  >
                    启用 Alpha Matting（更精细边缘）
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    服装项目 ID（可选）
                  </label>
                  <input
                    type="number"
                    value={clothingItemId}
                    onChange={(e) => setClothingItemId(e.target.value)}
                    placeholder="填写则更新数据库，留空则仅测试"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <p className="text-xs text-gray-600 mt-1">
                    填写服装ID会更新数据库，留空只进行抠图测试
                  </p>
                </div>
              </div>
            </div>

            {/* 开始测试 */}
            <button
              onClick={testReplicateStorage}
              disabled={loading || !uploadedImageUrl}
              className={`w-full px-6 py-3 rounded-lg font-semibold ${
                loading || !uploadedImageUrl
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              } text-white transition-all`}
            >
              {loading
                ? "🔄 Replicate 处理中..."
                : "🚀 开始 Replicate 抠图测试"}
            </button>
          </div>

          {/* 右侧：预览和结果 */}
          <div className="space-y-6">
            {/* 图片预览 */}
            {previewUrl && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-800 mb-3">
                  👀 原图预览
                </h3>
                <img
                  src={previewUrl}
                  alt="预览图片"
                  className="w-full max-w-md h-auto rounded-lg border shadow-sm mx-auto"
                />
              </div>
            )}

            {/* 处理结果 */}
            {result && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-green-800 mb-4">
                  ✅ 抠图成功
                </h3>

                <div className="grid grid-cols-1 gap-4 mb-4">
                  <div>
                    <h4 className="font-semibold text-green-700 mb-2">原图</h4>
                    <img
                      src={result.original_url}
                      alt="原图"
                      className="w-full max-w-sm h-auto rounded-lg border shadow-sm"
                      onError={(e) => (e.target.style.display = "none")}
                    />
                  </div>

                  <div>
                    <h4 className="font-semibold text-green-700 mb-2">
                      抠图结果
                    </h4>
                    <div className="bg-gray-100 p-2 rounded-lg">
                      <img
                        src={result.processed_url}
                        alt="抠图结果"
                        className="w-full max-w-sm h-auto rounded-lg border shadow-sm"
                        onError={(e) => (e.target.style.display = "none")}
                      />
                    </div>
                  </div>
                </div>

                {/* 存储信息 */}
                {result.storage_info && (
                  <div className="bg-white p-4 rounded-lg border">
                    <h4 className="font-semibold text-green-700 mb-2">
                      💾 存储信息
                    </h4>
                    <pre className="text-xs text-gray-600 bg-gray-50 p-2 rounded overflow-auto">
                      {JSON.stringify(result.storage_info, null, 2)}
                    </pre>
                  </div>
                )}

                {/* 详细结果 */}
                <div className="bg-white p-4 rounded-lg border">
                  <h4 className="font-semibold text-green-700 mb-2">
                    📋 处理详情
                  </h4>
                  <pre className="text-xs text-gray-600 bg-gray-50 p-2 rounded overflow-auto max-h-40">
                    {JSON.stringify(result, null, 2)}
                  </pre>
                </div>
              </div>
            )}

            {/* 错误显示 */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-red-800 mb-2">
                  ❌ 错误
                </h3>
                <p className="text-red-700">{error}</p>
              </div>
            )}

            {/* 处理状态 */}
            {loading && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                  <div>
                    <h3 className="text-lg font-semibold text-blue-800">
                      ⏳ Replicate 处理中...
                    </h3>
                    <p className="text-blue-700 text-sm">
                      使用模型:{" "}
                      {
                        REPLICATE_MODELS.find((m) => m.name === selectedModel)
                          ?.label
                      }
                      <br />
                      通常需要 30-90 秒，请耐心等待
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 日志面板 */}
        <div className="mt-8 bg-black rounded-lg">
          <div className="flex items-center justify-between p-4 border-b border-gray-600">
            <h3 className="text-lg font-semibold text-white">📋 实时日志</h3>
            <button
              onClick={clearLogs}
              className="px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors text-sm"
            >
              清除日志
            </button>
          </div>

          <div className="p-4 max-h-80 overflow-y-auto">
            {logs.length === 0 ? (
              <p className="text-gray-400 text-sm">暂无日志记录...</p>
            ) : (
              <div className="space-y-2">
                {logs.map((log) => (
                  <div key={log.id} className="flex space-x-3 text-sm">
                    <span className="text-gray-400 min-w-[80px]">
                      {log.timestamp}
                    </span>
                    <span
                      className={`min-w-[60px] ${
                        log.type === "error"
                          ? "text-red-400"
                          : log.type === "success"
                            ? "text-green-400"
                            : log.type === "warning"
                              ? "text-yellow-400"
                              : "text-blue-400"
                      }`}
                    >
                      [{log.type.toUpperCase()}]
                    </span>
                    <span className="text-white flex-1">{log.message}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 环境配置信息 */}
        <div className="mt-8 bg-gray-100 rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4 text-gray-800">
            📚 环境配置要求
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white p-4 rounded-lg">
              <h3 className="font-semibold text-gray-800 mb-2">
                🔑 Replicate API
              </h3>
              <div className="text-sm space-y-1 text-gray-700">
                <p>
                  <strong>环境变量:</strong> REPLICATE_API_TOKEN
                </p>
                <p>
                  <strong>获取地址:</strong> replicate.com
                </p>
                <p>
                  <strong>费用:</strong> 约 $0.001-0.01/次
                </p>
                <p>
                  <strong>支持模型:</strong> u2net, u2netcloth, u2netp, silueta
                </p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg">
              <h3 className="font-semibold text-gray-800 mb-2">
                📦 Supabase Storage
              </h3>
              <div className="text-sm space-y-1 text-gray-700">
                <p>
                  <strong>环境变量:</strong> SUPABASE_URL,
                  SUPABASE_SERVICE_ROLE_KEY
                </p>
                <p>
                  <strong>存储桶:</strong> clothing-images
                </p>
                <p>
                  <strong>文件夹:</strong> test-replicate-storage,
                  processed-images
                </p>
                <p>
                  <strong>存储费用:</strong> 免费额度内
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 p-4 bg-yellow-50 rounded-lg">
            <h4 className="font-semibold text-yellow-800 mb-2">💡 使用建议</h4>
            <ul className="text-yellow-700 text-sm space-y-1">
              <li>• 建议图片尺寸不超过 2048x2048 以确保处理速度</li>
              <li>• u2netcloth 模型专门针对服装优化，推荐用于衣物抠图</li>
              <li>• Alpha Matting 会提高边缘质量但增加处理时间</li>
              <li>• 测试模式不会更新数据库，生产环境请提供服装ID</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
