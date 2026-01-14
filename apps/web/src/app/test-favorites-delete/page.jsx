"use client";

import { useState } from "react";

export default function TestFavoritesDelete() {
  const [testResults, setTestResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const addLog = (message, type = "info") => {
    const timestamp = new Date().toLocaleTimeString();
    setTestResults((prev) => [...prev, { message, type, timestamp }]);
  };

  // 测试1：获取现有收藏数据
  const testFetchFavorites = async () => {
    addLog("🔍 开始获取收藏数据...", "info");
    try {
      const response = await fetch("/api/favorites?season=spring_summer");
      const data = await response.json();

      addLog(`✅ 成功获取 ${data.favorites?.length || 0} 条收藏`, "success");

      // 分析数据结构
      const groups = data.favorites?.filter((f) => f.group_id) || [];
      const individuals = data.favorites?.filter((f) => !f.group_id) || [];

      addLog(`📊 组合收藏: ${groups.length} 条`, "info");
      addLog(`📊 单个收藏: ${individuals.length} 条`, "info");

      if (groups.length > 0) {
        const sampleGroup = groups[0];
        addLog(
          `📋 组合样例: ID=${sampleGroup.id}, group_id=${sampleGroup.group_id}, name=${sampleGroup.group_name}`,
          "info",
        );
      }

      if (individuals.length > 0) {
        const sampleIndividual = individuals[0];
        addLog(
          `📋 单个样例: ID=${sampleIndividual.id}, name=${sampleIndividual.name}`,
          "info",
        );
      }

      return data.favorites || [];
    } catch (error) {
      addLog(`❌ 获取失败: ${error.message}`, "error");
      return [];
    }
  };

  // 测试2：模拟删除请求（组合收藏）
  const testDeleteGroup = async () => {
    addLog("🧪 测试删除组合收藏...", "info");

    // 先获取数据
    const favorites = await testFetchFavorites();
    const groups = favorites.filter((f) => f.group_id);

    if (groups.length === 0) {
      addLog("⚠️ 没有组合收藏可以测试", "warning");
      return;
    }

    const testGroup = groups[0];
    const groupId = testGroup.group_id;

    addLog(`📤 发送删除请求: group_id=${groupId}`, "info");

    try {
      const response = await fetch("/api/favorites/batch-delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          group_ids: [groupId],
          individual_item_ids: [],
        }),
      });

      const result = await response.json();

      if (response.ok) {
        addLog(`✅ 删除成功: ${result.message}`, "success");
        addLog(`📊 删除数量: ${result.deleted_count}`, "info");
      } else {
        addLog(`❌ 删除失败: ${result.error}`, "error");
      }
    } catch (error) {
      addLog(`❌ 请求失败: ${error.message}`, "error");
    }
  };

  // 测试3：模拟删除请求（单个收藏）
  const testDeleteIndividual = async () => {
    addLog("🧪 测试删除单个收藏...", "info");

    // 先获取数据
    const favorites = await testFetchFavorites();
    const individuals = favorites.filter((f) => !f.group_id);

    if (individuals.length === 0) {
      addLog("⚠️ 没有单个收藏可以测试", "warning");
      return;
    }

    const testIndividual = individuals[0];
    const favoriteId = testIndividual.id;

    addLog(`📤 发送删除请求: individual_id=${favoriteId}`, "info");

    try {
      const response = await fetch("/api/favorites/batch-delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          group_ids: [],
          individual_item_ids: [favoriteId],
        }),
      });

      const result = await response.json();

      if (response.ok) {
        addLog(`✅ 删除成功: ${result.message}`, "success");
        addLog(`📊 删除数量: ${result.deleted_count}`, "info");
      } else {
        addLog(`❌ 删除失败: ${result.error}`, "error");
      }
    } catch (error) {
      addLog(`❌ 请求失败: ${error.message}`, "error");
    }
  };

  // 测试4：模拟前端选择逻辑
  const testSelectionLogic = async () => {
    addLog("🧪 测试前端选择ID生成逻辑...", "info");

    const favorites = await testFetchFavorites();

    // 模拟前端逻辑
    const selectedFavorites = [];

    favorites.forEach((item, index) => {
      if (index < 2) {
        // 只选择前两个
        const favoriteId = item.group_id
          ? item.group_id
          : `individual_${item.id}`;
        selectedFavorites.push(favoriteId);

        addLog(
          `🔘 选中: ${item.name || item.group_name}, ID=${favoriteId}, 类型=${item.group_id ? "组合" : "单个"}`,
          "info",
        );
      }
    });

    // 分离ID
    const groupIds = [];
    const individualIds = [];

    selectedFavorites.forEach((id) => {
      if (typeof id === "string" && id.startsWith("individual_")) {
        const actualId = id.replace("individual_", "");
        individualIds.push(parseInt(actualId));
        addLog(`🔹 解析为单个收藏ID: ${actualId}`, "info");
      } else {
        groupIds.push(id);
        addLog(`🔸 解析为组合ID: ${id}`, "info");
      }
    });

    addLog(
      `📊 最终结果: 组合${groupIds.length}个, 单个${individualIds.length}个`,
      "success",
    );
  };

  // 运行所有测试
  const runAllTests = async () => {
    setLoading(true);
    setTestResults([]);

    addLog("🚀 开始运行测试套件...", "info");
    addLog("━━━━━━━━━━━━━━━━━━━━━━", "info");

    await testFetchFavorites();
    addLog("━━━━━━━━━━━━━━━━━━━━━━", "info");

    await testSelectionLogic();
    addLog("━━━━━━━━━━━━━━━━━━━━━━", "info");

    addLog("✅ 测试完成", "success");

    setLoading(false);
  };

  const clearLogs = () => {
    setTestResults([]);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#F9FAFB",
        padding: "40px 20px",
      }}
    >
      <div
        style={{
          maxWidth: "900px",
          margin: "0 auto",
          backgroundColor: "#FFFFFF",
          borderRadius: "12px",
          padding: "32px",
          boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
        }}
      >
        <h1
          style={{
            fontSize: "28px",
            fontWeight: "bold",
            color: "#111827",
            marginBottom: "8px",
          }}
        >
          🔧 收藏删除功能测试
        </h1>

        <p
          style={{
            fontSize: "14px",
            color: "#6B7280",
            marginBottom: "32px",
          }}
        >
          测试收藏选择和删除的完整工作流程
        </p>

        {/* 控制按钮 */}
        <div
          style={{
            display: "flex",
            gap: "12px",
            marginBottom: "24px",
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={runAllTests}
            disabled={loading}
            style={{
              padding: "12px 24px",
              backgroundColor: loading ? "#9CA3AF" : "#3B82F6",
              color: "#FFFFFF",
              border: "none",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: loading ? "not-allowed" : "pointer",
              transition: "all 0.2s",
            }}
          >
            {loading ? "测试中..." : "🚀 运行完整测试"}
          </button>

          <button
            onClick={testFetchFavorites}
            disabled={loading}
            style={{
              padding: "12px 24px",
              backgroundColor: "#10B981",
              color: "#FFFFFF",
              border: "none",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            📊 获取收藏数据
          </button>

          <button
            onClick={testSelectionLogic}
            disabled={loading}
            style={{
              padding: "12px 24px",
              backgroundColor: "#8B5CF6",
              color: "#FFFFFF",
              border: "none",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            🔘 测试选择逻辑
          </button>

          <button
            onClick={clearLogs}
            disabled={loading}
            style={{
              padding: "12px 24px",
              backgroundColor: "#EF4444",
              color: "#FFFFFF",
              border: "none",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            🗑️ 清空日志
          </button>
        </div>

        {/* 日志输出 */}
        <div
          style={{
            backgroundColor: "#1F2937",
            borderRadius: "8px",
            padding: "20px",
            minHeight: "400px",
            maxHeight: "600px",
            overflowY: "auto",
            fontFamily: "Monaco, Consolas, monospace",
            fontSize: "13px",
            lineHeight: "1.6",
          }}
        >
          {testResults.length === 0 ? (
            <p
              style={{
                color: "#9CA3AF",
                textAlign: "center",
                padding: "40px 0",
              }}
            >
              点击上方按钮开始测试...
            </p>
          ) : (
            testResults.map((result, index) => (
              <div
                key={index}
                style={{
                  marginBottom: "8px",
                  color:
                    result.type === "error"
                      ? "#EF4444"
                      : result.type === "success"
                        ? "#10B981"
                        : result.type === "warning"
                          ? "#F59E0B"
                          : "#D1D5DB",
                }}
              >
                <span style={{ color: "#6B7280", marginRight: "8px" }}>
                  [{result.timestamp}]
                </span>
                {result.message}
              </div>
            ))
          )}
        </div>

        {/* 说明信息 */}
        <div
          style={{
            marginTop: "24px",
            padding: "16px",
            backgroundColor: "#EEF2FF",
            borderRadius: "8px",
            border: "1px solid #C7D2FE",
          }}
        >
          <h3
            style={{
              fontSize: "14px",
              fontWeight: "600",
              color: "#4338CA",
              marginBottom: "8px",
            }}
          >
            📝 测试说明
          </h3>
          <ul
            style={{
              fontSize: "13px",
              color: "#4338CA",
              lineHeight: "1.6",
              paddingLeft: "20px",
            }}
          >
            <li>此页面用于测试收藏删除功能是否正常工作</li>
            <li>会模拟前端的ID生成和选择逻辑</li>
            <li>验证API是否能正确解析和删除不同类型的收藏</li>
            <li>所有操作都会显示详细的调试日志</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
