"use client";

import React, { useState } from "react";

export default function TestSmartBackgroundFixed() {
  const [imageFile, setImageFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setImageFile(file);
      setResults(null);
      setError(null);
    }
  };

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result.split(",")[1]);
      reader.onerror = (error) => reject(error);
    });
  };

  const testSmartBackground = async () => {
    if (!imageFile) {
      setError("请先选择图片文件");
      return;
    }

    setIsProcessing(true);
    setError(null);
    setResults(null);

    try {
      console.log("🔄 开始智能背景测试...");

      // 转换图片为base64
      const base64Image = await convertToBase64(imageFile);

      // 测试不同的衣物信息
      const testCases = [
        {
          name: "黑色T恤测试",
          clothing_info: {
            color: "黑色",
            name: "黑色T恤",
            category: "tops",
            tags: ["休闲", "基础款"],
          },
        },
        {
          name: "白色衬衫测试",
          clothing_info: {
            color: "白色",
            name: "白色衬衫",
            category: "shirts",
            tags: ["正装", "商务"],
          },
        },
        {
          name: "深蓝色牛仔裤测试",
          clothing_info: {
            color: "深蓝色",
            name: "牛仔裤",
            category: "pants",
            tags: ["休闲", "经典"],
          },
        },
      ];

      const testResults = [];

      for (const testCase of testCases) {
        console.log(`🧪 测试用例: ${testCase.name}`);

        const response = await fetch("/api/clothing/segment", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            image: base64Image,
            processing_type: "rembg",
            clothing_info: testCase.clothing_info,
            options: {
              add_smart_background: true,
              size: "auto",
            },
          }),
        });

        console.log(`📡 ${testCase.name} 响应状态:`, response.status);

        if (response.ok) {
          const result = await response.json();
          console.log(`✅ ${testCase.name} 成功:`, result);

          testResults.push({
            testCase: testCase.name,
            success: true,
            data: result,
            clothingInfo: testCase.clothing_info,
          });
        } else {
          const errorText = await response.text();
          console.error(`❌ ${testCase.name} 失败:`, errorText);

          testResults.push({
            testCase: testCase.name,
            success: false,
            error: errorText,
            clothingInfo: testCase.clothing_info,
          });
        }

        // 避免API限制，每个测试间隔1秒
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }

      setResults(testResults);
      console.log("🎉 所有测试完成:", testResults);
    } catch (error) {
      console.error("❌ 测试过程中发生错误:", error);
      setError(`测试失败: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            🎨 智能背景修复测试
          </h1>

          <div className="mb-6">
            <p className="text-gray-600 mb-4">
              测试修复后的智能背景功能 - 统一使用淡灰色背景 (#F8F9FA)
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  选择测试图片
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>

              {imageFile && (
                <div>
                  <p className="text-sm text-gray-600 mb-2">预览图片:</p>
                  <img
                    src={URL.createObjectURL(imageFile)}
                    alt="预览"
                    className="max-w-xs h-auto rounded border"
                  />
                </div>
              )}

              <button
                onClick={testSmartBackground}
                disabled={!imageFile || isProcessing}
                className={`px-6 py-2 rounded-lg font-medium ${
                  !imageFile || isProcessing
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                {isProcessing ? "🔄 测试中..." : "🧪 开始智能背景测试"}
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <h3 className="text-red-800 font-medium mb-2">❌ 错误</h3>
              <p className="text-red-700">{error}</p>
            </div>
          )}

          {results && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900">
                📊 测试结果
              </h2>

              {results.map((result, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-lg p-4"
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-medium text-gray-900">
                      {result.testCase}
                    </h3>
                    <span
                      className={`px-2 py-1 rounded text-sm font-medium ${
                        result.success
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {result.success ? "✅ 成功" : "❌ 失败"}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <h4 className="font-medium text-gray-700 mb-1">
                        衣物信息:
                      </h4>
                      <div className="bg-gray-50 p-2 rounded text-sm">
                        <p>
                          <strong>颜色:</strong> {result.clothingInfo.color}
                        </p>
                        <p>
                          <strong>名称:</strong> {result.clothingInfo.name}
                        </p>
                        <p>
                          <strong>类别:</strong> {result.clothingInfo.category}
                        </p>
                        <p>
                          <strong>标签:</strong>{" "}
                          {result.clothingInfo.tags.join(", ")}
                        </p>
                      </div>
                    </div>

                    {result.success ? (
                      <div>
                        <h4 className="font-medium text-gray-700 mb-2">
                          智能背景结果:
                        </h4>
                        <div className="bg-green-50 p-3 rounded">
                          <p>
                            <strong>🎨 背景色:</strong>{" "}
                            {result.data.smart_background?.background_color ||
                              "无"}
                          </p>
                          <p>
                            <strong>📝 选择理由:</strong>{" "}
                            {result.data.smart_background?.reasoning || "无"}
                          </p>
                          <p>
                            <strong>⚡ 处理时间:</strong>{" "}
                            {result.data.analysis?.total_processing_time ||
                              "无"}
                            秒
                          </p>
                          <p>
                            <strong>🔧 处理方法:</strong> {result.data.method}
                          </p>

                          {result.data.segmented_image_url && (
                            <div className="mt-3">
                              <p className="text-sm font-medium mb-2">
                                带背景最终图片:
                              </p>
                              <img
                                src={result.data.segmented_image_url}
                                alt="带背景的处理结果"
                                className="max-w-sm h-auto rounded border"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div>
                        <h4 className="font-medium text-red-700 mb-1">
                          错误信息:
                        </h4>
                        <div className="bg-red-50 p-2 rounded text-sm text-red-700">
                          {result.error}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <h3 className="text-blue-900 font-medium mb-2">🎯 预期结果</h3>
            <div className="text-blue-800 text-sm space-y-1">
              <p>
                • <strong>深色衣物</strong>：应该使用淡灰色背景 (#F8F9FA)
              </p>
              <p>
                • <strong>浅色衣物</strong>：应该使用淡灰色背景 (#F8F9FA)
              </p>
              <p>
                • <strong>所有测试用例</strong>：都应该使用统一的淡灰色背景
              </p>
              <p>
                • <strong>返回图片</strong>：应该是PNG格式的带背景最终图片
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
