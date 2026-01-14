/**
 * 🧪 分行模式数据一致性修复验证页面
 * 测试分行模式下分类数量与横向图片数量的一致性
 */
"use client";

import { useState, useEffect } from "react";

export default function RowModeFixVerificationPage() {
  const [testResult, setTestResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const runVerification = async () => {
    setLoading(true);
    setTestResult(null);

    try {
      // 1. 获取统计数据
      console.log("🔍 Step 1: 获取全局统计数据...");
      const statsResponse = await fetch("/api/stats?include=categories");
      const statsData = await statsResponse.json();

      // 2. 获取分页数据（模拟网格模式）
      console.log("🔍 Step 2: 获取分页数据（网格模式限制）...");
      const gridResponse = await fetch(
        "/api/clothing?page=1&limit=10&lightweight=true",
      );
      const gridData = await gridResponse.json();

      // 3. 获取更多数据（模拟分行模式）
      console.log("🔍 Step 3: 获取更多数据（分行模式）...");
      const rowResponse = await fetch(
        "/api/clothing?page=1&limit=50&lightweight=true",
      );
      const rowData = await rowResponse.json();

      // 4. 获取分类信息
      console.log("🔍 Step 4: 获取分类信息...");
      const categoriesResponse = await fetch("/api/categories");
      const categoriesData = await categoriesResponse.json();

      // 5. 数据分析
      const categories = categoriesData.categories || [];
      const categoryBreakdown = statsData.category_breakdown || [];

      // 分析网格模式数据分布
      const gridGrouped = categories.reduce((acc, category) => {
        acc[category.id] =
          gridData.items?.filter((item) => item.category_id === category.id) ||
          [];
        return acc;
      }, {});

      // 分析分行模式数据分布
      const rowGrouped = categories.reduce((acc, category) => {
        acc[category.id] =
          rowData.items?.filter((item) => item.category_id === category.id) ||
          [];
        return acc;
      }, {});

      // 生成对比结果
      const comparison = categories.map((category) => {
        const statsCount =
          categoryBreakdown.find((cat) => cat.category_id === category.id)
            ?.item_count || 0;
        const gridCount = gridGrouped[category.id].length;
        const rowCount = rowGrouped[category.id].length;

        return {
          categoryId: category.id,
          categoryName: category.name,
          statsCount: statsCount,
          gridModeCount: gridCount,
          rowModeCount: rowCount,
          gridImprovement: rowCount - gridCount,
          gridSufficient: gridCount >= Math.min(statsCount, 5), // 至少5件或全部（如果少于5件）
          rowSufficient: rowCount >= Math.min(statsCount, 10), // 至少10件或全部（如果少于10件）
          fullyLoaded: rowCount === statsCount,
        };
      });

      // 计算整体评分
      const totalCategories = categories.length;
      const gridSufficientCount = comparison.filter(
        (c) => c.gridSufficient,
      ).length;
      const rowSufficientCount = comparison.filter(
        (c) => c.rowSufficient,
      ).length;
      const fullyLoadedCount = comparison.filter((c) => c.fullyLoaded).length;

      const gridSufficiencyRate = (gridSufficientCount / totalCategories) * 100;
      const rowSufficiencyRate = (rowSufficientCount / totalCategories) * 100;
      const fullLoadRate = (fullyLoadedCount / totalCategories) * 100;

      const result = {
        success: true,
        timestamp: new Date().toISOString(),
        summary: {
          totalCategories,
          totalStatsItems: statsData.base_stats?.total_items || 0,
          gridLoadedItems: gridData.items?.length || 0,
          rowLoadedItems: rowData.items?.length || 0,
          improvement:
            (rowData.items?.length || 0) - (gridData.items?.length || 0),
          gridSufficiencyRate: Math.round(gridSufficiencyRate),
          rowSufficiencyRate: Math.round(rowSufficiencyRate),
          fullLoadRate: Math.round(fullLoadRate),
        },
        comparison,
        recommendations: generateRecommendations(
          comparison,
          rowSufficiencyRate,
        ),
        testPassed: rowSufficiencyRate >= 80, // 80%的分类数据充足算通过
      };

      setTestResult(result);

      console.log("✅ 验证完成:", result);
    } catch (error) {
      console.error("❌ 验证失败:", error);
      setTestResult({
        success: false,
        error: error.message,
        timestamp: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
  };

  const generateRecommendations = (comparison, sufficiencyRate) => {
    const recommendations = [];

    if (sufficiencyRate < 60) {
      recommendations.push("🚨 需要增加 limit 到 80+ 以改善数据覆盖");
    } else if (sufficiencyRate < 80) {
      recommendations.push("⚠️ 建议增加 limit 到 60+ 以获得更好效果");
    } else if (sufficiencyRate >= 90) {
      recommendations.push("✅ 当前配置效果很好，数据覆盖充分");
    } else {
      recommendations.push("✅ 当前配置基本满足需求");
    }

    const insufficientCategories = comparison.filter((c) => !c.rowSufficient);
    if (insufficientCategories.length > 0) {
      recommendations.push(
        `📝 以下分类数据不足: ${insufficientCategories.map((c) => c.categoryName).join(", ")}`,
      );
    }

    return recommendations;
  };

  useEffect(() => {
    runVerification();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                🧪 分行模式数据一致性验证
              </h1>
              <p className="text-gray-600 mt-1">
                测试分行模式下分类显示数量与横向图片数量的一致性
              </p>
            </div>
            <button
              onClick={runVerification}
              disabled={loading}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
            >
              {loading ? "测试中..." : "重新测试"}
            </button>
          </div>

          {loading && (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-4"></div>
              <p className="text-gray-600">正在验证修复效果...</p>
            </div>
          )}

          {testResult && (
            <>
              {/* 整体结果 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-blue-900 mb-2">测试结果</h3>
                  <div className="text-2xl font-bold text-blue-600">
                    {testResult.success && testResult.testPassed
                      ? "✅ 通过"
                      : "❌ 未通过"}
                  </div>
                  {testResult.summary && (
                    <p className="text-sm text-blue-700 mt-1">
                      分行模式充足率: {testResult.summary.rowSufficiencyRate}%
                    </p>
                  )}
                </div>

                <div className="bg-green-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-green-900 mb-2">
                    数据改善
                  </h3>
                  <div className="text-2xl font-bold text-green-600">
                    +{testResult.summary?.improvement || 0}
                  </div>
                  <p className="text-sm text-green-700 mt-1">
                    从 {testResult.summary?.gridLoadedItems} 增加到{" "}
                    {testResult.summary?.rowLoadedItems} 件
                  </p>
                </div>

                <div className="bg-purple-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-purple-900 mb-2">覆盖率</h3>
                  <div className="text-2xl font-bold text-purple-600">
                    {testResult.summary?.fullLoadRate || 0}%
                  </div>
                  <p className="text-sm text-purple-700 mt-1">
                    完全加载的分类比例
                  </p>
                </div>
              </div>

              {/* 推荐建议 */}
              {testResult.recommendations && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                  <h3 className="font-semibold text-yellow-900 mb-2">
                    💡 建议
                  </h3>
                  <ul className="space-y-1">
                    {testResult.recommendations.map((rec, index) => (
                      <li key={index} className="text-sm text-yellow-800">
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 详细对比 */}
              {testResult.comparison && (
                <div className="bg-white border rounded-lg overflow-hidden">
                  <div className="px-4 py-3 bg-gray-50 border-b">
                    <h3 className="font-semibold text-gray-900">
                      分类数据详细对比
                    </h3>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="min-w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            分类
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            统计总数
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            网格模式
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            分行模式
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            改善情况
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            状态
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {testResult.comparison.map((item) => (
                          <tr key={item.categoryId}>
                            <td className="px-4 py-3 text-sm font-medium text-gray-900">
                              {item.categoryName}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600">
                              {item.statsCount}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600">
                              {item.gridModeCount}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600">
                              {item.rowModeCount}
                            </td>
                            <td className="px-4 py-3 text-sm">
                              <span
                                className={`font-medium ${item.gridImprovement > 0 ? "text-green-600" : "text-gray-500"}`}
                              >
                                +{item.gridImprovement}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm">
                              {item.fullyLoaded ? (
                                <span className="text-green-600 font-medium">
                                  ✅ 完整
                                </span>
                              ) : item.rowSufficient ? (
                                <span className="text-blue-600 font-medium">
                                  ✅ 充足
                                </span>
                              ) : (
                                <span className="text-red-600 font-medium">
                                  ❌ 不足
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {testResult.error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h3 className="font-semibold text-red-900 mb-2">❌ 错误</h3>
                  <p className="text-sm text-red-800">{testResult.error}</p>
                </div>
              )}
            </>
          )}
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">📋 修复说明</h3>
          <div className="text-sm text-blue-800 space-y-2">
            <p>
              <strong>问题:</strong> 分行模式下分类标题显示的数量（如"上装
              15件"）与实际横向滑动显示的图片数量不符
            </p>
            <p>
              <strong>原因:</strong>{" "}
              标题使用统计API数据（准确），横向图片使用分页数据（不完整）
            </p>
            <p>
              <strong>解决:</strong>{" "}
              切换到分行模式时自动增加limit参数，加载更多数据以匹配显示数量
            </p>
            <p>
              <strong>效果:</strong>{" "}
              分行模式下各分类的横向图片数量更接近真实总数
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
