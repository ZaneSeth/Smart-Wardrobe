import React from "react";
import { View, Text } from "react-native";

const getRatingColor = (rating) => {
  switch (rating) {
    case "excellent":
      return "#10B981";
    case "good":
      return "#3B82F6";
    case "poor":
      return "#EF4444";
    default:
      return "#6B7280";
  }
};

const getRatingBg = (rating) => {
  switch (rating) {
    case "excellent":
      return "#DCFCE7";
    case "good":
      return "#DBEAFE";
    case "poor":
      return "#FEE2E2";
    default:
      return "#F3F4F6";
  }
};

export const TestCard = ({ title, results, icon }) => {
  if (!results || !results.tests) return null;

  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        {icon}
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: "#1F2937",
            marginLeft: 8,
          }}
        >
          {title}
        </Text>
      </View>

      {results.tests.map((test, index) => (
        <View
          key={index}
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingVertical: 8,
            borderBottomWidth: index < results.tests.length - 1 ? 1 : 0,
            borderBottomColor: "#F3F4F6",
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: "500", color: "#374151" }}>
              {test.name || test.mode || test.strategy}
            </Text>
            {test.responseTime && (
              <Text style={{ fontSize: 12, color: "#6B7280" }}>
                响应时间: {test.responseTime}ms
              </Text>
            )}
            {test.responseSizeKB && (
              <Text style={{ fontSize: 12, color: "#6B7280" }}>
                大小: {test.responseSizeKB} KB
              </Text>
            )}
            {test.improvement && (
              <Text style={{ fontSize: 12, color: "#6B7280" }}>
                改善: {test.improvement}%
              </Text>
            )}
            {test.error && (
              <Text style={{ fontSize: 12, color: "#EF4444" }}>
                错误: {test.error}
              </Text>
            )}
          </View>

          <View
            style={{
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 6,
              backgroundColor: getRatingBg(
                test.rating || test.efficiency || test.performance,
              ),
            }}
          >
            <Text
              style={{
                fontSize: 11,
                fontWeight: "500",
                color: getRatingColor(
                  test.rating || test.efficiency || test.performance,
                ),
              }}
            >
              {test.rating || test.efficiency || test.performance || "未知"}
            </Text>
          </View>
        </View>
      ))}

      {results.recommendations && results.recommendations.length > 0 && (
        <View
          style={{
            marginTop: 12,
            paddingTop: 12,
            borderTopWidth: 1,
            borderTopColor: "#E5E7EB",
          }}
        >
          <Text
            style={{
              fontSize: 13,
              fontWeight: "600",
              color: "#374151",
              marginBottom: 8,
            }}
          >
            🔧 优化建议
          </Text>
          {results.recommendations.map((rec, index) => (
            <View
              key={index}
              style={{
                backgroundColor:
                  rec.priority === "high" ? "#FEF3C7" : "#F0F9FF",
                padding: 8,
                borderRadius: 6,
                marginBottom: 6,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "500",
                  color: rec.priority === "high" ? "#92400E" : "#1E40AF",
                }}
              >
                {rec.title}
              </Text>
              <Text
                style={{
                  fontSize: 11,
                  color: rec.priority === "high" ? "#92400E" : "#1E40AF",
                  marginTop: 2,
                }}
              >
                {rec.description}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};
