"use client";

import { useState, useRef } from "react";

// 图片压缩函数 - 在浏览器端压缩图片
const compressImage = async (file, maxSizeKB = 1024, quality = 0.8) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();

      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        // 如果图片太大，按比例缩小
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

        // 转换为 blob
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("压缩失败"));
              return;
            }

            const sizeKB = Math.round(blob.size / 1024);
            console.log(`✅ 图片压缩完成: ${sizeKB}KB (质量: ${quality})`);

            // 如果还是太大且质量可以降低，递归压缩
            if (sizeKB > maxSizeKB && quality > 0.3) {
              console.log(
                `⚠️ 图片仍然过大 (${sizeKB}KB > ${maxSizeKB}KB)，降低质量重新压缩...`,
              );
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

export default function TestRemoveBgPage() {
  const [clothingItemId, setClothingItemId] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [compressionInfo, setCompressionInfo] = useState(null);
  const fileInputRef = useRef(null);

  // 处理文件选择
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      // 检查文件类型
      if (!file.type.startsWith("image/")) {
        setError("请选择图片文件");
        return;
      }

      // 检查文件大小 (50MB - 更宽松的限制，因为我们会压缩)
      if (file.size > 50 * 1024 * 1024) {
        setError("图片文件过大，请选择小于50MB的图片");
        return;
      }

      setSelectedFile(file);
      setError(null);
      setCompressionInfo(null);

      // 创建预览URL
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);

      console.log(
        `📁 选择文件: ${file.name}, 大小: ${Math.round(file.size / 1024)}KB`,
      );
    }
  };

  // 清除选择的文件
  const clearFile = () => {
    setSelectedFile(null);
    setPreviewUrl("");
    setUploadedImageUrl("");
    setCompressionInfo(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // 上传图片到服务器 - 添加压缩逻辑
  const uploadImage = async () => {
    if (!selectedFile) {
      setError("请先选择图片");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      console.log("📤 准备上传图片...");

      const originalSizeKB = Math.round(selectedFile.size / 1024);
      console.log(`📏 原始文件大小: ${originalSizeKB}KB`);

      // 压缩图片（目标 1MB，适合网络传输）
      let fileToUpload = selectedFile;

      if (originalSizeKB > 1024) {
        console.log("🔧 图片较大，开始压缩...");
        const compressedBlob = await compressImage(selectedFile, 1024, 0.8);
        const compressedSizeKB = Math.round(compressedBlob.size / 1024);

        fileToUpload = new File([compressedBlob], selectedFile.name, {
          type: "image/jpeg",
        });

        setCompressionInfo({
          original: originalSizeKB,
          compressed: compressedSizeKB,
          ratio: ((1 - compressedSizeKB / originalSizeKB) * 100).toFixed(1),
        });

        console.log(
          `✅ 压缩完成: ${originalSizeKB}KB → ${compressedSizeKB}KB (节省 ${((1 - compressedSizeKB / originalSizeKB) * 100).toFixed(1)}%)`,
        );
      }

      const formData = new FormData();
      formData.append("file", fileToUpload);
      formData.append(
        "options",
        JSON.stringify({
          folder: "test-images",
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

      console.log("✅ Upload successful:", data.url);
      setUploadedImageUrl(data.url);
    } catch (err) {
      console.error("❌ Upload error:", err);
      setError(`上传失败: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const testRemoveBackground = async () => {
    if (!clothingItemId) {
      setError("请填写服装项目 ID");
      return;
    }

    if (!uploadedImageUrl) {
      setError("请先上传图片");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      console.log("🚀 Testing background removal...");

      const response = await fetch("/api/clothing/remove-bg", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          clothing_item_id: parseInt(clothingItemId),
          image_url: uploadedImageUrl,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.details || data.error || "Unknown error");
      }

      console.log("✅ Success:", data);
      setResult(data);
    } catch (err) {
      console.error("❌ Error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const testWithSampleData = () => {
    setClothingItemId("1");
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">
          🎨 Replicate 抠图测试
        </h1>

        <div className="bg-blue-50 p-4 rounded-lg mb-6">
          <h2 className="text-lg font-semibold text-blue-800 mb-2">
            📋 测试说明
          </h2>
          <p className="text-blue-700">
            从相册选择图片进行抠图测试。图片会自动压缩以确保上传成功。使用
            Replicate 的 cjwbw/rembg 模型进行背景移除， 并将结果保存到 Supabase
            Storage。
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                服装项目 ID
              </label>
              <input
                type="number"
                value={clothingItemId}
                onChange={(e) => setClothingItemId(e.target.value)}
                placeholder="输入现有服装项目的 ID"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                选择图片文件
              </label>
              <div className="space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />

                {selectedFile && (
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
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
                      ✕ 移除
                    </button>
                  </div>
                )}

                {/* 压缩信息显示 */}
                {compressionInfo && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm font-medium text-blue-800 mb-1">
                      🗜️ 图片已压缩
                    </p>
                    <p className="text-xs text-blue-600">
                      {compressionInfo.original}KB →{" "}
                      {compressionInfo.compressed}KB (节省{" "}
                      {compressionInfo.ratio}%)
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* 图片预览 */}
            {previewUrl && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  图片预览
                </label>
                <img
                  src={previewUrl}
                  alt="预览图片"
                  className="w-full max-w-sm h-auto rounded-lg border shadow-sm"
                />
              </div>
            )}

            <div className="space-y-2">
              <button
                onClick={uploadImage}
                disabled={uploading || !selectedFile}
                className={`w-full px-4 py-2 rounded-md font-medium ${
                  uploading || !selectedFile
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-green-600 hover:bg-green-700"
                } text-white transition-colors`}
              >
                {uploading ? "📤 上传中..." : "📤 上传图片"}
              </button>

              <button
                onClick={testRemoveBackground}
                disabled={loading || !uploadedImageUrl}
                className={`w-full px-4 py-2 rounded-md font-medium ${
                  loading || !uploadedImageUrl
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700"
                } text-white transition-colors`}
              >
                {loading ? "🔄 处理中..." : "🎨 开始抠图"}
              </button>

              <button
                onClick={testWithSampleData}
                className="w-full px-4 py-2 border border-gray-300 rounded-md font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                📝 使用示例 ID
              </button>
            </div>

            {uploadedImageUrl && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm font-medium text-green-800 mb-1">
                  ✅ 图片上传成功
                </p>
                <p className="text-xs text-green-600 break-all">
                  {uploadedImageUrl}
                </p>
              </div>
            )}
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">
              🔧 API 端点详情
            </h3>
            <div className="space-y-2 text-sm">
              <p>
                <strong>上传端点:</strong> /api/upload
              </p>
              <p>
                <strong>抠图端点:</strong> /api/clothing/remove-bg
              </p>
              <p>
                <strong>Method:</strong> POST
              </p>
              <p>
                <strong>Model:</strong> cjwbw/rembg (Replicate)
              </p>
              <p>
                <strong>Storage:</strong> Supabase Storage
              </p>
            </div>

            <h4 className="font-semibold text-gray-800 mt-4 mb-2">
              🎯 处理流程
            </h4>
            <ol className="text-sm text-gray-600 space-y-1">
              <li>1. 从相册选择图片</li>
              <li>2. 自动压缩图片（如需要）</li>
              <li>3. 上传到 Supabase Storage</li>
              <li>4. 验证服装项目是否存在</li>
              <li>5. 调用 Replicate API 进行抠图</li>
              <li>6. 上传结果到 Supabase Storage</li>
              <li>7. 更新数据库记录</li>
            </ol>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold text-red-800 mb-2">❌ 错误</h3>
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {result && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold text-green-800 mb-4">
              ✅ 处理成功
            </h3>

            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div>
                <h4 className="font-semibold text-green-700 mb-2">原图</h4>
                <img
                  src={result.original_url}
                  alt="原图"
                  className="w-full max-w-sm h-auto rounded-lg border shadow-sm"
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
                <p className="text-sm text-gray-600 mt-1">
                  {result.original_url}
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-green-700 mb-2">抠图结果</h4>
                <img
                  src={result.processed_url}
                  alt="抠图结果"
                  className="w-full max-w-sm h-auto rounded-lg border shadow-sm bg-gray-100"
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
                <p className="text-sm text-gray-600 mt-1">
                  {result.processed_url}
                </p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg">
              <h4 className="font-semibold text-green-700 mb-2">处理详情</h4>
              <pre className="text-xs text-gray-600 bg-gray-50 p-2 rounded overflow-auto">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          </div>
        )}

        {loading && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <div>
                <h3 className="text-lg font-semibold text-blue-800">
                  ⏳ 正在处理...
                </h3>
                <p className="text-blue-700 text-sm">
                  Replicate 模型处理中，通常需要 30-60 秒，请耐心等待
                </p>
              </div>
            </div>
          </div>
        )}

        {uploading && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-orange-600"></div>
              <div>
                <h3 className="text-lg font-semibold text-orange-800">
                  📤 正在上传图片...
                </h3>
                <p className="text-orange-700 text-sm">
                  正在将图片上传到服务器
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-gray-100 rounded-lg p-6">
        <h2 className="text-xl font-bold mb-4 text-gray-800">
          📚 环境配置要求
        </h2>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white p-4 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-2">
              🔑 Replicate API
            </h3>
            <div className="text-sm space-y-1">
              <p>
                <strong>环境变量:</strong> REPLICATE_API_TOKEN
              </p>
              <p>
                <strong>获取地址:</strong> replicate.com
              </p>
              <p>
                <strong>模型:</strong> cjwbw/rembg
              </p>
              <p>
                <strong>费用:</strong> 约 $0.00092/次
              </p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-2">
              📦 Supabase Storage
            </h3>
            <div className="text-sm space-y-1">
              <p>
                <strong>环境变量:</strong> SUPABASE_URL,
                SUPABASE_SERVICE_ROLE_KEY
              </p>
              <p>
                <strong>存储桶:</strong> clothing-images
              </p>
              <p>
                <strong>文件夹:</strong> processed-images
              </p>
              <p>
                <strong>存储费用:</strong> 免费额度内
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 p-4 bg-yellow-50 rounded-lg">
          <h4 className="font-semibold text-yellow-800 mb-2">⚠️ 注意事项</h4>
          <ul className="text-yellow-700 text-sm space-y-1">
            <li>• 确保目标服装项目 ID 在数据库中存在</li>
            <li>• 大图片会自动压缩以确保上传成功</li>
            <li>• 处理时间取决于图片大小和复杂度</li>
            <li>• 建议图片尺寸不超过 2048x2048</li>
          </ul>
        </div>

        <div className="mt-4 p-4 bg-purple-50 rounded-lg">
          <h4 className="font-semibold text-purple-800 mb-2">
            🔗 相关功能测试
          </h4>
          <div className="space-y-2">
            <a
              href="/test-try-on"
              className="block w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-center font-medium"
            >
              👕 测试虚拟试衣功能
            </a>
            <p className="text-purple-700 text-sm">
              使用 Replicate IDM-VTON 模型测试虚拟试衣，支持任务跟踪和状态查询
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
