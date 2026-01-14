"use client";

import { useState } from "react";

export default function SupabaseTestPage() {
  const [testResults, setTestResults] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const runTests = async () => {
    setIsLoading(true);
    const results = {};

    try {
      // 测试环境变量
      results.envVars = {
        supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL
          ? "✅ 已设置"
          : "❌ 未设置",
        supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY
          ? "✅ 已设置"
          : "❌ 未设置",
      };

      // 测试数据库连接
      try {
        const response = await fetch("/api/test-supabase-connection");
        const connectionData = await response.json();
        results.dbConnection = response.ok
          ? "✅ 连接成功"
          : `❌ 连接失败: ${connectionData.error}`;
        results.dbDetails = connectionData;
      } catch (error) {
        results.dbConnection = `❌ 连接错误: ${error.message}`;
      }

      // 测试衣物数据查询
      try {
        const response = await fetch("/api/clothing?limit=1");
        const clothingData = await response.json();
        results.clothingQuery = response.ok
          ? `✅ 查询成功 (${clothingData.clothing?.length || 0} 项)`
          : `❌ 查询失败: ${clothingData.error}`;
      } catch (error) {
        results.clothingQuery = `❌ 查询错误: ${error.message}`;
      }

      // 测试收藏功能
      try {
        const response = await fetch("/api/favorites?limit=1");
        const favoritesData = await response.json();
        results.favoritesQuery = response.ok
          ? `✅ 收藏查询成功 (${favoritesData.favorites?.length || 0} 项)`
          : `❌ 收藏查询失败: ${favoritesData.error}`;
      } catch (error) {
        results.favoritesQuery = `❌ 收藏查询错误: ${error.message}`;
      }
    } catch (error) {
      results.error = error.message;
    }

    setTestResults(results);
    setIsLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">
          🔧 Supabase 配置检查
        </h1>

        <div className="mb-6">
          <button
            onClick={runTests}
            disabled={isLoading}
            className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            {isLoading ? "检查中..." : "开始检查"}
          </button>
        </div>

        {Object.keys(testResults).length > 0 && (
          <div className="space-y-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <h2 className="text-xl font-semibold mb-4">📋 检查结果</h2>

              {testResults.envVars && (
                <div className="mb-4">
                  <h3 className="font-medium text-gray-700 mb-2">
                    🔐 环境变量
                  </h3>
                  <div className="bg-white rounded p-3 border">
                    <div>Supabase URL: {testResults.envVars.supabaseUrl}</div>
                    <div>Supabase Key: {testResults.envVars.supabaseKey}</div>
                  </div>
                </div>
              )}

              {testResults.dbConnection && (
                <div className="mb-4">
                  <h3 className="font-medium text-gray-700 mb-2">
                    🗄️ 数据库连接
                  </h3>
                  <div className="bg-white rounded p-3 border">
                    <div>{testResults.dbConnection}</div>
                    {testResults.dbDetails && (
                      <pre className="mt-2 text-sm text-gray-600 bg-gray-50 p-2 rounded overflow-auto">
                        {JSON.stringify(testResults.dbDetails, null, 2)}
                      </pre>
                    )}
                  </div>
                </div>
              )}

              {testResults.clothingQuery && (
                <div className="mb-4">
                  <h3 className="font-medium text-gray-700 mb-2">
                    👕 衣物数据查询
                  </h3>
                  <div className="bg-white rounded p-3 border">
                    {testResults.clothingQuery}
                  </div>
                </div>
              )}

              {testResults.favoritesQuery && (
                <div className="mb-4">
                  <h3 className="font-medium text-gray-700 mb-2">
                    ⭐ 收藏数据查询
                  </h3>
                  <div className="bg-white rounded p-3 border">
                    {testResults.favoritesQuery}
                  </div>
                </div>
              )}

              {testResults.error && (
                <div className="mb-4">
                  <h3 className="font-medium text-red-600 mb-2">❌ 错误信息</h3>
                  <div className="bg-red-50 rounded p-3 border border-red-200 text-red-700">
                    {testResults.error}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-blue-50 rounded-lg p-4">
              <h2 className="text-lg font-semibold text-blue-800 mb-2">
                💡 建议
              </h2>
              <ul className="text-blue-700 space-y-1">
                <li>• 确保所有环境变量都已正确设置</li>
                <li>• 检查 Supabase 项目是否正常运行</li>
                <li>• 验证数据库表结构是否完整</li>
                <li>• 确认 RLS (行级安全) 策略配置正确</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
