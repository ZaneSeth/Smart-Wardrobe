"use client";

import { useState } from "react";

export default function TestAIPage() {
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const testAnalysis = async () => {
    if (!imageFile) {
      alert("请先选择图片");
      return;
    }

    setLoading(true);
    try {
      // 转换为base64
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target.result;

        const response = await fetch("/api/clothing/analyze", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            image_url: base64,
          }),
        });

        const data = await response.json();
        setResult(data);
        setLoading(false);
      };
      reader.readAsDataURL(imageFile);
    } catch (error) {
      console.error("测试失败:", error);
      setResult({ error: error.message });
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h1
        style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "20px" }}
      >
        AI 衣物识别测试
      </h1>

      <div style={{ marginBottom: "20px" }}>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          style={{ marginBottom: "10px" }}
        />

        {imagePreview && (
          <div style={{ marginBottom: "20px" }}>
            <img
              src={imagePreview}
              alt="Preview"
              style={{
                maxWidth: "300px",
                maxHeight: "300px",
                objectFit: "contain",
              }}
            />
          </div>
        )}

        <button
          onClick={testAnalysis}
          disabled={loading || !imageFile}
          style={{
            backgroundColor: loading ? "#ccc" : "#3B82F6",
            color: "white",
            padding: "10px 20px",
            border: "none",
            borderRadius: "8px",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "分析中..." : "测试AI识别"}
        </button>
      </div>

      {result && (
        <div style={{ marginTop: "20px" }}>
          <h2
            style={{
              fontSize: "20px",
              fontWeight: "bold",
              marginBottom: "10px",
            }}
          >
            识别结果：
          </h2>

          {result.success && result.analysis ? (
            <div
              style={{
                backgroundColor: "#f0fdf4",
                padding: "15px",
                borderRadius: "8px",
                marginBottom: "20px",
              }}
            >
              <h3 style={{ color: "#15803d", fontWeight: "bold" }}>
                ✅ 识别成功
              </h3>
              <p>
                <strong>名称:</strong> {result.analysis.name}
              </p>
              <p>
                <strong>分类ID:</strong> {result.analysis.category_id}
              </p>
              <p>
                <strong>颜色:</strong> {result.analysis.color}
              </p>
              <p>
                <strong>季节:</strong> {result.analysis.season}
              </p>
              {result.analysis.tags?.length > 0 && (
                <p>
                  <strong>标签:</strong> {result.analysis.tags.join(", ")}
                </p>
              )}
            </div>
          ) : (
            <div
              style={{
                backgroundColor: "#fef2f2",
                padding: "15px",
                borderRadius: "8px",
                marginBottom: "20px",
              }}
            >
              <h3 style={{ color: "#dc2626", fontWeight: "bold" }}>
                ❌ 识别失败
              </h3>
              <p>{result.error || "未知错误"}</p>
            </div>
          )}

          <div
            style={{
              backgroundColor: "#f9fafb",
              padding: "15px",
              borderRadius: "8px",
            }}
          >
            <h3 style={{ fontWeight: "bold", marginBottom: "10px" }}>
              完整响应:
            </h3>
            <pre
              style={{
                fontSize: "12px",
                overflow: "auto",
                maxHeight: "300px",
                backgroundColor: "#fff",
                padding: "10px",
                borderRadius: "4px",
              }}
            >
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        </div>
      )}

      <div
        style={{
          marginTop: "30px",
          padding: "15px",
          backgroundColor: "#eff6ff",
          borderRadius: "8px",
        }}
      >
        <h3
          style={{ color: "#1d4ed8", fontWeight: "bold", marginBottom: "10px" }}
        >
          分类对照表:
        </h3>
        <ul style={{ color: "#1e40af" }}>
          <li>1 = 上装 (T恤、衬衫、毛衣等)</li>
          <li>2 = 下装 (裤子、裙子、短裤等)</li>
          <li>3 = 鞋子 (运动鞋、皮鞋、靴子等)</li>
          <li>4 = 包包 (手提包、背包等)</li>
          <li>5 = 配饰 (帽子、眼镜等)</li>
          <li>6 = 外套 (夹克、大衣等)</li>
          <li>7 = 套装 (西装、连衣裙等)</li>
        </ul>
      </div>
    </div>
  );
}
