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
  ArrowRight,
  Zap,
  Star,
  Users,
  Settings,
} from "lucide-react";

export default function TestLiteModelAB() {
  const [userPhoto, setUserPhoto] = useState(null);
  const [clothingItems, setClothingItems] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [testResults, setTestResults] = useState({
    liteModel: null,
    proModel: null,
  });
  const [progress, setProgress] = useState({ lite: 0, pro: 0 });
  const [error, setError] = useState(null);
  const [testStatus, setTestStatus] = useState("ready"); // ready, running, completed

  // 添加测试结果日志
  const addTestLog = (message, type = "info") => {
    console.log(`[${type.toUpperCase()}] ${message}`);
  };

  // 上传用户照片
  const handleUserPhotoUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    addTestLog(`📸 上传用户照片: ${file.name}`, "info");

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
      addTestLog(`✅ 用户照片上传成功`, "success");
    } catch (error) {
      addTestLog(`❌ 用户照片上传失败: ${error.message}`, "error");
      setError(error.message);
    }
  };

  // 上传衣物图片
  const handleClothingUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    addTestLog(`👕 上传衣物图片: ${file.name}`, "info");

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
      addTestLog(`✅ 衣物图片上传成功`, "success");
    } catch (error) {
      addTestLog(`❌ 衣物图片上传失败: ${error.message}`, "error");
      setError(error.message);
    }
  };

  // 移除衣物
  const removeClothing = (id) => {
    setClothingItems((prev) => prev.filter((item) => item.id !== id));
  };

  // 开始A/B对比测试
  const startABTest = async () => {
    if (!userPhoto) {
      setError("请先上传用户照片");
      return;
    }

    if (clothingItems.length === 0) {
      setError("请至少上传一张衣物图片");
      return;
    }

    setIsGenerating(true);
    setProgress({ lite: 0, pro: 0 });
    setError(null);
    setTestResults({ liteModel: null, proModel: null });
    setTestStatus("running");

    addTestLog(`🚀 开始A/B对比测试`, "info");
    addTestLog(`📸 用户照片: ${userPhoto.url}`, "info");
    addTestLog(`👕 衣物数量: ${clothingItems.length}`, "info");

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

      addTestLog(`📤 同时发送请求到两个模型...`, "info");

      // 🎯 创建专用API端点来强制使用特定模型
      const [liteResponse, proResponse] = await Promise.allSettled([
        // 强制使用Lite模型的请求
        fetch("/api/video-generation", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Force-Model": "LITE_I2V", // 添加强制模型头
          },
          body: JSON.stringify(requestData),
        }),
        // 强制使用PRO模型的请求
        fetch("/api/video-generation", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Force-Model": "PRO_ENDPOINT", // 添加强制模型头
          },
          body: JSON.stringify(requestData),
        }),
      ]);

      // 处理Lite模型响应
      if (liteResponse.status === "fulfilled" && liteResponse.value.ok) {
        const liteData = await liteResponse.value.json();
        if (liteData.success && liteData.taskId) {
          addTestLog(`✅ Lite模型任务创建成功: ${liteData.taskId}`, "success");
          pollTaskStatus(liteData.taskId, "liteModel");
        } else {
          throw new Error("Lite模型任务创建失败");
        }
      } else {
        const liteError =
          liteResponse.status === "fulfilled"
            ? await liteResponse.value.json()
            : { error: liteResponse.reason?.message || "网络错误" };

        setTestResults((prev) => ({
          ...prev,
          liteModel: {
            error: liteError.error || liteError.details || "Lite模型请求失败",
            completed: false,
          },
        }));
        addTestLog(
          `❌ Lite模型请求失败: ${liteError.error || liteError.details}`,
          "error",
        );
      }

      // 处理PRO模型响应
      if (proResponse.status === "fulfilled" && proResponse.value.ok) {
        const proData = await proResponse.value.json();
        if (proData.success && proData.taskId) {
          addTestLog(`✅ PRO模型任务创建成功: ${proData.taskId}`, "success");
          pollTaskStatus(proData.taskId, "proModel");
        } else {
          throw new Error("PRO模型任务创建失败");
        }
      } else {
        const proError =
          proResponse.status === "fulfilled"
            ? await proResponse.value.json()
            : { error: proResponse.reason?.message || "网络错误" };

        setTestResults((prev) => ({
          ...prev,
          proModel: {
            error: proError.error || proError.details || "PRO模型请求失败",
            completed: false,
          },
        }));
        addTestLog(
          `❌ PRO模型请求失败: ${proError.error || proError.details}`,
          "error",
        );
      }

      // 检查是否至少有一个模型成功
      const liteSuccess =
        liteResponse.status === "fulfilled" && liteResponse.value.ok;
      const proSuccess =
        proResponse.status === "fulfilled" && proResponse.value.ok;

      if (!liteSuccess && !proSuccess) {
        throw new Error("两个模型都请求失败");
      }

      addTestLog(`⏱️ 开始轮询任务状态...`, "info");

      // 设置超时检查 - 如果5分钟后还没完成就停止生成状态
      setTimeout(
        () => {
          if (isGenerating) {
            setIsGenerating(false);
            addTestLog(`⏰ 测试超时，请检查任务状态`, "warning");
          }
        },
        5 * 60 * 1000,
      ); // 5分钟超时
    } catch (error) {
      setIsGenerating(false);
      setError(error.message);
      addTestLog(`❌ A/B测试失败: ${error.message}`, "error");
    }
  };

  // 增强的轮询任务状态函数
  const pollTaskStatus = async (taskId, modelType) => {
    const modelName = modelType === "liteModel" ? "Lite I2V" : "PRO";

    try {
      const response = await fetch(`/api/video-generation?taskId=${taskId}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.details || data.error);
      }

      // 更新进度
      setProgress((prev) => ({
        ...prev,
        [modelType === "liteModel" ? "lite" : "pro"]: data.progress || 0,
      }));

      addTestLog(
        `📊 ${modelName}模型进度: ${data.progress}% - 状态: ${data.status}`,
        "info",
      );

      if (data.status === "succeeded" && data.videoUrl) {
        setTestResults((prev) => ({
          ...prev,
          [modelType]: {
            videoUrl: data.videoUrl,
            taskId: taskId,
            usage: data.usage,
            completed: true,
            modelId:
              data.modelId ||
              (modelType === "liteModel" ? "LITE_I2V" : "PRO_ENDPOINT"),
            completedAt: new Date().toLocaleTimeString(),
          },
        }));

        addTestLog(`🎉 ${modelName}模型视频生成成功！`, "success");

        // 检查是否两个模型都完成了
        setTimeout(() => {
          setTestResults((current) => {
            const bothCompleted =
              current.liteModel?.completed && current.proModel?.completed;
            const anyCompleted =
              current.liteModel?.completed || current.proModel?.completed;

            if (bothCompleted) {
              setIsGenerating(false);
              setTestStatus("completed");
              addTestLog(`🏁 A/B对比测试完成！`, "success");
            } else if (anyCompleted) {
              // 至少一个完成了，给另一个更多时间
              addTestLog(`⏳ 等待另一个模型完成...`, "info");
            }

            return current;
          });
        }, 1000);

        return true;
      } else if (data.status === "failed") {
        throw new Error(data.error || "视频生成失败");
      } else {
        // 继续轮询
        setTimeout(() => pollTaskStatus(taskId, modelType), 3000);
        return false;
      }
    } catch (error) {
      setTestResults((prev) => ({
        ...prev,
        [modelType]: {
          error: error.message,
          completed: false,
          failedAt: new Date().toLocaleTimeString(),
        },
      }));
      addTestLog(`❌ ${modelName}模型失败: ${error.message}`, "error");

      // 检查是否需要停止整个测试
      setTimeout(() => {
        setTestResults((current) => {
          const liteFinished =
            current.liteModel &&
            (current.liteModel.completed || current.liteModel.error);
          const proFinished =
            current.proModel &&
            (current.proModel.completed || current.proModel.error);

          if (liteFinished && proFinished) {
            setIsGenerating(false);
            setTestStatus("completed");
            addTestLog(`⚠️ A/B对比测试结束（部分失败）`, "warning");
          }

          return current;
        });
      }, 1000);

      return false;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* 标题区域 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4 flex items-center justify-center">
            <Zap className="mr-3 text-yellow-500" size={36} />🆚 豆包模型 A/B
            对比测试
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            对比测试新的{" "}
            <span className="font-semibold text-blue-600">
              Doubao-Seedance-1.0-lite-i2v
            </span>{" "}
            模型 与原有{" "}
            <span className="font-semibold text-purple-600">PRO接入点</span>{" "}
            模型在虚拟试衣上的表现
          </p>
        </div>

        {/* 对比说明 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-xl">
            <h3 className="text-xl font-semibold mb-3 flex items-center">
              <Star className="mr-2" size={20} />🆕 Lite I2V 模型
            </h3>
            <ul className="space-y-2 text-sm">
              <li>• 专门针对图生视频优化</li>
              <li>• 支持 reference_image 角色</li>
              <li>• 更好的人物一致性控制</li>
              <li>• 针对换衣任务优化</li>
            </ul>
          </div>
          <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6 rounded-xl">
            <h3 className="text-xl font-semibold mb-3 flex items-center">
              <Settings className="mr-2" size={20} />📊 PRO 接入点模型
            </h3>
            <ul className="space-y-2 text-sm">
              <li>• 当前使用的模型</li>
              <li>• 支持 first_frame 角色</li>
              <li>• 通用视频生成能力</li>
              <li>• 稳定的基准表现</li>
            </ul>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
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

          {/* 中间和右侧：对比结果区域 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 开始测试按钮 */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <button
                onClick={startABTest}
                disabled={
                  isGenerating || !userPhoto || clothingItems.length === 0
                }
                className={`w-full py-4 rounded-xl font-semibold text-white flex items-center justify-center space-x-2 ${
                  isGenerating || !userPhoto || clothingItems.length === 0
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                }`}
              >
                {isGenerating ? (
                  <>
                    <Clock className="animate-spin" size={20} />
                    <span>同时生成中...</span>
                  </>
                ) : (
                  <>
                    <Video size={20} />
                    <span>🆚 开始A/B对比测试</span>
                  </>
                )}
              </button>
            </div>

            {/* 对比结果展示 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Lite模型结果 */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center text-blue-600">
                  <Star className="mr-2" size={20} />🆕 Lite I2V 模型
                </h3>

                {testResults.liteModel?.completed ? (
                  <div>
                    <video
                      src={testResults.liteModel.videoUrl}
                      controls
                      className="w-full rounded-lg mb-3"
                      style={{ maxHeight: "300px" }}
                    />
                    <div className="text-sm text-gray-600">
                      <p>✅ 生成完成</p>
                      <p>进度: 100%</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                      {isGenerating ? (
                        <div className="text-center">
                          <Clock
                            className="animate-spin mx-auto mb-2 text-blue-500"
                            size={32}
                          />
                          <p className="text-gray-600">
                            生成中... {progress.lite}%
                          </p>
                        </div>
                      ) : (
                        <p className="text-gray-500">等待生成</p>
                      )}
                    </div>
                    {testResults.liteModel?.error && (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                        <p className="text-red-700 text-sm">
                          {testResults.liteModel.error}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* PRO模型结果 */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center text-purple-600">
                  <Settings className="mr-2" size={20} />📊 PRO 接入点
                </h3>

                {testResults.proModel?.completed ? (
                  <div>
                    <video
                      src={testResults.proModel.videoUrl}
                      controls
                      className="w-full rounded-lg mb-3"
                      style={{ maxHeight: "300px" }}
                    />
                    <div className="text-sm text-gray-600">
                      <p>✅ 生成完成</p>
                      <p>进度: 100%</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                      {isGenerating ? (
                        <div className="text-center">
                          <Clock
                            className="animate-spin mx-auto mb-2 text-purple-500"
                            size={32}
                          />
                          <p className="text-gray-600">
                            生成中... {progress.pro}%
                          </p>
                        </div>
                      ) : (
                        <p className="text-gray-500">等待生成</p>
                      )}
                    </div>
                    {testResults.proModel?.error && (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                        <p className="text-red-700 text-sm">
                          {testResults.proModel.error}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* 评估指标 */}
            {(testResults.liteModel?.completed ||
              testResults.proModel?.completed) && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-semibold mb-4 flex items-center">
                  <Eye className="mr-2 text-orange-600" size={24} />📊 对比评估
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-3">🎯 评估维度</h4>
                    <ul className="space-y-2 text-sm text-gray-700">
                      <li>• 人物一致性保持程度</li>
                      <li>• 衣物还原准确度</li>
                      <li>• 动作执行流畅度</li>
                      <li>• 视频质量和细节</li>
                      <li>• 整体视觉效果</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-3">🔍 观察重点</h4>
                    <ul className="space-y-2 text-sm text-gray-700">
                      <li>• 人物面部特征是否保持一致</li>
                      <li>• 衣物颜色和款式是否匹配</li>
                      <li>• 换衣过程是否自然</li>
                      <li>• 是否有明显的AI生成痕迹</li>
                      <li>• 光照和背景的处理效果</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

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
