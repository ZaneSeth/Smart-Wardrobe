import { FileText, CheckCircle2, Globe } from "lucide-react";

export function OverviewStats() {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "20px",
        marginBottom: "40px",
      }}
    >
      <div
        style={{
          background: "linear-gradient(135deg, #667eea, #764ba2)",
          color: "white",
          padding: "20px",
          borderRadius: "12px",
          textAlign: "center",
        }}
      >
        <FileText size={32} style={{ marginBottom: "10px", opacity: 0.9 }} />
        <div style={{ fontSize: "24px", fontWeight: "bold" }}>10+</div>
        <div style={{ fontSize: "14px", opacity: 0.9 }}>主要章节</div>
      </div>

      <div
        style={{
          background: "linear-gradient(135deg, #f093fb, #f5576c)",
          color: "white",
          padding: "20px",
          borderRadius: "12px",
          textAlign: "center",
        }}
      >
        <CheckCircle2
          size={32}
          style={{ marginBottom: "10px", opacity: 0.9 }}
        />
        <div style={{ fontSize: "24px", fontWeight: "bold" }}>100+</div>
        <div style={{ fontSize: "14px", opacity: 0.9 }}>检查项目</div>
      </div>

      <div
        style={{
          background: "linear-gradient(135deg, #4facfe, #00f2fe)",
          color: "white",
          padding: "20px",
          borderRadius: "12px",
          textAlign: "center",
        }}
      >
        <Globe size={32} style={{ marginBottom: "10px", opacity: 0.9 }} />
        <div style={{ fontSize: "24px", fontWeight: "bold" }}>5+</div>
        <div style={{ fontSize: "14px", opacity: 0.9 }}>目标市场</div>
      </div>
    </div>
  );
}
