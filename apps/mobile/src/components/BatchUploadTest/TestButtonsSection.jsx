import { View, Text } from "react-native";
import {
  Upload,
  Brain,
  Activity,
  AlertCircle,
  Clock,
  Database,
} from "lucide-react-native";
import { TestButton } from "./TestButton";

export function TestButtonsSection({
  loading,
  selectedImages,
  onPickTestImages,
  onTestRealCompressionStrategies,
  onTestCompleteAddItemFlow,
  onTestDetailedUpload,
  onTestCompleteFlow,
  onTestNetworkDiagnostics,
  onTestAPIEndpoints,
  onTestEndToEndStorage,
  onClearLogs,
}) {
  const hasImages = selectedImages.length > 0;

  return (
    <View style={{ padding: 16, gap: 12 }}>
      <Text
        style={{
          fontSize: 16,
          fontWeight: "600",
          color: "#374151",
          marginBottom: 8,
        }}
      >
        🔧 测试工具
      </Text>

      <TestButton
        onPress={onPickTestImages}
        disabled={loading}
        icon={Upload}
        title={`选择测试图片 ${hasImages ? `(${selectedImages.length}张)` : ""}`}
        backgroundColor="#8B5CF6"
      />

      <TestButton
        onPress={onTestRealCompressionStrategies}
        disabled={loading || !hasImages}
        icon={Brain}
        title="🚀 真实压缩策略对比"
        subtitle="重点推荐：模拟实际多层压缩逻辑"
        backgroundColor="#DC2626"
        subtitleColor="#FEE2E2"
      />

      <TestButton
        onPress={onTestCompleteAddItemFlow}
        disabled={loading || !hasImages}
        icon={Activity}
        title="🏭 完整添加衣物流程"
        subtitle="模拟用户添加衣物的真实场景"
        backgroundColor="#7C3AED"
        subtitleColor="#EDE9FE"
      />

      <TestButton
        onPress={onTestDetailedUpload}
        disabled={loading || !hasImages}
        icon={AlertCircle}
        title="🔍 详细诊断上传"
        subtitle="逐步测试每个环节"
        backgroundColor="#EF4444"
        subtitleColor="#FEE2E2"
      />

      <TestButton
        onPress={onTestCompleteFlow}
        disabled={loading || !hasImages}
        icon={Brain}
        title="完整流程测试"
        backgroundColor="#10B981"
      />

      <TestButton
        onPress={onTestNetworkDiagnostics}
        disabled={loading}
        icon={Activity}
        title="网络诊断"
        backgroundColor="#3B82F6"
      />

      <TestButton
        onPress={onTestAPIEndpoints}
        disabled={loading}
        icon={Clock}
        title="API端点测试"
        backgroundColor="#F59E0B"
      />

      <TestButton
        onPress={onTestEndToEndStorage}
        disabled={loading || !hasImages}
        icon={Database}
        title="端到端存储测试"
        backgroundColor="#FCA5A5"
      />

      <TestButton
        onPress={onClearLogs}
        disabled={false}
        icon={Activity}
        title="清空日志"
        backgroundColor="#6B7280"
      />
    </View>
  );
}
