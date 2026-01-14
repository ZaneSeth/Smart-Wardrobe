import React from "react";
import { View, Text } from "react-native";

export function UrlAnalysis({ item, displayUrl, checkUrlValidity }) {
  return (
    <View style={{ marginBottom: 8 }}>
      <Text
        style={{
          fontSize: 11,
          fontWeight: "500",
          color: "#374151",
          marginBottom: 3,
        }}
      >
        🔍 URL诊断：
      </Text>

      {/* 显示URL */}
      {displayUrl && (
        <Text
          style={{
            fontSize: 10,
            color: "#6B7280",
            marginBottom: 2,
          }}
        >
          显示: {displayUrl.substring(0, 60)}...
        </Text>
      )}

      {/* 原图URL */}
      {item.image_url && (
        <Text
          style={{
            fontSize: 10,
            color: "#6B7280",
            marginBottom: 2,
          }}
        >
          原图: {item.image_url.substring(0, 60)}...
        </Text>
      )}

      {/* 抠图URL */}
      {item.processed_image_url && (
        <Text
          style={{
            fontSize: 10,
            color: "#6B7280",
            marginBottom: 2,
          }}
        >
          抠图: {item.processed_image_url.substring(0, 60)}...
        </Text>
      )}

      {/* 重复URL警告 */}
      {item.processed_image_url === item.image_url && (
        <View
          style={{
            backgroundColor: "#FEF3C7",
            borderRadius: 4,
            padding: 6,
            marginTop: 4,
            borderLeftWidth: 3,
            borderLeftColor: "#F59E0B",
          }}
        >
          <Text
            style={{
              fontSize: 10,
              color: "#92400E",
              fontWeight: "500",
            }}
          >
            ⚠️ 数据问题：原图和抠图URL相同
          </Text>
          <Text
            style={{
              fontSize: 9,
              color: "#B45309",
              marginTop: 2,
            }}
          >
            这可能导致图片显示失败
          </Text>
        </View>
      )}

      {/* URL有效性检查 */}
      {displayUrl &&
        (() => {
          const urlCheck = checkUrlValidity(displayUrl);
          return (
            <View
              style={{
                backgroundColor: urlCheck.valid ? "#ECFDF5" : "#FEF2F2",
                borderRadius: 4,
                padding: 6,
                marginTop: 4,
                borderLeftWidth: 3,
                borderLeftColor: urlCheck.valid ? "#10B981" : "#EF4444",
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  color: urlCheck.valid ? "#065F46" : "#991B1B",
                  fontWeight: "500",
                }}
              >
                {urlCheck.valid ? "✅ URL格式有效" : `❌ ${urlCheck.reason}`}
              </Text>
              {urlCheck.valid && (
                <View style={{ marginTop: 2 }}>
                  <Text style={{ fontSize: 9, color: "#065F46" }}>
                    域名: {urlCheck.domain}
                  </Text>
                  {urlCheck.isProcessed && (
                    <Text style={{ fontSize: 9, color: "#DC2626" }}>
                      🛠️ 已处理URL (含滤镜参数)
                    </Text>
                  )}
                </View>
              )}
            </View>
          );
        })()}
    </View>
  );
}
