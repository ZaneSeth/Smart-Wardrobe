"use client";

import { useState } from "react";

export default function TestForeignKeyFixPage() {
  const [testResults, setTestResults] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const runForeignKeyTests = async () => {
    setIsLoading(true);
    const results = {};

    try {
      // 测试1: 尝试添加不存在的衣物ID到收藏
      console.log("Testing invalid clothing_item_id...");
      try {
        const response = await fetch("/api/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            clothing_item_id: 999999, // 不存在的ID
            category_type: "daily",
            season: "spring_summer",
          }),
        });

        const data = await response.json();

        if (response.status === 404) {
          results.invalidId = `✅ 正确处理: ${data.error}`;
        } else if (response.ok) {
          results.invalidId = `❌ 意外成功: 应该失败但成功了`;
        } else {
          results.invalidId = `⚠️ 其他错误 (${response.status}): ${data.error}`;
        }
      } catch (error) {
        results.invalidId = `❌ 网络错误: ${error.message}`;
      }

      // 测试2: 获取一个真实的衣物ID然后测试正常添加
      console.log("Testing valid clothing_item_id...");
      try {
        // 先获取一个真实的衣物
        const clothingResponse = await fetch("/api/clothing?limit=1");
        const clothingData = await clothingResponse.json();

        if (clothingData.clothing && clothingData.clothing.length > 0) {
          const realClothingId = clothingData.clothing[0].id;

          // 尝试添加真实的衣物到收藏
          const favoriteResponse = await fetch("/api/favorites", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              clothing_item_id: realClothingId,
              category_type: "daily",
              season: "spring_summer",
            }),
          });

          const favoriteData = await favoriteResponse.json();

          if (favoriteResponse.ok) {
            results.validId = `✅ 成功添加衣物 ${realClothingId} 到收藏`;

            // 清理：删除刚才添加的收藏
            try {
              await fetch(`/api/favorites/${favoriteData.favorite.id}`, {
                method: "DELETE",
              });
              results.cleanup = `✅ 测试数据已清理`;
            } catch (cleanupError) {
              results.cleanup = `⚠️ 清理失败，可能需要手动删除收藏 ID: ${favoriteData.favorite.id}`;
            }
          } else if (favoriteResponse.status === 409) {
            results.validId = `✅ 衣物已存在于收藏中 (预期行为)`;
          } else {
            results.validId = `❌ 添加失败 (${favoriteResponse.status}): ${favoriteData.error}`;
          }
        } else {
          results.validId = `⚠️ 无法测试：数据库中没有衣物数据`;
        }
      } catch (error) {
        results.validId = `❌ 测试错误: ${error.message}`;
      }

      // 测试3: 检查数据库中是否有孤儿收藏记录
      console.log("Checking for orphaned favorites...");
      try {
        const orphanResponse = await fetch("/api/test-orphaned-favorites");
        const orphanData = await orphanResponse.json();

        if (orphanResponse.ok) {
          if (orphanData.orphanedCount > 0) {
            results.orphanCheck = `⚠️ 发现 ${orphanData.orphanedCount} 个孤儿收藏记录`;
            results.orphanDetails = orphanData.orphanedFavorites;
          } else {
            results.orphanCheck = `✅ 没有孤儿收藏记录`;
          }
        } else {
          results.orphanCheck = `❌ 检查失败: ${orphanData.error}`;
        }
      } catch (error) {
        results.orphanCheck = `❌ 检查错误: ${error.message}`;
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
          🔧 外键约束错误修复测试
        </h1>

        <div className="bg-blue-50 rounded-lg p-4 mb-6">
          <h2 className="text-lg font-semibold text-blue-800 mb-2">
            🎯 测试目标
          </h2>
          <ul className="text-blue-700 space-y-1">
            <li>• 验证不存在的衣物ID会被正确拒绝</li>
            <li>• 验证存在的衣物ID可以正常添加收藏</li>
            <li>• 检查数据库中是否有孤儿收藏记录</li>
          </ul>
        </div>

        <div className="mb-6">
          <button
            onClick={runForeignKeyTests}
            disabled={isLoading}
            className="bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            {isLoading ? "测试中..." : "开始测试外键约束"}
          </button>
        </div>

        {Object.keys(testResults).length > 0 && (
          <div className="space-y-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <h2 className="text-xl font-semibold mb-4">📋 测试结果</h2>

              {testResults.invalidId && (
                <div className="mb-4">
                  <h3 className="font-medium text-gray-700 mb-2">
                    🚫 无效ID测试
                  </h3>
                  <div className="bg-white rounded p-3 border">
                    {testResults.invalidId}
                  </div>
                </div>
              )}

              {testResults.validId && (
                <div className="mb-4">
                  <h3 className="font-medium text-gray-700 mb-2">
                    ✅ 有效ID测试
                  </h3>
                  <div className="bg-white rounded p-3 border">
                    {testResults.validId}
                  </div>
                </div>
              )}

              {testResults.cleanup && (
                <div className="mb-4">
                  <h3 className="font-medium text-gray-700 mb-2">
                    🧹 清理结果
                  </h3>
                  <div className="bg-white rounded p-3 border">
                    {testResults.cleanup}
                  </div>
                </div>
              )}

              {testResults.orphanCheck && (
                <div className="mb-4">
                  <h3 className="font-medium text-gray-700 mb-2">
                    🔍 孤儿记录检查
                  </h3>
                  <div className="bg-white rounded p-3 border">
                    {testResults.orphanCheck}
                    {testResults.orphanDetails && (
                      <details className="mt-2">
                        <summary className="cursor-pointer text-sm text-gray-600">
                          查看详细信息
                        </summary>
                        <pre className="mt-2 text-sm text-gray-600 bg-gray-50 p-2 rounded overflow-auto">
                          {JSON.stringify(testResults.orphanDetails, null, 2)}
                        </pre>
                      </details>
                    )}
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

            <div className="bg-green-50 rounded-lg p-4">
              <h2 className="text-lg font-semibold text-green-800 mb-2">
                ✅ 修复效果
              </h2>
              <ul className="text-green-700 space-y-1">
                <li>• 外键约束错误现在会返回友好的404错误信息</li>
                <li>• 前端会显示"该衣物不存在或已被删除"的提示</li>
                <li>• 添加收藏前会先验证衣物是否存在</li>
                <li>• 避免了数据库级别的外键约束异常</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
