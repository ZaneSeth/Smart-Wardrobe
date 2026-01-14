import { useState, useRef } from "react";

export function useTestLogger() {
  const [logs, setLogs] = useState([]);
  const scrollViewRef = useRef(null);

  const addLog = (message, type = "info") => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, { timestamp, message, type }]);
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const clearLogs = () => {
    setLogs([]);
    addLog("🧹 日志已清空", "info");
  };

  return {
    logs,
    scrollViewRef,
    addLog,
    clearLogs,
  };
}
