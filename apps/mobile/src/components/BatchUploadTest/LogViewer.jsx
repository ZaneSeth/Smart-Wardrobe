import { View, Text, ScrollView } from "react-native";

export function LogViewer({ logs, scrollViewRef }) {
  return (
    <View style={{ padding: 16, paddingTop: 0 }}>
      <Text
        style={{
          fontSize: 16,
          fontWeight: "600",
          color: "#374151",
          marginBottom: 12,
        }}
      >
        📝 运行日志
      </Text>
      <ScrollView
        ref={scrollViewRef}
        style={{
          backgroundColor: "#1F2937",
          borderRadius: 12,
          maxHeight: 500,
        }}
        contentContainerStyle={{ padding: 12 }}
      >
        {logs.length === 0 ? (
          <Text style={{ color: "#9CA3AF", fontSize: 13 }}>
            暂无日志... 点击上方按钮开始测试
          </Text>
        ) : (
          logs.map((log, index) => (
            <View key={index} style={{ marginBottom: 8 }}>
              <Text style={{ color: "#9CA3AF", fontSize: 11 }}>
                [{log.timestamp}]
              </Text>
              <Text
                style={{
                  color:
                    log.type === "success"
                      ? "#10B981"
                      : log.type === "error"
                        ? "#EF4444"
                        : "#E5E7EB",
                  fontSize: 13,
                  marginTop: 2,
                }}
              >
                {log.message}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}
