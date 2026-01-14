"use client";

import { useState, useRef } from "react";

export default function TestStorageFlow() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [testResults, setTestResults] = useState({});
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);
  const fileInputRef = useRef(null);

  const addLog = (message, type = "info") => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, { message, type, timestamp }]);
    console.log(`[${timestamp}] ${message}`);
  };

  const clearLogs = () => {
    setLogs([]);
    setTestResults({});
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);

      // 创建预览
      const reader = new FileReader();
      reader.onload = (e) => {
        setFilePreview(e.target.result);
      };
      reader.readAsDataURL(file);

      addLog(`📁 文件已选择: ${file.name}`, "info");
      addLog(`📊 文件大小: ${Math.round(file.size / 1024)}KB`, "info");
      addLog(`🎨 文件类型: ${file.type}`, "info");
    }
  };

  const testStorageFlow = async () => {
    if (!selectedFile) {
      addLog("❌ 请先选择文件", "error");
      return;
    }

    setLoading(true);
    clearLogs();

    try {
      addLog("🚀 开始存储流程测试...", "info");
      addLog("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━", "info");

      // 步骤1: 转换为Base64
      addLog("\n📝 步骤1/4: 转换文件为Base64...", "info");
      const startTime1 = Date.now();

      const reader = new FileReader();
      const base64 = await new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(selectedFile);
      });

      const duration1 = Date.now() - startTime1;
      addLog(`✅ Base64转换成功 (${duration1}ms)`, "success");
      addLog(`📏 Base64长度: ${base64.length}字符`, "info");
      addLog(
        `💾 预估大小: ${Math.round((base64.length * 3) / 4 / 1024)}KB`,
        "info",
      );

      // 步骤2: 上传到存储
      addLog("\n📤 步骤2/4: 上传到Supabase存储...", "info");
      const startTime2 = Date.now();

      const uploadResponse = await fetch("/api/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ base64 }),
      });

      const duration2 = Date.now() - startTime2;
      const uploadData = await uploadResponse.json();

      if (uploadResponse.ok) {
        addLog(`✅ 上传成功 (${duration2}ms)`, "success");
        addLog(`🌐 图片URL: ${uploadData.url}`, "success");
        setTestResults((prev) => ({ ...prev, uploadUrl: uploadData.url }));
      } else {
        throw new Error(
          `上传失败: ${uploadData.error || uploadResponse.statusText}`,
        );
      }

      // 步骤3: 保存到数据库
      addLog("\n💾 步骤3/4: 保存到数据库...", "info");
      const startTime3 = Date.now();

      const clothingData = {
        name: `测试衣物_${Date.now()}`,
        category_id: 1, // 默认分类
        image_url: uploadData.url,
        color: "测试颜色",
        brand: "测试品牌",
        season: "spring_summer",
        tags: ["测试标签"],
        size_info: "M",
        storage_location: "测试位置",
      };

      const saveResponse = await fetch("/api/clothing", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(clothingData),
      });

      const duration3 = Date.now() - startTime3;
      const saveData = await saveResponse.json();

      if (saveResponse.ok) {
        addLog(`✅ 数据库保存成功 (${duration3}ms)`, "success");
        addLog(`🆔 衣物ID: ${saveData.item.id}`, "success");
        setTestResults((prev) => ({
          ...prev,
          itemId: saveData.item.id,
          savedItem: saveData.item,
        }));
      } else {
        throw new Error(
          `数据库保存失败: ${saveData.error || saveResponse.statusText}`,
        );
      }

      // 步骤4: 从数据库读取验证
      addLog("\n📖 步骤4/4: 从数据库读取验证...", "info");
      const startTime4 = Date.now();

      const retrieveResponse = await fetch(`/api/clothing/${saveData.item.id}`);
      const duration4 = Date.now() - startTime4;
      const retrieveData = await retrieveResponse.json();

      if (retrieveResponse.ok) {
        addLog(`✅ 数据库读取成功 (${duration4}ms)`, "success");
        addLog(
          `📄 读取数据完整性: ${retrieveData.item ? "✅" : "❌"}`,
          retrieveData.item ? "success" : "error",
        );
        addLog(
          `🖼️ 图片URL一致性: ${retrieveData.item?.image_url === uploadData.url ? "✅" : "❌"}`,
          retrieveData.item?.image_url === uploadData.url ? "success" : "error",
        );
        setTestResults((prev) => ({
          ...prev,
          retrievedItem: retrieveData.item,
        }));
      } else {
        throw new Error(
          `数据库读取失败: ${retrieveData.error || retrieveResponse.statusText}`,
        );
      }

      // 最终结果
      addLog("\n🎉 存储流程测试完成！", "success");
      addLog("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━", "info");

      const totalDuration = duration1 + duration2 + duration3 + duration4;
      addLog(`⏱️ 总耗时: ${totalDuration}ms`, "info");
      addLog(`  📝 Base64转换: ${duration1}ms`, "info");
      addLog(`  📤 文件上传: ${duration2}ms`, "info");
      addLog(`  💾 数据库保存: ${duration3}ms`, "info");
      addLog(`  📖 数据库读取: ${duration4}ms`, "info");
    } catch (error) {
      addLog(`❌ 测试失败: ${error.message}`, "error");
      console.error("Storage flow test error:", error);
    } finally {
      setLoading(false);
    }
  };

  const testDatabaseConnection = async () => {
    setLoading(true);
    addLog("🔌 测试数据库连接...", "info");

    try {
      // 测试分类表
      const categoriesResponse = await fetch("/api/categories");
      const categoriesData = await categoriesResponse.json();

      if (categoriesResponse.ok) {
        addLog(
          `✅ 分类表连接正常，共${categoriesData.length}个分类`,
          "success",
        );
      } else {
        addLog(`❌ 分类表连接失败: ${categoriesData.error}`, "error");
      }

      // 测试衣物表
      const clothingResponse = await fetch("/api/clothing");
      const clothingData = await clothingResponse.json();

      if (clothingResponse.ok) {
        addLog(`✅ 衣物表连接正常，共${clothingData.length}个衣物`, "success");
      } else {
        addLog(`❌ 衣物表连接失败: ${clothingData.error}`, "error");
      }
    } catch (error) {
      addLog(`❌ 数据库连接测试失败: ${error.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  const testEnvironmentVariables = () => {
    addLog("🔧 检查环境变量配置...", "info");

    // 这些变量应该在前端可见
    const publicVars = [
      "EXPO_PUBLIC_SUPABASE_URL",
      "EXPO_PUBLIC_SUPABASE_ANON_KEY",
    ];

    publicVars.forEach((varName) => {
      const value = process.env[varName];
      if (value) {
        addLog(`✅ ${varName}: ${value.substring(0, 20)}...`, "success");
      } else {
        addLog(`❌ ${varName}: 未设置`, "error");
      }
    });

    // 显示当前环境
    addLog(`🌍 当前环境: ${process.env.NODE_ENV}`, "info");
    addLog(`🔗 应用URL: ${process.env.APP_URL || "未设置"}`, "info");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">
            存储流程测试
          </h1>
          <p className="text-gray-600 mb-8">
            测试图片上传和数据库存储的完整流程
          </p>

          {/* 文件选择区域 */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">选择测试文件</h2>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 mb-4"
              >
                选择图片文件
              </button>

              {selectedFile && (
                <div className="mt-4">
                  <p className="text-gray-600">已选择: {selectedFile.name}</p>
                  {filePreview && (
                    <img
                      src={filePreview}
                      alt="预览"
                      className="mx-auto mt-4 max-w-64 max-h-64 object-contain rounded border"
                    />
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 测试按钮 */}
          <div className="mb-8 flex flex-wrap gap-4">
            <button
              onClick={testStorageFlow}
              disabled={loading || !selectedFile}
              className="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600 disabled:bg-gray-400"
            >
              {loading ? "测试中..." : "🚀 完整存储流程测试"}
            </button>

            <button
              onClick={testDatabaseConnection}
              disabled={loading}
              className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400"
            >
              🔌 数据库连接测试
            </button>

            <button
              onClick={testEnvironmentVariables}
              className="bg-purple-500 text-white px-6 py-2 rounded hover:bg-purple-600"
            >
              🔧 环境变量检查
            </button>

            <button
              onClick={clearLogs}
              className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600"
            >
              🧹 清空日志
            </button>
          </div>

          {/* 测试结果 */}
          {Object.keys(testResults).length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4">测试结果</h2>
              <div className="bg-gray-100 p-4 rounded border">
                <pre className="text-sm overflow-x-auto">
                  {JSON.stringify(testResults, null, 2)}
                </pre>
              </div>
            </div>
          )}

          {/* 日志区域 */}
          <div>
            <h2 className="text-xl font-semibold mb-4">测试日志</h2>
            <div className="bg-black text-green-400 p-4 rounded font-mono text-sm h-96 overflow-y-auto">
              {logs.length === 0 ? (
                <p className="text-gray-500">等待测试开始...</p>
              ) : (
                logs.map((log, index) => (
                  <div
                    key={index}
                    className={`mb-1 ${
                      log.type === "error"
                        ? "text-red-400"
                        : log.type === "success"
                          ? "text-green-400"
                          : "text-gray-300"
                    }`}
                  >
                    <span className="text-gray-500">[{log.timestamp}]</span>{" "}
                    {log.message}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
