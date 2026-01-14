"use client";

import { useState, useEffect } from "react";

export default function RembgApiGuide() {
  const [apiStatus, setApiStatus] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkApiStatus();
  }, []);

  const checkApiStatus = async () => {
    try {
      const responses = await Promise.all([
        fetch("/api/rembg?action=info"),
        fetch("/api/clothing/segment?action=info"),
        fetch("/api/clothing/background-removal"),
        fetch("/api/clothing/background-removal?action=stats"),
      ]);

      const [rembgInfo, segmentInfo, backgroundRemovalInfo, statsInfo] =
        await Promise.all(responses.map((r) => r.json()));

      setApiStatus({
        rembg: rembgInfo,
        segment: segmentInfo,
        backgroundRemoval: backgroundRemovalInfo,
        stats: statsInfo,
      });
    } catch (error) {
      console.error("Failed to check API status:", error);
    } finally {
      setLoading(false);
    }
  };

  const apiExamples = {
    uploadWithAutoBackground: {
      title: "上传衣物时自动移除背景",
      method: "POST",
      endpoint: "/api/clothing",
      description: "新增衣物时可以选择自动处理背景移除",
      code: `fetch('/api/clothing', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: "白色T恤",
    category_id: 1,
    image_url: "https://example.com/shirt.jpg",
    color: "白色",
    brand: "Nike",
    season: "spring_summer",
    
    // 🎯 新增：背景移除选项
    auto_remove_background: true,
    processing_type: "rembg",        // rembg, ai, coreml
    keep_original: true             // 保留原图，添加处理后版本
  })
});`,
    },

    singleBackgroundRemoval: {
      title: "单个衣物背景移除",
      method: "POST",
      endpoint: "/api/clothing/background-removal",
      description: "为现有衣物项目进行背景移除处理",
      code: `fetch('/api/clothing/background-removal', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    action: "single",
    clothing_item_id: 123,
    processing_type: "rembg",
    options: {
      model: "isnet-general-use",
      return_mask: true
    },
    replace_original: false,        // 不替换原图
    add_processed_version: true     // 添加处理后版本
  })
});`,
    },

    batchProcessing: {
      title: "批量背景移除处理",
      method: "POST",
      endpoint: "/api/clothing/background-removal",
      description: "批量处理多个衣物项目的背景移除",
      code: `fetch('/api/clothing/background-removal', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    action: "batch",
    clothing_item_ids: [123, 456, 789],
    processing_type: "rembg",
    options: {
      model: "isnet-general-use"
    },
    replace_original: false,
    add_processed_version: true
  })
});`,
    },

    directRembg: {
      title: "直接调用rembg服务",
      method: "POST",
      endpoint: "/api/rembg",
      description: "直接使用rembg微服务进行背景移除",
      code: `fetch('/api/rembg', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    image: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/...",
    model: "isnet-general-use",       // 模型选择
    return_mask: true                // 是否返回遮罩
  })
});`,
    },

    getStats: {
      title: "获取背景移除统计",
      method: "GET",
      endpoint: "/api/clothing/background-removal?action=stats",
      description: "获取背景移除处理的统计信息",
      code: `fetch('/api/clothing/background-removal?action=stats')
.then(response => response.json())
.then(data => {
  console.log('总衣物数量:', data.stats.total_clothing_items);
  console.log('最近添加:', data.stats.recently_added);
});`,
    },

    getCandidates: {
      title: "获取处理候选项目",
      method: "GET",
      endpoint: "/api/clothing/background-removal?action=candidates",
      description: "获取适合进行背景移除的衣物项目列表",
      code: `fetch('/api/clothing/background-removal?action=candidates')
.then(response => response.json())
.then(data => {
  console.log('候选项目:', data.candidates);
  data.candidates.forEach(item => {
    console.log(\`\${item.name} - \${item.category}\`);
  });
});`,
    },
  };

  const modelOptions = [
    { name: "isnet-general-use", description: "通用物体分割，适合大部分衣物" },
    { name: "u2net_human_seg", description: "人物分割，适合有人物的照片" },
    { name: "birefnet-general", description: "高精度通用分割" },
    { name: "u2net", description: "经典U2Net模型" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">检查API状态中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🎯 Rembg API 集成指南
          </h1>
          <p className="text-xl text-gray-600 mb-6">
            智能衣柜应用的背景移除API完整文档
          </p>
        </div>

        {/* API Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {Object.entries(apiStatus).map(([key, status]) => (
            <div key={key} className="bg-white rounded-lg shadow-md p-6">
              <h3 className="font-semibold text-gray-800 mb-2">
                {key === "rembg" && "🎯 Rembg 服务"}
                {key === "segment" && "🖼️ 分割服务"}
                {key === "backgroundRemoval" && "🔄 背景移除"}
                {key === "stats" && "📊 统计信息"}
              </h3>
              <div className="text-sm">
                <div
                  className={`inline-flex px-2 py-1 rounded-full text-xs ${
                    status.status?.includes("✅") || status.success !== false
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {status.status?.includes("✅") || status.success !== false
                    ? "正常运行"
                    : "服务异常"}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Available Models */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">🤖 可用模型</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {modelOptions.map((model, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-lg p-4"
              >
                <h3 className="font-semibold text-blue-600 mb-2">
                  {model.name}
                </h3>
                <p className="text-gray-600 text-sm">{model.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* API Examples */}
        <div className="space-y-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            📖 API 使用示例
          </h2>

          {Object.entries(apiExamples).map(([key, example]) => (
            <div
              key={key}
              className="bg-white rounded-lg shadow-md overflow-hidden"
            >
              <div className="bg-gray-800 text-white p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">{example.title}</h3>
                  <div className="flex items-center space-x-2">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        example.method === "POST"
                          ? "bg-green-600 text-white"
                          : "bg-blue-600 text-white"
                      }`}
                    >
                      {example.method}
                    </span>
                    <code className="text-gray-300 text-sm">
                      {example.endpoint}
                    </code>
                  </div>
                </div>
                <p className="text-gray-300 text-sm mt-2">
                  {example.description}
                </p>
              </div>

              <div className="p-6">
                <pre className="bg-gray-100 rounded-lg p-4 overflow-x-auto">
                  <code className="text-sm text-gray-800">{example.code}</code>
                </pre>
              </div>
            </div>
          ))}
        </div>

        {/* Response Format */}
        <div className="bg-white rounded-lg shadow-md p-6 mt-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">📤 响应格式</h2>

          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">
                成功响应示例：
              </h3>
              <pre className="bg-green-50 border border-green-200 rounded-lg p-4 text-sm overflow-x-auto">
                {`{
  "success": true,
  "action": "single",
  "item": {
    "id": 123,
    "name": "白色T恤",
    "image_url": "https://processed-image-url.jpg",
    "processed_image_url": "https://processed-image-url.jpg",
    "mask_image_url": "https://mask-image-url.jpg",
    "background_removal_applied": true,
    "processing_metadata": {
      "method": "rembg_professional",
      "confidence": 0.95,
      "processing_time": 1200,
      "processed_at": "2025-11-14T...",
      "model_used": "isnet-general-use"
    }
  },
  "processing_result": {
    "original_image_url": "https://original-image-url.jpg",
    "processed_image_url": "https://processed-image-url.jpg",
    "mask_image_url": "https://mask-image-url.jpg",
    "method": "rembg_professional",
    "confidence": 0.95,
    "processing_time": 1200
  }
}`}
              </pre>
            </div>

            <div>
              <h3 className="font-semibold text-gray-800 mb-2">
                错误响应示例：
              </h3>
              <pre className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm overflow-x-auto">
                {`{
  "success": false,
  "error": "Background removal processing failed",
  "details": "rembg service unavailable",
  "suggestions": [
    "Check if rembg microservice is running",
    "Verify REMBG_SERVICE_URL environment variable",
    "Try fallback to existing processing methods"
  ],
  "timestamp": "2025-11-14T..."
}`}
              </pre>
            </div>
          </div>
        </div>

        {/* Integration Tips */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-8">
          <h2 className="text-2xl font-bold text-blue-900 mb-4">💡 集成建议</h2>

          <div className="space-y-4 text-blue-800">
            <div>
              <h3 className="font-semibold mb-2">🚀 性能优化：</h3>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>批量处理时建议每批不超过20个项目</li>
                <li>使用适当的延迟避免服务器过载</li>
                <li>考虑异步处理大批量任务</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-2">🎯 模型选择：</h3>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>
                  衣物产品照片：推荐 <code>isnet-general-use</code>
                </li>
                <li>
                  包含人物的穿搭照：推荐 <code>u2net_human_seg</code>
                </li>
                <li>
                  需要高精度处理：推荐 <code>birefnet-general</code>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-2">🔄 错误处理：</h3>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>始终检查API响应的 success 字段</li>
                <li>实现fallback机制（rembg失败时使用AI处理）</li>
                <li>提供用户友好的错误提示</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-12 py-8 border-t border-gray-200">
          <p className="text-gray-600">
            🎨 智能衣柜 Rembg 背景移除API - 让你的衣物照片更专业
          </p>
          <p className="text-sm text-gray-500 mt-2">
            更新时间: {new Date().toLocaleDateString("zh-CN")}
          </p>
        </div>
      </div>
    </div>
  );
}
