export async function testAPIEndpoints(addLog, setTestResults, setLoading) {
  setLoading(true);
  addLog("🔍 开始测试API端点...", "info");

  const endpoints = [
    { name: "上传服务", path: "/api/upload" },
    { name: "AI分析", path: "/api/clothing/analyze" },
    { name: "衣物API", path: "/api/clothing" },
    { name: "分类API", path: "/api/categories" },
  ];

  const results = {};

  for (const endpoint of endpoints) {
    try {
      const startTime = Date.now();
      const response = await fetch(endpoint.path, {
        method: "GET",
      });
      const duration = Date.now() - startTime;

      results[endpoint.name] = {
        status: response.ok ? "✅ 正常" : `❌ ${response.status}`,
        duration: `${duration}ms`,
        ok: response.ok,
      };

      addLog(
        `${endpoint.name}: ${response.ok ? "✅ 正常" : `❌ ${response.status}`} (${duration}ms)`,
        response.ok ? "success" : "error",
      );
    } catch (error) {
      results[endpoint.name] = {
        status: "❌ 错误",
        duration: "-",
        ok: false,
        error: error.message,
      };
      addLog(`${endpoint.name}: ❌ ${error.message}`, "error");
    }
  }

  setTestResults((prev) => ({ ...prev, endpoints: results }));
  setLoading(false);
}
