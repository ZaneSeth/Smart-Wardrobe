import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react-native";

/**
 * 服务状态检查器
 * 检查后端服务和上传功能是否正常
 */
export default function ServiceStatusChecker() {
  const [status, setStatus] = useState("checking"); // checking, success, error
  const [message, setMessage] = useState("正在检查服务状态...");
  const [details, setDetails] = useState(null);

  const checkServices = async () => {
    setStatus("checking");
    setMessage("正在检查服务状态...");

    try {
      // 检查后端API是否可访问
      const testResponse = await fetch("/api/test", {
        method: "GET",
      });

      if (testResponse.ok) {
        setStatus("success");
        setMessage("服务状态正常");
        setDetails(null);
      } else {
        setStatus("error");
        setMessage("后端服务响应异常");
        setDetails(`状态码: ${testResponse.status}`);
      }
    } catch (error) {
      setStatus("error");
      setMessage("无法连接到后端服务");
      setDetails(error.message);
      console.error("服务检查失败:", error);
    }
  };

  useEffect(() => {
    checkServices();
  }, []);

  const getStatusIcon = () => {
    switch (status) {
      case "checking":
        return <ActivityIndicator size="small" color="#F59E0B" />;
      case "success":
        return <CheckCircle size={20} color="#10B981" />;
      case "error":
        return <XCircle size={20} color="#EF4444" />;
      default:
        return <AlertCircle size={20} color="#6B7280" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case "checking":
        return "#FEF3E2";
      case "success":
        return "#D1FAE5";
      case "error":
        return "#FEE2E2";
      default:
        return "#F3F4F6";
    }
  };

  const getTextColor = () => {
    switch (status) {
      case "checking":
        return "#92400E";
      case "success":
        return "#065F46";
      case "error":
        return "#991B1B";
      default:
        return "#374151";
    }
  };

  return (
    <View
      style={{
        backgroundColor: getStatusColor(),
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: status === "error" ? "#FCA5A5" : "#E5E7EB",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
          {getStatusIcon()}
          <View style={{ marginLeft: 12, flex: 1 }}>
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: getTextColor(),
              }}
            >
              {message}
            </Text>
            {details && (
              <Text
                style={{
                  fontSize: 12,
                  color: getTextColor(),
                  marginTop: 4,
                  opacity: 0.8,
                }}
              >
                {details}
              </Text>
            )}
          </View>
        </View>

        {status === "error" && (
          <TouchableOpacity
            onPress={checkServices}
            style={{
              padding: 8,
              backgroundColor: "white",
              borderRadius: 8,
              marginLeft: 8,
            }}
          >
            <RefreshCw size={16} color="#EF4444" />
          </TouchableOpacity>
        )}
      </View>

      {status === "error" && (
        <Text
          style={{
            fontSize: 12,
            color: getTextColor(),
            marginTop: 12,
            opacity: 0.7,
          }}
        >
          提示：如果持续失败，请检查网络连接或稍后重试
        </Text>
      )}
    </View>
  );
}
