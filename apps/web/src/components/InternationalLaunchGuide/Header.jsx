import { Globe } from "lucide-react";

export function Header() {
  return (
    <div style={{ textAlign: "center", marginBottom: "50px" }}>
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "80px",
          height: "80px",
          background: "rgba(255, 255, 255, 0.2)",
          borderRadius: "20px",
          marginBottom: "20px",
        }}
      >
        <Globe size={40} color="white" />
      </div>
      <h1
        style={{
          fontSize: "48px",
          fontWeight: "bold",
          color: "white",
          marginBottom: "16px",
          textShadow: "0 2px 4px rgba(0,0,0,0.3)",
        }}
      >
        欧美市场上线指导
      </h1>
      <p
        style={{
          fontSize: "20px",
          color: "rgba(255, 255, 255, 0.9)",
          maxWidth: "600px",
          margin: "0 auto",
          lineHeight: "1.6",
        }}
      >
        完整的智能衣橱应用国际化部署指南
      </p>
    </div>
  );
}
