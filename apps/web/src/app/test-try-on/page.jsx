"use client";

import { useState, useRef, useEffect } from "react";

export default function TestTryOnPage() {
  const [userPhotoUrl, setUserPhotoUrl] = useState("");
  const [clothingItemId, setClothingItemId] = useState("");
  const [garmentPhotoUrl, setGarmentPhotoUrl] = useState("");
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTasks, setActiveTasks] = useState(new Set());
  const pollingIntervals = useRef({});

  // 清理轮询定时器
  useEffect(() => {
    return () => {
      Object.values(pollingIntervals.current).forEach(clearInterval);
    };
  }, []);

  const startTryOn = async () => {
    if (!userPhotoUrl || (!clothingItemId && !garmentPhotoUrl)) {
      setError("请填写用户照片URL和衣物信息");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log("🚀 Starting try-on process...");

      const requestBody = {
        user_photo_url: userPhotoUrl,
        ...(clothingItemId && { clothing_item_id: parseInt(clothingItemId) }),
        ...(garmentPhotoUrl && { garment_photo_url: garmentPhotoUrl }),
      };

      const response = await fetch("/api/try-on", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.details || data.error || "Unknown error");
      }

      console.log("✅ Task created:", data);

      // 添加新任务到列表
      const newTask = {
        id: data.task_id,
        status: data.status,
        user_photo_url: userPhotoUrl,
        clothing_item_id: clothingItemId,
        garment_photo_url: garmentPhotoUrl,
        created_at: new Date().toISOString(),
        result_photo_url: null,
        error_message: null,
        processing_time_seconds: null,
      };

      setTasks((prev) => [newTask, ...prev]);
      setActiveTasks((prev) => new Set([...prev, data.task_id]));

      // 开始轮询这个任务
      startPolling(data.task_id);
    } catch (err) {
      console.error("❌ Error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const startPolling = (taskId) => {
    const interval = setInterval(async () => {
      try {
        const response = await fetch(`/api/try-on?task_id=${taskId}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.details || data.error);
        }

        const task = data.task;
        console.log(`📊 Task ${taskId} status:`, task.status);

        // 更新任务状态
        setTasks((prev) =>
          prev.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  status: task.status,
                  result_photo_url: task.result_photo_url,
                  error_message: task.error_message,
                  processing_time_seconds: task.processing_time_seconds,
                  completed_at: task.completed_at,
                }
              : t,
          ),
        );

        // 如果任务完成或失败，停止轮询
        if (task.status === "completed" || task.status === "failed") {
          clearInterval(pollingIntervals.current[taskId]);
          delete pollingIntervals.current[taskId];
          setActiveTasks((prev) => {
            const newSet = new Set(prev);
            newSet.delete(taskId);
            return newSet;
          });
        }
      } catch (error) {
        console.error(`❌ Polling error for task ${taskId}:`, error);
        clearInterval(pollingIntervals.current[taskId]);
        delete pollingIntervals.current[taskId];
        setActiveTasks((prev) => {
          const newSet = new Set(prev);
          newSet.delete(taskId);
          return newSet;
        });
      }
    }, 3000);

    pollingIntervals.current[taskId] = interval;
  };

  const loadTaskHistory = async () => {
    try {
      const response = await fetch("/api/try-on?limit=20");
      const data = await response.json();

      if (response.ok) {
        setTasks(data.tasks);
      }
    } catch (error) {
      console.error("Failed to load task history:", error);
    }
  };

  const cancelTask = async (taskId) => {
    try {
      const response = await fetch("/api/try-on", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "cancel",
          task_ids: [taskId],
        }),
      });

      if (response.ok) {
        // 停止轮询
        if (pollingIntervals.current[taskId]) {
          clearInterval(pollingIntervals.current[taskId]);
          delete pollingIntervals.current[taskId];
        }
        setActiveTasks((prev) => {
          const newSet = new Set(prev);
          newSet.delete(taskId);
          return newSet;
        });

        // 重新加载任务列表
        loadTaskHistory();
      }
    } catch (error) {
      console.error("Failed to cancel task:", error);
    }
  };

  const retryTask = async (taskId) => {
    try {
      const response = await fetch("/api/try-on", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "retry",
          task_ids: [taskId],
        }),
      });

      if (response.ok) {
        setActiveTasks((prev) => new Set([...prev, taskId]));
        startPolling(taskId);
        loadTaskHistory();
      }
    } catch (error) {
      console.error("Failed to retry task:", error);
    }
  };

  const fillSampleData = () => {
    setUserPhotoUrl("https://example.com/user-photo.jpg");
    setClothingItemId("1");
    setGarmentPhotoUrl("");
  };

  // 初始加载任务历史
  useEffect(() => {
    loadTaskHistory();
  }, []);

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">
          👕 虚拟试衣测试
        </h1>

        <div className="bg-blue-50 p-4 rounded-lg mb-6">
          <h2 className="text-lg font-semibold text-blue-800 mb-2">
            📋 功能说明
          </h2>
          <p className="text-blue-700">
            使用 Replicate 的 cuuupid/idm-vton 模型进行虚拟试衣。
            支持任务跟踪、实时状态查询和结果预览。
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                用户照片 URL *
              </label>
              <input
                type="url"
                value={userPhotoUrl}
                onChange={(e) => setUserPhotoUrl(e.target.value)}
                placeholder="用户全身照片的 URL"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                衣物项目 ID（优先）
              </label>
              <input
                type="number"
                value={clothingItemId}
                onChange={(e) => setClothingItemId(e.target.value)}
                placeholder="数据库中的衣物 ID"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                或者：衣物图片 URL
              </label>
              <input
                type="url"
                value={garmentPhotoUrl}
                onChange={(e) => setGarmentPhotoUrl(e.target.value)}
                placeholder="衣物图片的 URL（如果没有 ID）"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-2">
              <button
                onClick={startTryOn}
                disabled={loading}
                className={`w-full px-4 py-2 rounded-md font-medium ${
                  loading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-purple-600 hover:bg-purple-700"
                } text-white transition-colors`}
              >
                {loading ? "🔄 创建任务中..." : "👕 开始试衣"}
              </button>

              <button
                onClick={fillSampleData}
                className="w-full px-4 py-2 border border-gray-300 rounded-md font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                📝 填充示例数据
              </button>

              <button
                onClick={loadTaskHistory}
                className="w-full px-4 py-2 border border-purple-300 rounded-md font-medium text-purple-700 hover:bg-purple-50 transition-colors"
              >
                🔄 刷新任务列表
              </button>
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">
              🔧 技术细节
            </h3>
            <div className="space-y-2 text-sm">
              <p>
                <strong>模型:</strong> cuuupid/idm-vton
              </p>
              <p>
                <strong>平台:</strong> Replicate
              </p>
              <p>
                <strong>存储:</strong> Supabase Storage
              </p>
              <p>
                <strong>状态跟踪:</strong> 数据库 + 轮询
              </p>
              <p>
                <strong>预计时间:</strong> 60-120 秒/件
              </p>
            </div>

            <div className="mt-4">
              <h4 className="font-semibold text-gray-800 mb-2">📊 活跃任务</h4>
              <div className="text-sm">
                {activeTasks.size > 0 ? (
                  <div className="space-y-1">
                    {Array.from(activeTasks).map((taskId) => (
                      <div key={taskId} className="flex items-center gap-2">
                        <div className="animate-spin w-3 h-3 border border-purple-500 border-t-transparent rounded-full"></div>
                        <span className="text-purple-700">任务 #{taskId}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">暂无活跃任务</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold text-red-800 mb-2">❌ 错误</h3>
            <p className="text-red-700">{error}</p>
          </div>
        )}
      </div>

      {/* 任务历史 */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold mb-4 text-gray-800">
          📝 试衣任务历史
        </h2>

        {tasks.length === 0 ? (
          <div className="text-center py-8 text-gray-500">暂无试衣任务</div>
        ) : (
          <div className="space-y-4">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="border border-gray-200 rounded-lg p-4"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-800">
                      任务 #{task.id}
                    </h3>
                    <p className="text-sm text-gray-600">
                      创建时间: {new Date(task.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        task.status === "completed"
                          ? "bg-green-100 text-green-800"
                          : task.status === "failed"
                            ? "bg-red-100 text-red-800"
                            : task.status === "processing"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {task.status === "completed"
                        ? "✅ 完成"
                        : task.status === "failed"
                          ? "❌ 失败"
                          : task.status === "processing"
                            ? "🔄 处理中"
                            : "⏳ 等待"}
                    </span>

                    {task.status === "pending" ||
                    task.status === "processing" ? (
                      <button
                        onClick={() => cancelTask(task.id)}
                        className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200"
                      >
                        取消
                      </button>
                    ) : task.status === "failed" ? (
                      <button
                        onClick={() => retryTask(task.id)}
                        className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                      >
                        重试
                      </button>
                    ) : null}
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  {/* 用户照片 */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">
                      用户照片
                    </h4>
                    <img
                      src={task.user_photo_url}
                      alt="用户照片"
                      className="w-full h-32 object-cover rounded border"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  </div>

                  {/* 衣物信息 */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">
                      衣物信息
                    </h4>
                    <div className="text-sm text-gray-600">
                      {task.clothing_name && (
                        <p>
                          <strong>名称:</strong> {task.clothing_name}
                        </p>
                      )}
                      {task.clothing_item_id && (
                        <p>
                          <strong>ID:</strong> {task.clothing_item_id}
                        </p>
                      )}
                      {task.garment_photo_url && (
                        <img
                          src={task.garment_photo_url}
                          alt="衣物"
                          className="w-full h-24 object-cover rounded border mt-2"
                          onError={(e) => {
                            e.target.style.display = "none";
                          }}
                        />
                      )}
                    </div>
                  </div>

                  {/* 试衣结果 */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">
                      试衣结果
                    </h4>
                    {task.status === "completed" && task.result_photo_url ? (
                      <div>
                        <img
                          src={task.result_photo_url}
                          alt="试衣结果"
                          className="w-full h-32 object-cover rounded border"
                        />
                        {task.processing_time_seconds && (
                          <p className="text-xs text-gray-500 mt-1">
                            处理时间: {task.processing_time_seconds}秒
                          </p>
                        )}
                      </div>
                    ) : task.status === "failed" ? (
                      <div className="text-red-600 text-sm">
                        <p>❌ 处理失败</p>
                        {task.error_message && (
                          <p className="text-xs mt-1">{task.error_message}</p>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-32 bg-gray-100 rounded">
                        <div className="text-center text-gray-500">
                          <div className="animate-spin w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                          <p className="text-sm">处理中...</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
