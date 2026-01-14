"use client";

import React, { useState } from "react";
import {
  Upload,
  User,
  Shirt,
  Video,
  CheckCircle,
  XCircle,
  Clock,
  Zap,
  Star,
  Settings,
  Play,
} from "lucide-react";

export default function TestNewEndpoint() {
  const [userPhoto, setUserPhoto] = useState(null);
  const [clothingItems, setClothingItems] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);

  // 上传用户照片
  const handleUserPhotoUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("上传失败");

      const data = await response.json();
      setUserPhoto({ file, url: data.url, name: file.name });
    } catch (error) {
      setError(error.message);
    }
  };

  // 上传衣物图片
  const handleClothingUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("上传失败");

      const data = await response.json();
      const newClothing = {
        id: Date.now(),
        name: file.name.replace(/\.[^/.]+$/, ""),
        image_url: data.url,
        file: file,
      };

      setClothingItems((prev) => [...prev, newClothing]);
    } catch (error) {
      setError(error.message);
    }
  };

  // 移除衣物
  const removeClothing = (id) => {
    setClothingItems((prev) => prev.filter((item) => item.id !== id));
  };

  // 开始测试新接入点
  const startNewEndpointTest = async () => {
    if (!userPhoto) {
      setError("请先上传用户照片");
      return;
    }

    if (clothingItems.length === 0) {
      setError("请至少上传一张衣物图片");
      return;
    }

    setIsGenerating(true);
    setProgress(0);
    setError(null);
    setTestResult(null);

    try {
      const requestData = {
        userPhotoUrl: userPhoto.url,
        clothingItems: clothingItems,
        prompt:
          "参考图中人物的形象，更换为上传图片中的衣服，要求保持人物的一致性，动作表情自然，向右顺时针旋转至背面，服装真实细致",
        options: {
          ratio: "9:16",
          resolution: "720p",
          duration: 6,
        },
      };

      // 🚀 强制使用新接入点
      const response = await fetch("/api/video-generation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Force-Model": "NEW_ENDPOINT", // 强制使用新接入点
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.details || errorData.error || "请求失败");
      }

      const data = await response.json();

      if (data.success && data.taskId) {
        console.log(`✅ 新接入点任务创建成功: ${data.taskId}`);
        pollTaskStatus(data.taskId);
      } else {
        throw new Error("任务创建失败");
      }
    } catch (error) {
      setIsGenerating(false);
      setError(error.message);
      console.error(`❌ 新接入点测试失败: ${error.message}`);
    }
  };

  // 轮询任务状态
  const pollTaskStatus = async (taskId) => {
    try {
      const response = await fetch(`/api/video-generation?taskId=${taskId}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.details || data.error);
      }

      setProgress(data.progress || 0);

      console.log(`📊 新接入点进度: ${data.progress}% - 状态: ${data.status}`);

      if (data.status === "succeeded" && data.videoUrl) {
        setTestResult({
          videoUrl: data.videoUrl,
          taskId: taskId,
          usage: data.usage,
          modelId: data.modelId || "NEW_ENDPOINT",
          completedAt: new Date().toLocaleTimeString(),
        });

        setIsGenerating(false);
        console.log(`🎉 新接入点视频生成成功！`);
      } else if (data.status === "failed") {
        throw new Error(data.error || "视频生成失败");
      } else {
        // 继续轮询
        setTimeout(() => pollTaskStatus(taskId), 3000);
      }
    } catch (error) {
      setTestResult({
        error: error.message,
        failedAt: new Date().toLocaleTimeString(),
      });
      setIsGenerating(false);
      console.error(`❌ 新接入点失败: ${error.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* 标题区域 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4 flex items-center justify-center">
            <Zap className="mr-3 text-green-500" size={36} />🆕 新接入点测试
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            测试新的豆包接入点{" "}
            <span className="font-mono bg-green-100 px-2 py-1 rounded text-green-800">
              ep-20251114094105-4f7hn
            </span>{" "}
            在虚拟试衣上的表现
          </p>
        </div>

        {/* 接入点信息 */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white p-6 rounded-xl mb-8">
          <h3 className="text-xl font-semibold mb-3 flex items-center">
            <Star className="mr-2" size={20} />🆕 新接入点信息
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ul className="space-y-2 text-sm">
              <li>• 接入点ID: ep-20251114094105-4f7hn</li>
              <li>• 创建时间: 2024-11-14</li>
              <li>• 状态: 已设为默认模型</li>
            </ul>
            <ul className="space-y-2 text-sm">
              <li>• 预期改进: 更好的人物一致性</li>
              <li>• 支持多衣物试穿</li>
              <li>• 专业摄影效果</li>
            </ul>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 左侧：上传控制区 */}
          <div className="space-y-6">
            {/* 用户照片上传 */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                <User className="mr-2 text-blue-600" size={24} />
                1. 用户照片
              </h2>

              {userPhoto ? (
                <div className="space-y-4">
                  <img
                    src={URL.createObjectURL(userPhoto.file)}
                    alt="用户照片"
                    className="w-full h-64 object-cover rounded-lg border-2 border-green-200"
                  />
                  <p className="text-sm text-green-600 flex items-center">
                    <CheckCircle size={16} className="mr-1" />
                    {userPhoto.name}
                  </p>
                </div>
              ) : (
                <label className="block">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-green-400 cursor-pointer">
                    <Upload size={32} className="mx-auto mb-2 text-gray-400" />
                    <p className="text-gray-600">点击上传用户照片</p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUserPhotoUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* 衣物图片上传 */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                <Shirt className="mr-2 text-green-600" size={24} />
                2. 衣物图片
              </h2>

              <label className="block mb-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-green-400 cursor-pointer">
                  <Upload size={24} className="mx-auto mb-2 text-gray-400" />
                  <p className="text-gray-600">点击添加衣物图片</p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleClothingUpload}
                  className="hidden"
                />
              </label>

              {clothingItems.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-medium text-gray-700">已上传：</h3>
                  {clothingItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg"
                    >
                      <img
                        src={URL.createObjectURL(item.file)}
                        alt={item.name}
                        className="w-12 h-12 object-cover rounded"
                      />
                      <div className="flex-1">
                        <p className="font-medium text-gray-800 text-sm">
                          {item.name}
                        </p>
                      </div>
                      <button
                        onClick={() => removeClothing(item.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <XCircle size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 右侧：测试结果区域 */}
          <div className="space-y-6">
            {/* 开始测试按钮 */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <button
                onClick={startNewEndpointTest}
                disabled={
                  isGenerating || !userPhoto || clothingItems.length === 0
                }
                className={`w-full py-4 rounded-xl font-semibold text-white flex items-center justify-center space-x-2 ${
                  isGenerating || !userPhoto || clothingItems.length === 0
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                }`}
              >
                {isGenerating ? (
                  <>
                    <Clock className="animate-spin" size={20} />
                    <span>生成中... {progress}%</span>
                  </>
                ) : (
                  <>
                    <Play size={20} />
                    <span>🚀 测试新接入点</span>
                  </>
                )}
              </button>

              {isGenerating && progress > 0 && (
                <div className="mt-4">
                  <div className="bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-green-500 to-emerald-500 h-3 rounded-full transition-all duration-500 ease-out"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-sm text-gray-600 mt-2 text-center">
                    进度: {progress}%
                  </p>
                </div>
              )}
            </div>

            {/* 测试结果展示 */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center text-green-600">
                <Settings className="mr-2" size={20} />🆕 新接入点测试结果
              </h3>

              {testResult?.videoUrl ? (
                <div className="space-y-4">
                  <video
                    src={testResult.videoUrl}
                    controls
                    className="w-full rounded-lg"
                    style={{ maxHeight: "400px" }}
                  />
                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="font-medium text-green-800">
                          ✅ 生成成功
                        </p>
                        <p className="text-gray-600">
                          完成时间: {testResult.completedAt}
                        </p>
                      </div>
                      <div>
                        <p className="font-medium text-green-800">模型信息</p>
                        <p className="text-gray-600 font-mono text-xs">
                          {testResult.modelId}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : testResult?.error ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-700 font-medium">❌ 生成失败</p>
                  <p className="text-red-600 text-sm mt-1">
                    {testResult.error}
                  </p>
                  <p className="text-gray-500 text-xs mt-2">
                    失败时间: {testResult.failedAt}
                  </p>
                </div>
              ) : isGenerating ? (
                <div className="text-center py-8">
                  <Clock
                    className="animate-spin mx-auto mb-4 text-green-500"
                    size={48}
                  />
                  <p className="text-gray-600">新接入点正在生成视频...</p>
                  <p className="text-gray-500 text-sm mt-2">
                    使用接入点: ep-20251114094105-4f7hn
                  </p>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Video className="mx-auto mb-4 text-gray-400" size={48} />
                  <p className="text-gray-500">等待测试开始</p>
                </div>
              )}
            </div>

            {/* 测试说明 */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="font-semibold mb-3">🔍 测试重点</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>• 人物面部特征是否保持一致</li>
                <li>• 衣物颜色和款式还原度</li>
                <li>• 动作是否自然流畅</li>
                <li>• 整体视频质量和细节</li>
                <li>• 与原有模型的对比效果</li>
              </ul>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-700">{error}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
