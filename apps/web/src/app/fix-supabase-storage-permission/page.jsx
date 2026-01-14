"use client";

import { useState } from "react";

export default function FixSupabaseStoragePermission() {
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [autoFixing, setAutoFixing] = useState(false); // 新增自动修复状态

  const testUpload = async () => {
    setTesting(true);
    setError(null);
    setResult(null);

    try {
      // 测试上传一个小的 base64 图片
      const testBase64 =
        "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwA/wAA";

      const response = await fetch("/api/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          base64: testBase64,
          type: "image/jpeg",
          name: "test_permission_fix.jpg",
          metadata: {
            folder: "test",
            bucket: "clothing-images",
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.details || "Upload test failed");
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error("Test failed:", err);
      setError(err.message);
    } finally {
      setTesting(false);
    }
  };

  // 新增自动修复函数
  const autoFixPermissions = async () => {
    setAutoFixing(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/fix-storage-policy", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.details || "Auto-fix failed");
      }

      const data = await response.json();
      setResult({ autoFix: data });

      // 如果自动修复成功，自动运行测试
      if (data.success && data.results.upload_test.success) {
        setTimeout(() => testUpload(), 1000);
      }
    } catch (err) {
      console.error("Auto-fix failed:", err);
      setError("自动修复失败: " + err.message);
    } finally {
      setAutoFixing(false);
    }
  };

  const checkStorageBucket = async () => {
    try {
      const response = await fetch("/api/upload", { method: "GET" });
      const data = await response.json();
      console.log("Storage configuration:", data);
      setResult({ config: data });
    } catch (err) {
      setError("Failed to check configuration: " + err.message);
    }
  };

  return (
    <div
      style={{
        fontFamily: "system-ui, -apple-system, sans-serif",
        maxWidth: "900px",
        margin: "0 auto",
        padding: "20px",
        lineHeight: "1.6",
      }}
    >
      <h1 style={{ color: "#dc2626", marginBottom: "20px" }}>
        🚨 Supabase Storage 权限修复
      </h1>

      {/* 问题说明 */}
      <div
        style={{
          backgroundColor: "#fee2e2",
          border: "1px solid #dc2626",
          borderRadius: "8px",
          padding: "16px",
          marginBottom: "20px",
        }}
      >
        <h3 style={{ color: "#7f1d1d", margin: "0 0 8px 0" }}>
          ❌ 检测到的问题
        </h3>
        <p style={{ margin: "0 0 8px 0" }}>
          <strong>403 Unauthorized - RLS Policy 错误</strong>
        </p>
        <p style={{ margin: "0", fontSize: "14px", color: "#7f1d1d" }}>
          Supabase Storage 的行级安全策略 (Row Level Security) 阻止了文件上传。
          <br />
          这通常发生在存储桶的权限策略没有正确配置时。
        </p>
      </div>

      {/* 解决方案步骤 */}
      <div
        style={{
          backgroundColor: "#dbeafe",
          border: "1px solid #3b82f6",
          borderRadius: "8px",
          padding: "16px",
          marginBottom: "20px",
        }}
      >
        <h3 style={{ color: "#1e40af", margin: "0 0 12px 0" }}>🔧 修复步骤</h3>

        <div style={{ fontSize: "14px", color: "#1e40af" }}>
          <p style={{ fontWeight: "600", margin: "0 0 8px 0" }}>
            请按以下步骤操作：
          </p>

          <ol style={{ margin: "0 0 16px 0", paddingLeft: "20px" }}>
            <li style={{ marginBottom: "8px" }}>
              <strong>打开 Supabase Dashboard</strong>
              <br />
              访问{" "}
              <a
                href="https://app.supabase.com"
                target="_blank"
                style={{ color: "#2563eb" }}
              >
                https://app.supabase.com
              </a>
            </li>

            <li style={{ marginBottom: "8px" }}>
              <strong>进入 Storage 设置</strong>
              <br />
              项目首页 → 左侧菜单 → Storage → Configuration
            </li>

            <li style={{ marginBottom: "8px" }}>
              <strong>检查 clothing-images 存储桶</strong>
              <br />
              确认存储桶已创建且为 Public（公开访问）
            </li>

            <li style={{ marginBottom: "8px" }}>
              <strong>设置存储桶策略</strong>
              <br />
              点击 "Policies" → "New Policy" → 选择 "Full customization"
            </li>

            <li>
              <strong>添加上传策略</strong>
              <br />
              策略名称：<code>Allow public uploads</code>
              <br />
              操作：<code>INSERT</code>
              <br />
              策略定义：<code>true</code>
            </li>
          </ol>
        </div>
      </div>

      {/* SQL 策略代码 */}
      <div
        style={{
          backgroundColor: "#f8fafc",
          border: "1px solid #e2e8f0",
          borderRadius: "8px",
          padding: "16px",
          marginBottom: "20px",
        }}
      >
        <h3 style={{ color: "#334155", margin: "0 0 12px 0" }}>
          📝 Supabase Storage 策略 SQL
        </h3>
        <p style={{ fontSize: "14px", color: "#64748b", margin: "0 0 8px 0" }}>
          如果上述步骤不起作用，可以直接在 SQL Editor 中执行：
        </p>

        <pre
          style={{
            backgroundColor: "#1e293b",
            color: "#f1f5f9",
            padding: "12px",
            borderRadius: "6px",
            fontSize: "12px",
            overflow: "auto",
            margin: "0",
          }}
        >
          {`-- 创建存储桶（如果不存在）
INSERT INTO storage.buckets (id, name, public)
VALUES ('clothing-images', 'clothing-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 允许公开上传策略
CREATE POLICY "Allow public uploads"
ON storage.objects FOR INSERT
TO public
WITH CHECK (bucket_id = 'clothing-images');

-- 允许公开读取策略
CREATE POLICY "Allow public reads"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'clothing-images');

-- 允许删除策略（可选）
CREATE POLICY "Allow public deletes"
ON storage.objects FOR DELETE
TO public
USING (bucket_id = 'clothing-images');`}
        </pre>
      </div>

      {/* 测试按钮 */}
      <div
        style={{
          display: "flex",
          gap: "12px",
          marginBottom: "20px",
          justifyContent: "center",
        }}
      >
        <button
          onClick={testUpload}
          disabled={testing}
          style={{
            backgroundColor: testing ? "#9ca3af" : "#2563eb",
            color: "white",
            border: "none",
            padding: "12px 24px",
            borderRadius: "8px",
            fontSize: "16px",
            fontWeight: "600",
            cursor: testing ? "not-allowed" : "pointer",
            transition: "background-color 0.2s",
          }}
        >
          {testing ? "测试中..." : "🧪 测试上传权限"}
        </button>

        <button
          onClick={autoFixPermissions}
          disabled={autoFixing}
          style={{
            backgroundColor: autoFixing ? "#9ca3af" : "#3b82f6",
            color: "white",
            border: "none",
            padding: "12px 24px",
            borderRadius: "8px",
            fontSize: "16px",
            fontWeight: "600",
            cursor: autoFixing ? "not-allowed" : "pointer",
            transition: "background-color 0.2s",
          }}
        >
          {autoFixing ? "修复中..." : "🔧 自动修复权限"}
        </button>

        <button
          onClick={checkStorageBucket}
          style={{
            backgroundColor: "#6b7280",
            color: "white",
            border: "none",
            padding: "12px 24px",
            borderRadius: "8px",
            fontSize: "16px",
            fontWeight: "600",
            cursor: "pointer",
            transition: "background-color 0.2s",
          }}
        >
          📋 检查配置
        </button>
      </div>

      {/* 结果显示 */}
      {result && (
        <div
          style={{
            backgroundColor: "#d1fae5",
            border: "1px solid #10b981",
            borderRadius: "8px",
            padding: "16px",
            marginBottom: "20px",
          }}
        >
          <h3 style={{ color: "#065f46", margin: "0 0 8px 0" }}>✅ 成功！</h3>
          <div style={{ fontSize: "14px", color: "#065f46" }}>
            {result.url && (
              <>
                <p>
                  <strong>上传测试成功！</strong>
                </p>
                <p>URL: {result.url}</p>
                <p>存储桶: {result.bucket}</p>
                <p>文件路径: {result.path}</p>
              </>
            )}

            {result.autoFix && (
              <>
                <p>
                  <strong>自动修复完成！</strong>
                </p>
                <div style={{ marginLeft: "8px" }}>
                  <p>
                    • 存储桶状态:{" "}
                    {result.autoFix.results.bucket_created
                      ? "✅ 创建成功"
                      : "ℹ️ 已存在"}
                  </p>
                  <p>• 权限策略:</p>
                  <ul style={{ marginLeft: "16px" }}>
                    {result.autoFix.results.policies.map((policy, index) => (
                      <li key={index}>
                        {policy.name}:{" "}
                        {policy.status === "created"
                          ? "✅ 创建成功"
                          : policy.status === "exists"
                            ? "ℹ️ 已存在"
                            : "❌ 失败"}
                      </li>
                    ))}
                  </ul>
                  <p>
                    • 上传测试:{" "}
                    {result.autoFix.results.upload_test.success
                      ? "✅ 成功"
                      : `❌ 失败: ${result.autoFix.results.upload_test.error}`}
                  </p>
                </div>

                {result.autoFix.results.upload_test.success && (
                  <div
                    style={{
                      backgroundColor: "#ecfdf5",
                      padding: "8px",
                      borderRadius: "4px",
                      marginTop: "8px",
                      border: "1px solid #bbf7d0",
                    }}
                  >
                    🎉 权限修复成功！现在可以正常上传文件了。
                  </div>
                )}
              </>
            )}

            {result.config && (
              <>
                <p>
                  <strong>配置检查：</strong>
                </p>
                <pre
                  style={{
                    backgroundColor: "#f0fdf4",
                    padding: "8px",
                    borderRadius: "4px",
                    fontSize: "12px",
                    overflow: "auto",
                  }}
                >
                  {JSON.stringify(result.config, null, 2)}
                </pre>
              </>
            )}
          </div>
        </div>
      )}

      {error && (
        <div
          style={{
            backgroundColor: "#fee2e2",
            border: "1px solid #ef4444",
            borderRadius: "8px",
            padding: "16px",
            marginBottom: "20px",
          }}
        >
          <h3 style={{ color: "#dc2626", margin: "0 0 8px 0" }}>
            ❌ 仍然有问题
          </h3>
          <div style={{ fontSize: "14px", color: "#dc2626" }}>
            <p style={{ margin: "0 0 8px 0" }}>
              <strong>错误详情：</strong>
            </p>
            <code
              style={{
                backgroundColor: "#fef2f2",
                padding: "8px",
                borderRadius: "4px",
                display: "block",
                wordBreak: "break-all",
              }}
            >
              {error}
            </code>

            <div style={{ marginTop: "12px" }}>
              <p style={{ margin: "0 0 8px 0", fontWeight: "600" }}>
                如果错误仍然存在，请：
              </p>
              <ol style={{ margin: "0", paddingLeft: "16px" }}>
                <li>确认在 Supabase Dashboard 中正确设置了策略</li>
                <li>检查 SUPABASE_SERVICE_ROLE_KEY 是否正确</li>
                <li>确认存储桶名称为 "clothing-images"</li>
                <li>重新启动开发服务器</li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* 环境变量提示 */}
      <div
        style={{
          backgroundColor: "#fffbeb",
          border: "1px solid #f59e0b",
          borderRadius: "8px",
          padding: "16px",
          fontSize: "14px",
          color: "#92400e",
        }}
      >
        <h4 style={{ margin: "0 0 8px 0" }}>⚠️ 环境变量检查</h4>
        <p style={{ margin: "0 0 8px 0" }}>请确认以下环境变量已正确设置：</p>
        <ul style={{ margin: "0", paddingLeft: "16px" }}>
          <li>
            <code>SUPABASE_URL</code> 或 <code>EXPO_PUBLIC_SUPABASE_URL</code>
          </li>
          <li>
            <code>SUPABASE_SERVICE_ROLE_KEY</code> (必须是 service_role
            密钥，不是 anon 密钥)
          </li>
        </ul>
        <p style={{ margin: "8px 0 0 0", fontSize: "12px" }}>
          💡 密钥可以在 Supabase Dashboard → Settings → API 中找到
        </p>
      </div>
    </div>
  );
}
