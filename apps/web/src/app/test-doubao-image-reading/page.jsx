"use client";

import React, { useState } from "react";
import {
  Upload,
  User,
  Shirt,
  Video,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";

export default function TestDoubaoImageReading() {
  const [userPhoto, setUserPhoto] = useState(null);
  const [clothingItems, setClothingItems] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [taskId, setTaskId] = useState(null);
  const [progress, setProgress] = useState(0);
  const [generatedVideo, setGeneratedVideo] = useState(null);
  const [testResults, setTestResults] = useState([]);
  const [error, setError] = useState(null);

  // 添加测试结果日志
  const addTestLog = (message, type = "info") => {
    setTestResults((prev) => [
      ...prev,
      {
        timestamp: new Date().toLocaleTimeString(),
        message,
        type,
      },
    ]);
  };

  // 上传用户照片
  const handleUserPhotoUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    addTestLog(`📸 开始上传用户照片: ${file.name}`, "info");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("上传失败");
      }

      const data = await response.json();
      setUserPhoto({
        file,
        url: data.url,
        name: file.name,
      });

      addTestLog(`✅ 用户照片上传成功: ${data.url}`, "success");
    } catch (error) {
      addTestLog(`❌ 用户照片上传失败: ${error.message}`, "error");
      setError(error.message);
    }
  };

  // 上传衣物图片
  const handleClothingUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    addTestLog(`👕 开始上传衣物图片: ${file.name}`, "info");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("上传失败");
      }

      const data = await response.json();
      const newClothing = {
        id: Date.now(),
        name: file.name.replace(/\.[^/.]+$/, ""), // 移除文件扩展名
        image_url: data.url,
        file: file,
      };

      setClothingItems((prev) => [...prev, newClothing]);
      addTestLog(`✅ 衣物图片上传成功: ${data.url}`, "success");
    } catch (error) {
      addTestLog(`❌ 衣物图片上传失败: ${error.message}`, "error");
      setError(error.message);
    }
  };

  // 移除衣物
  const removeClothing = (id) => {
    setClothingItems((prev) => prev.filter((item) => item.id !== id));
    addTestLog(`🗑️ 移除了一件衣物`, "info");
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
      addTestLog(
        `📊 任务进度: ${data.progress}% - 状态: ${data.status}`,
        "info",
      );

      if (data.status === "succeeded" && data.videoUrl) {
        setGeneratedVideo(data.videoUrl);
        setIsGenerating(false);
        addTestLog(`🎉 视频生成成功！URL: ${data.videoUrl}`, "success");

        // 分析结果
        analyzeResults();
        return true;
      } else if (data.status === "failed") {
        throw new Error(data.error || "视频生成失败");
      } else {
        // 继续轮询
        setTimeout(() => pollTaskStatus(taskId), 3000);
        return false;
      }
    } catch (error) {
      setIsGenerating(false);
      setError(error.message);
      addTestLog(`❌ 轮询失败: ${error.message}`, "error");
      return false;
    }
  };

  // 分析生成结果
  const analyzeResults = () => {
    addTestLog(`🔍 开始分析豆包模型是否读取了图片信息...`, "info");

    // 检查发送的图片数量
    const totalImages = 1 + clothingItems.length; // 用户照片 + 衣物图片
    addTestLog(
      `📸 总共发送了 ${totalImages} 张图片 (1张用户照片 + ${clothingItems.length}张衣物图片)`,
      "info",
    );

    // 列出所有衣物图片
    clothingItems.forEach((item, index) => {
      addTestLog(
        `👕 衣物 ${index + 1}: ${item.name} - ${item.image_url}`,
        "info",
      );
    });

    addTestLog(
      `📝 提示词指导模型：严格按照图片中的衣物样式进行虚拟试衣`,
      "info",
    );
    addTestLog(`⚠️ 请观看生成的视频，检查衣物是否与上传的图片一致`, "warning");
  };

  // 开始测试
  const startTest = async () => {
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
    addTestLog(`🚀 开始豆包图片读取测试`, "info");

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

      addTestLog(`📤 发送请求到豆包API`, "info");
      addTestLog(`👤 用户照片URL: ${userPhoto.url}`, "info");
      addTestLog(`👕 衣物数量: ${clothingItems.length}`, "info");

      const response = await fetch("/api/video-generation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.details || data.error);
      }

      if (data.success && data.taskId) {
        setTaskId(data.taskId);
        addTestLog(`✅ 任务创建成功，ID: ${data.taskId}`, "success");
        addTestLog(`⏱️ 开始轮询任务状态...`, "info");
        pollTaskStatus(data.taskId);
      } else {
        throw new Error("任务创建失败");
      }
    } catch (error) {
      setIsGenerating(false);
      setError(error.message);
      addTestLog(`❌ 测试失败: ${error.message}`, "error");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            🧪 豆包模型图片读取能力测试
          </h1>
          <p className="text-gray-600">
            测试 doubao-seedance-1.0-pro 是否能准确读取和理解上传的衣物图片
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 左侧：上传和控制 */}
          <div className="space-y-6">
            {/* 用户照片上传 */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                <User className="mr-2 text-blue-600" size={24} />
                1. 上传用户照片
              </h2>

              {userPhoto ? (
                <div className="space-y-4">
                  <img
                    src={URL.createObjectURL(userPhoto.file)}
                    alt="用户照片"
                    className="w-full h-48 object-cover rounded-lg border-2 border-green-200"
                  />
                  <p className="text-sm text-green-600 flex items-center">
                    <CheckCircle size={16} className="mr-1" />
                    {userPhoto.name}
                  </p>
                </div>
              ) : (
                <label className="block">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 cursor-pointer">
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
                2. 上传衣物图片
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
                  <h3 className="font-medium text-gray-700">已上传的衣物：</h3>
                  {clothingItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg"
                    >
                      <img
                        src={URL.createObjectURL(item.file)}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded"
                      />
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{item.name}</p>
                        <p className="text-xs text-gray-500">
                          {item.image_url.substring(0, 50)}...
                        </p>
                      </div>
                      <button
                        onClick={() => removeClothing(item.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <XCircle size={20} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 开始测试按钮 */}
            <button
              onClick={startTest}
              disabled={
                isGenerating || !userPhoto || clothingItems.length === 0
              }
              className={`w-full py-4 rounded-xl font-semibold text-white flex items-center justify-center space-x-2 ${
                isGenerating || !userPhoto || clothingItems.length === 0
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {isGenerating ? (
                <>
                  <Clock className="animate-spin" size={20} />
                  <span>生成中... {progress}%</span>
                </>
              ) : (
                <>
                  <Video size={20} />
                  <span>🧪 开始图片读取测试</span>
                </>
              )}
            </button>

            {/* 错误显示 */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-700">{error}</p>
              </div>
            )}

            {/* 生成的视频 */}
            {generatedVideo && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <Video className="mr-2 text-purple-600" size={24} />
                  生成的视频
                </h2>
                <video
                  src={generatedVideo}
                  controls
                  className="w-full rounded-lg"
                  style={{ maxHeight: "400px" }}
                >
                  您的浏览器不支持视频播放
                </video>
              </div>
            )}
          </div>

          {/* 右侧：测试结果日志 */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <Eye className="mr-2 text-orange-600" size={24} />
              测试日志
            </h2>

            <div className="bg-gray-50 rounded-lg p-4 h-96 overflow-y-auto font-mono text-sm">
              {testResults.length === 0 ? (
                <p className="text-gray-500">等待测试开始...</p>
              ) : (
                testResults.map((result, index) => (
                  <div
                    key={index}
                    className={`mb-2 ${
                      result.type === "error"
                        ? "text-red-600"
                        : result.type === "success"
                          ? "text-green-600"
                          : result.type === "warning"
                            ? "text-orange-600"
                            : "text-gray-700"
                    }`}
                  >
                    <span className="text-gray-400">[{result.timestamp}]</span>{" "}
                    {result.message}
                  </div>
                ))
              )}
            </div>

            {/* 测试指导 */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold text-blue-800 mb-2">
                🔍 如何判断模型是否读取了图片？
              </h3>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• 观察生成视频中的衣物颜色是否与上传的图片一致</li>
                <li>• 检查衣物的款式、图案、剪裁是否匹配</li>
                <li>• 查看生成的衣物是否有明显的随机创造痕迹</li>
                <li>• 对比上传图片与视频中衣物的相似度</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
