import { Download, FileText, Globe, File } from "lucide-react";
import { useState } from "react";

export function DownloadSection({
  isGenerating,
  onDownload,
  onDownloadHTML,
  onDownloadText,
}) {
  const [selectedFormat, setSelectedFormat] = useState("html");

  const formats = [
    {
      id: "html",
      name: "HTML网页",
      icon: Globe,
      description: "可在浏览器中直接查看，支持打印",
      action: onDownloadHTML,
      extension: ".html",
    },
    {
      id: "text",
      name: "纯文本",
      icon: FileText,
      description: "兼容性最好，方便复制粘贴",
      action: onDownloadText,
      extension: ".txt",
    },
    {
      id: "pdf",
      name: "PDF文档",
      icon: File,
      description: "专业格式，适合存档和打印",
      action: onDownload,
      extension: ".pdf",
    },
  ];

  const selectedFormatData = formats.find((f) => f.id === selectedFormat);

  return (
    <>
      <div style={{ textAlign: "center", marginBottom: "30px" }}>
        <h3
          style={{ color: "#059669", marginBottom: "20px", fontSize: "1.5em" }}
        >
          📥 选择下载格式
        </h3>

        {/* 格式选择器 */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "15px",
            marginBottom: "25px",
            flexWrap: "wrap",
          }}
        >
          {formats.map((format) => {
            const Icon = format.icon;
            const isSelected = selectedFormat === format.id;

            return (
              <button
                key={format.id}
                onClick={() => setSelectedFormat(format.id)}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  padding: "15px 20px",
                  borderRadius: "12px",
                  border: isSelected
                    ? "3px solid #10b981"
                    : "2px solid #e5e7eb",
                  backgroundColor: isSelected ? "#f0fdf4" : "white",
                  color: isSelected ? "#059669" : "#6b7280",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  minWidth: "120px",
                  fontSize: "14px",
                  fontWeight: isSelected ? "600" : "500",
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.target.style.borderColor = "#d1d5db";
                    e.target.style.backgroundColor = "#f9fafb";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.target.style.borderColor = "#e5e7eb";
                    e.target.style.backgroundColor = "white";
                  }
                }}
              >
                <Icon size={24} style={{ marginBottom: "8px" }} />
                <span style={{ fontWeight: "600" }}>{format.name}</span>
                <span
                  style={{
                    fontSize: "11px",
                    color: isSelected ? "#16a34a" : "#9ca3af",
                    marginTop: "4px",
                    textAlign: "center",
                    lineHeight: "1.3",
                  }}
                >
                  {format.description}
                </span>
              </button>
            );
          })}
        </div>

        {/* 下载按钮 */}
        <button
          onClick={selectedFormatData.action}
          disabled={isGenerating}
          style={{
            background: isGenerating
              ? "linear-gradient(135deg, #9ca3af, #6b7280)"
              : "linear-gradient(135deg, #10b981, #059669)",
            color: "white",
            border: "none",
            borderRadius: "50px",
            padding: "16px 40px",
            fontSize: "18px",
            fontWeight: "600",
            cursor: isGenerating ? "not-allowed" : "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: "12px",
            transition: "all 0.2s",
            boxShadow: "0 4px 15px rgba(16, 185, 129, 0.3)",
            transform: isGenerating ? "scale(0.98)" : "scale(1)",
          }}
        >
          <Download size={20} />
          {isGenerating ? "正在生成..." : `下载${selectedFormatData.name}格式`}
        </button>

        <div
          style={{
            marginTop: "15px",
            padding: "12px",
            backgroundColor: "#f0f9ff",
            borderRadius: "8px",
            border: "1px solid #bae6fd",
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: "14px",
              color: "#0369a1",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
            }}
          >
            <selectedFormatData.icon size={16} />
            <strong>{selectedFormatData.name}</strong>:{" "}
            {selectedFormatData.description}
          </p>
        </div>
      </div>

      <div
        style={{
          textAlign: "center",
          padding: "20px",
          backgroundColor: "#fefce8",
          borderRadius: "8px",
          border: "1px solid #fde047",
        }}
      >
        <h4 style={{ color: "#ca8a04", margin: "0 0 10px 0" }}>
          💡 格式选择建议
        </h4>
        <div style={{ fontSize: "14px", color: "#713f12", lineHeight: "1.5" }}>
          <p style={{ margin: "5px 0" }}>
            <strong>推荐HTML格式</strong>：可直接在浏览器查看，支持搜索和打印
          </p>
          <p style={{ margin: "5px 0" }}>
            <strong>纯文本格式</strong>：兼容性最佳，可在任何设备上查看
          </p>
          <p style={{ margin: "5px 0" }}>
            <strong>PDF格式</strong>：专业排版，适合正式存档
          </p>
        </div>
      </div>
    </>
  );
}
