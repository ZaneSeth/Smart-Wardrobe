"use client";

import { useState } from "react";

export default function WhitespaceCleanupPage() {
  const [status, setStatus] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [cleanupResult, setCleanupResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // 检查状态
  const checkStatus = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        "/api/clothing/clean-whitespace?action=status",
      );
      const data = await response.json();
      setStatus(data);
    } catch (error) {
      console.error("检查状态失败:", error);
      alert("检查状态失败: " + error.message);
    }
    setLoading(false);
  };

  // 预览清理
  const previewCleanup = async () => {
    setLoading(true);
    setPreviewData(null);
    try {
      const response = await fetch("/api/clothing/clean-whitespace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dry_run: true }),
      });
      const data = await response.json();
      setPreviewData(data);
    } catch (error) {
      console.error("预览失败:", error);
      alert("预览失败: " + error.message);
    }
    setLoading(false);
  };

  // 执行清理
  const executeCleanup = async () => {
    if (!confirm("确定要执行清理吗？此操作不可逆！")) {
      return;
    }

    setLoading(true);
    setCleanupResult(null);
    try {
      const response = await fetch("/api/clothing/clean-whitespace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dry_run: false }),
      });
      const data = await response.json();
      setCleanupResult(data);

      // 清理完成后重新检查状态
      await checkStatus();
    } catch (error) {
      console.error("清理失败:", error);
      alert("清理失败: " + error.message);
    }
    setLoading(false);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f5f5f5",
        padding: "40px 20px",
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
        }}
      >
        {/* 标题 */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "30px",
            marginBottom: "20px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          }}
        >
          <h1
            style={{
              fontSize: "28px",
              marginBottom: "10px",
              color: "#333",
            }}
          >
            🧹 数据库空格清理工具
          </h1>
          <p style={{ color: "#666", lineHeight: "1.6" }}>
            清理clothing_items表中所有文本字段（name, brand, color等）的首尾空格
            <br />
            <strong style={{ color: "#e74c3c" }}>注意：</strong>
            执行清理后不可撤销，建议先使用预览功能查看影响范围
          </p>
        </div>

        {/* 操作按钮 */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "30px",
            marginBottom: "20px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          }}
        >
          <h2 style={{ fontSize: "20px", marginBottom: "20px", color: "#333" }}>
            操作面板
          </h2>
          <div style={{ display: "flex", gap: "15px", flexWrap: "wrap" }}>
            <button
              onClick={checkStatus}
              disabled={loading}
              style={{
                padding: "12px 24px",
                backgroundColor: "#3498db",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: loading ? "not-allowed" : "pointer",
                fontSize: "15px",
                fontWeight: "500",
                opacity: loading ? 0.6 : 1,
              }}
            >
              {loading ? "检查中..." : "📊 检查状态"}
            </button>
            <button
              onClick={previewCleanup}
              disabled={loading}
              style={{
                padding: "12px 24px",
                backgroundColor: "#f39c12",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: loading ? "not-allowed" : "pointer",
                fontSize: "15px",
                fontWeight: "500",
                opacity: loading ? 0.6 : 1,
              }}
            >
              {loading ? "预览中..." : "👁️ 预览清理"}
            </button>
            <button
              onClick={executeCleanup}
              disabled={
                loading ||
                (previewData && previewData.summary.items_with_whitespace === 0)
              }
              style={{
                padding: "12px 24px",
                backgroundColor: "#e74c3c",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor:
                  loading ||
                  (previewData &&
                    previewData.summary.items_with_whitespace === 0)
                    ? "not-allowed"
                    : "pointer",
                fontSize: "15px",
                fontWeight: "500",
                opacity:
                  loading ||
                  (previewData &&
                    previewData.summary.items_with_whitespace === 0)
                    ? 0.6
                    : 1,
              }}
            >
              {loading ? "清理中..." : "🚀 执行清理"}
            </button>
          </div>
        </div>

        {/* 状态显示 */}
        {status && (
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "12px",
              padding: "30px",
              marginBottom: "20px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            }}
          >
            <h2
              style={{ fontSize: "20px", marginBottom: "20px", color: "#333" }}
            >
              📊 当前状态
            </h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "15px",
              }}
            >
              <div
                style={{
                  padding: "15px",
                  backgroundColor: "#f8f9fa",
                  borderRadius: "8px",
                }}
              >
                <div
                  style={{
                    fontSize: "24px",
                    fontWeight: "bold",
                    color: "#333",
                  }}
                >
                  {status.total_items}
                </div>
                <div
                  style={{ fontSize: "14px", color: "#666", marginTop: "5px" }}
                >
                  总衣物数量
                </div>
              </div>
              <div
                style={{
                  padding: "15px",
                  backgroundColor:
                    status.items_with_whitespace > 0 ? "#fff3cd" : "#d4edda",
                  borderRadius: "8px",
                }}
              >
                <div
                  style={{
                    fontSize: "24px",
                    fontWeight: "bold",
                    color:
                      status.items_with_whitespace > 0 ? "#856404" : "#155724",
                  }}
                >
                  {status.items_with_whitespace}
                </div>
                <div
                  style={{ fontSize: "14px", color: "#666", marginTop: "5px" }}
                >
                  含空格的衣物
                </div>
              </div>
              <div
                style={{
                  padding: "15px",
                  backgroundColor: "#e7f3ff",
                  borderRadius: "8px",
                }}
              >
                <div
                  style={{
                    fontSize: "16px",
                    fontWeight: "bold",
                    color: "#0066cc",
                  }}
                >
                  {status.needs_cleaning ? "❗需要清理" : "✅ 数据干净"}
                </div>
                <div
                  style={{ fontSize: "14px", color: "#666", marginTop: "5px" }}
                >
                  {status.recommendation}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 预览结果 */}
        {previewData && (
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "12px",
              padding: "30px",
              marginBottom: "20px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            }}
          >
            <h2
              style={{ fontSize: "20px", marginBottom: "20px", color: "#333" }}
            >
              👁️ 预览结果
            </h2>

            {/* 摘要 */}
            <div
              style={{
                padding: "20px",
                backgroundColor: "#f8f9fa",
                borderRadius: "8px",
                marginBottom: "20px",
              }}
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                  gap: "15px",
                }}
              >
                <div>
                  <div style={{ fontSize: "12px", color: "#666" }}>
                    扫描数量
                  </div>
                  <div
                    style={{
                      fontSize: "20px",
                      fontWeight: "bold",
                      color: "#333",
                    }}
                  >
                    {previewData.summary.total_scanned}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: "12px", color: "#666" }}>
                    需要清理
                  </div>
                  <div
                    style={{
                      fontSize: "20px",
                      fontWeight: "bold",
                      color: "#e74c3c",
                    }}
                  >
                    {previewData.summary.items_with_whitespace}
                  </div>
                </div>
              </div>
            </div>

            {/* 详细列表 */}
            {previewData.report.cleaning_details.length > 0 ? (
              <div>
                <h3
                  style={{
                    fontSize: "16px",
                    marginBottom: "15px",
                    color: "#333",
                  }}
                >
                  受影响的衣物列表：
                </h3>
                <div style={{ maxHeight: "400px", overflowY: "auto" }}>
                  {previewData.report.cleaning_details.map((item, index) => (
                    <div
                      key={item.id}
                      style={{
                        padding: "15px",
                        backgroundColor: index % 2 === 0 ? "#f8f9fa" : "white",
                        borderRadius: "8px",
                        marginBottom: "10px",
                      }}
                    >
                      <div
                        style={{
                          fontWeight: "bold",
                          marginBottom: "8px",
                          color: "#333",
                        }}
                      >
                        {item.name} (ID: {item.id})
                      </div>
                      <div style={{ fontSize: "14px" }}>
                        <span style={{ color: "#666" }}>受影响字段: </span>
                        <span style={{ color: "#e74c3c", fontWeight: "500" }}>
                          {item.fields_affected.join(", ")}
                        </span>
                      </div>
                      {Object.entries(item.changes).map(([field, change]) => (
                        <div
                          key={field}
                          style={{
                            fontSize: "13px",
                            marginTop: "5px",
                            paddingLeft: "15px",
                          }}
                        >
                          <span style={{ color: "#666" }}>{field}: </span>
                          <span style={{ color: "#e74c3c" }}>
                            "{change.before}"
                          </span>
                          <span style={{ color: "#666" }}> → </span>
                          <span style={{ color: "#27ae60" }}>
                            "{change.after}"
                          </span>
                          <span style={{ color: "#999", fontSize: "12px" }}>
                            {" "}
                            (移除{change.removed_chars}个空格)
                          </span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div
                style={{
                  padding: "30px",
                  textAlign: "center",
                  color: "#27ae60",
                  backgroundColor: "#d4edda",
                  borderRadius: "8px",
                }}
              >
                ✅ 没有发现需要清理的数据！数据库很干净。
              </div>
            )}
          </div>
        )}

        {/* 清理结果 */}
        {cleanupResult && (
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "12px",
              padding: "30px",
              marginBottom: "20px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            }}
          >
            <h2
              style={{ fontSize: "20px", marginBottom: "20px", color: "#333" }}
            >
              {cleanupResult.success ? "✅ 清理完成" : "❌ 清理失败"}
            </h2>

            {cleanupResult.success && (
              <div>
                {/* 摘要 */}
                <div
                  style={{
                    padding: "20px",
                    backgroundColor: "#d4edda",
                    borderRadius: "8px",
                    marginBottom: "20px",
                  }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(150px, 1fr))",
                      gap: "15px",
                    }}
                  >
                    <div>
                      <div style={{ fontSize: "12px", color: "#155724" }}>
                        成功更新
                      </div>
                      <div
                        style={{
                          fontSize: "20px",
                          fontWeight: "bold",
                          color: "#155724",
                        }}
                      >
                        {cleanupResult.summary.items_updated}
                      </div>
                    </div>
                    {cleanupResult.summary.items_failed > 0 && (
                      <div>
                        <div style={{ fontSize: "12px", color: "#721c24" }}>
                          更新失败
                        </div>
                        <div
                          style={{
                            fontSize: "20px",
                            fontWeight: "bold",
                            color: "#721c24",
                          }}
                        >
                          {cleanupResult.summary.items_failed}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 错误列表 */}
                {cleanupResult.report.execution?.errors?.length > 0 && (
                  <div>
                    <h3
                      style={{
                        fontSize: "16px",
                        marginBottom: "15px",
                        color: "#721c24",
                      }}
                    >
                      失败的项目：
                    </h3>
                    {cleanupResult.report.execution.errors.map(
                      (error, index) => (
                        <div
                          key={index}
                          style={{
                            padding: "15px",
                            backgroundColor: "#f8d7da",
                            borderRadius: "8px",
                            marginBottom: "10px",
                          }}
                        >
                          <div style={{ fontWeight: "bold", color: "#721c24" }}>
                            {error.name} (ID: {error.id})
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              color: "#721c24",
                              marginTop: "5px",
                            }}
                          >
                            错误: {error.error}
                          </div>
                        </div>
                      ),
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 使用说明 */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "30px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          }}
        >
          <h2 style={{ fontSize: "20px", marginBottom: "15px", color: "#333" }}>
            📖 使用说明
          </h2>
          <ol style={{ paddingLeft: "20px", lineHeight: "1.8", color: "#666" }}>
            <li>先点击"检查状态"了解当前数据库情况</li>
            <li>点击"预览清理"查看具体哪些数据会被修改</li>
            <li>确认无误后，点击"执行清理"进行实际清理</li>
            <li>清理完成后，再次"检查状态"确认结果</li>
          </ol>

          <div
            style={{
              marginTop: "20px",
              padding: "15px",
              backgroundColor: "#fff3cd",
              borderRadius: "8px",
              borderLeft: "4px solid #f39c12",
            }}
          >
            <strong style={{ color: "#856404" }}>⚠️ 重要提示：</strong>
            <ul
              style={{
                marginTop: "10px",
                paddingLeft: "20px",
                color: "#856404",
              }}
            >
              <li>清理操作不可撤销</li>
              <li>只清理首尾空格，不影响文本中间的空格</li>
              <li>建议在数据库有备份的情况下操作</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
