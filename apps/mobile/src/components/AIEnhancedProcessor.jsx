import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Image } from "expo-image";
import {
  Brain,
  Cpu,
  Zap,
  Eye,
  Star,
  Settings,
  Clock,
  CheckCircle,
  AlertCircle,
  Info,
} from "lucide-react-native";
import Animated, {
  FadeInDown,
  SlideInRight,
  useAnimatedStyle,
  withSpring,
  useSharedValue,
} from "react-native-reanimated";

export default function AIEnhancedProcessor({
  imageUri,
  onProcessingComplete,
  onSkip,
  visible = true,
}) {
  const [processingSettings, setProcessingSettings] = useState({
    enable_coreml: false, // 🆕 默认关闭，现在使用云端 GPT-4o-mini
    enable_gpt_vision: true, // 实际使用 GPT-4o-mini
    analysis_type: "comprehensive",
    quality_threshold: 0.7,
  });

  const [processing, setProcessing] = useState(false);
  const [results, setResults] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [showSettings, setShowSettings] = useState(false);

  // 动画相关
  const progressValue = useSharedValue(0);
  const progressStyle = useAnimatedStyle(() => {
    return {
      width: withSpring(`${progressValue.value * 100}%`),
    };
  });

  const processingSteps = [
    {
      name: "GPT-4o-mini 智能分析",
      icon: Brain,
      color: "#3B82F6",
      description: "云端大模型精确分析",
    },
    {
      name: "方向检测",
      icon: Eye,
      color: "#10B981",
      description: "自动检测和调整图片方向",
    },
    {
      name: "智能结果融合",
      icon: Zap,
      color: "#8B5CF6",
      description: "优化分析结果",
    },
    {
      name: "效果优化",
      icon: Star,
      color: "#F59E0B",
      description: "生成最终结果",
    },
  ];

  const analysisTypes = [
    {
      key: "classification",
      name: "智能分类",
      description: "识别衣物类型和风格",
    },
    {
      key: "comprehensive",
      name: "全面分析",
      description: "包含分类、颜色、风格等",
    },
    {
      key: "color_analysis",
      name: "颜色分析",
      description: "专注颜色识别和搭配",
    },
  ];

  const startAIProcessing = async () => {
    if (!imageUri) {
      Alert.alert("错误", "请先选择图片");
      return;
    }

    setProcessing(true);
    setResults(null);
    setCurrentStep(0);
    progressValue.value = 0;

    try {
      console.log("🚀 Starting AI Enhanced Processing...");
      console.log("Settings:", processingSettings);

      // 模拟步骤进度
      const stepInterval = setInterval(() => {
        setCurrentStep((prev) => {
          const nextStep = prev + 1;
          progressValue.value = nextStep / processingSteps.length;

          if (nextStep >= processingSteps.length) {
            clearInterval(stepInterval);
          }

          return Math.min(nextStep, processingSteps.length - 1);
        });
      }, 1500);

      const response = await fetch("/api/clothing/ai-enhanced-analysis", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image_uri: imageUri,
          ...processingSettings,
        }),
      });

      clearInterval(stepInterval);

      if (!response.ok) {
        throw new Error(`AI处理失败: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.success) {
        setResults(data.results);
        progressValue.value = 1;

        Alert.alert(
          "🎉 AI处理完成",
          `置信度: ${Math.round(data.results.confidence_score * 100)}%\n处理时间: ${data.results.processing_time}ms`,
          [
            { text: "查看详情", style: "default" },
            {
              text: "应用结果",
              onPress: () =>
                onProcessingComplete && onProcessingComplete(data.results),
            },
          ],
        );
      } else {
        throw new Error(data.error || "AI处理失败");
      }
    } catch (error) {
      console.error("❌ AI Processing Error:", error);
      Alert.alert(
        "处理失败",
        `${error.message}\n\n您可以调整设置后重试，或跳过AI处理`,
        [
          { text: "重试", onPress: () => setProcessing(false) },
          { text: "跳过", onPress: onSkip, style: "destructive" },
        ],
      );
    } finally {
      setProcessing(false);
      setCurrentStep(0);
    }
  };

  const updateSetting = (key, value) => {
    setProcessingSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const renderProcessingStep = (step, index) => {
    const IconComponent = step.icon;
    const isActive = processing && index === currentStep;
    const isCompleted = processing && index < currentStep;

    return (
      <Animated.View
        key={index}
        entering={FadeInDown.delay(index * 100)}
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: isActive ? step.color + "20" : "#F9FAFB",
          borderRadius: 12,
          padding: 16,
          marginBottom: 12,
          borderWidth: isActive ? 2 : 1,
          borderColor: isActive ? step.color : "#E5E7EB",
        }}
      >
        <View
          style={{
            width: 48,
            height: 48,
            backgroundColor: isCompleted
              ? step.color
              : isActive
                ? step.color + "40"
                : "#E5E7EB",
            borderRadius: 24,
            justifyContent: "center",
            alignItems: "center",
            marginRight: 16,
          }}
        >
          {isCompleted ? (
            <CheckCircle size={24} color="#FFFFFF" />
          ) : isActive ? (
            <ActivityIndicator size="small" color={step.color} />
          ) : (
            <IconComponent
              size={24}
              color={isActive ? step.color : "#6B7280"}
            />
          )}
        </View>

        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: isActive ? step.color : "#111827",
              marginBottom: 4,
            }}
          >
            {step.name}
          </Text>
          <Text
            style={{
              fontSize: 13,
              color: isActive ? step.color.replace("B981", "7C5C") : "#6B7280",
            }}
          >
            {step.description}
          </Text>
        </View>

        {isActive && (
          <View style={{ marginLeft: 8 }}>
            <ActivityIndicator size="small" color={step.color} />
          </View>
        )}
      </Animated.View>
    );
  };

  const renderSettings = () => (
    <Animated.View
      entering={SlideInRight}
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 20,
        marginTop: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <Settings size={20} color="#374151" />
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: "#111827",
            marginLeft: 8,
          }}
        >
          AI处理设置
        </Text>
      </View>

      {/* Core ML 开关 */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: "500", color: "#111827" }}>
            Core ML 本地处理
          </Text>
          <Text style={{ fontSize: 12, color: "#6B7280", marginTop: 2 }}>
            快速预处理，保护隐私
          </Text>
        </View>
        <Switch
          value={processingSettings.enable_coreml}
          onValueChange={(value) => updateSetting("enable_coreml", value)}
          trackColor={{ false: "#E5E7EB", true: "#10B981" + "40" }}
          thumbColor={processingSettings.enable_coreml ? "#10B981" : "#9CA3AF"}
        />
      </View>

      {/* GPT-4o-mini 开关 */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: "500", color: "#111827" }}>
            GPT-4o-mini 智能分析
          </Text>
          <Text style={{ fontSize: 12, color: "#6B7280", marginTop: 2 }}>
            云端大模型理解，精度更高，含方向检测
          </Text>
        </View>
        <Switch
          value={processingSettings.enable_gpt_vision}
          onValueChange={(value) => updateSetting("enable_gpt_vision", value)}
          trackColor={{ false: "#E5E7EB", true: "#3B82F6" + "40" }}
          thumbColor={
            processingSettings.enable_gpt_vision ? "#3B82F6" : "#9CA3AF"
          }
        />
      </View>

      {/* 分析类型选择 */}
      <Text
        style={{
          fontSize: 14,
          fontWeight: "500",
          color: "#111827",
          marginBottom: 12,
        }}
      >
        分析类型
      </Text>
      {analysisTypes.map((type) => (
        <TouchableOpacity
          key={type.key}
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 12,
            paddingHorizontal: 16,
            backgroundColor:
              processingSettings.analysis_type === type.key
                ? "#EBF4FF"
                : "#F9FAFB",
            borderRadius: 8,
            borderWidth: 1,
            borderColor:
              processingSettings.analysis_type === type.key
                ? "#3B82F6"
                : "#E5E7EB",
            marginBottom: 8,
          }}
          onPress={() => updateSetting("analysis_type", type.key)}
        >
          <View
            style={{
              width: 20,
              height: 20,
              borderRadius: 10,
              borderWidth: 2,
              borderColor:
                processingSettings.analysis_type === type.key
                  ? "#3B82F6"
                  : "#9CA3AF",
              backgroundColor:
                processingSettings.analysis_type === type.key
                  ? "#3B82F6"
                  : "#FFFFFF",
              marginRight: 12,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {processingSettings.analysis_type === type.key && (
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: "#FFFFFF",
                }}
              />
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 14,
                fontWeight: "500",
                color:
                  processingSettings.analysis_type === type.key
                    ? "#1E40AF"
                    : "#111827",
              }}
            >
              {type.name}
            </Text>
            <Text
              style={{
                fontSize: 12,
                color:
                  processingSettings.analysis_type === type.key
                    ? "#3B82F6"
                    : "#6B7280",
                marginTop: 2,
              }}
            >
              {type.description}
            </Text>
          </View>
        </TouchableOpacity>
      ))}
    </Animated.View>
  );

  const renderResults = () => {
    if (!results) return null;

    return (
      <Animated.View
        entering={FadeInDown.delay(200)}
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 16,
          padding: 20,
          marginTop: 16,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 4,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <CheckCircle size={24} color="#10B981" />
          <Text
            style={{
              fontSize: 18,
              fontWeight: "bold",
              color: "#111827",
              marginLeft: 8,
            }}
          >
            AI分析结果
          </Text>
        </View>

        {/* 置信度和处理时间 */}
        <View
          style={{
            flexDirection: "row",
            backgroundColor: "#F0FDF4",
            borderRadius: 8,
            padding: 12,
            marginBottom: 16,
          }}
        >
          <Star size={16} color="#059669" style={{ marginRight: 8 }} />
          <Text style={{ fontSize: 13, color: "#059669", flex: 1 }}>
            置信度: {Math.round(results.confidence_score * 100)}% • 处理时间:{" "}
            {results.processing_time}ms
          </Text>
        </View>

        {/* 融合结果 */}
        {results.enhanced_results && (
          <View
            style={{
              backgroundColor: "#F9FAFB",
              borderRadius: 12,
              padding: 16,
              marginBottom: 16,
            }}
          >
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: "#374151",
                marginBottom: 12,
              }}
            >
              🧠 AI智能分析
            </Text>

            {results.enhanced_results.data && (
              <View>
                {results.enhanced_results.data.category && (
                  <Text
                    style={{ fontSize: 13, color: "#6B7280", marginBottom: 4 }}
                  >
                    类别: {results.enhanced_results.data.category}
                  </Text>
                )}
                {results.enhanced_results.data.style && (
                  <Text
                    style={{ fontSize: 13, color: "#6B7280", marginBottom: 4 }}
                  >
                    风格: {results.enhanced_results.data.style}
                  </Text>
                )}
                {results.enhanced_results.data.colors && (
                  <Text
                    style={{ fontSize: 13, color: "#6B7280", marginBottom: 4 }}
                  >
                    主要颜色:{" "}
                    {Array.isArray(results.enhanced_results.data.colors)
                      ? results.enhanced_results.data.colors.join(", ")
                      : results.enhanced_results.data.colors}
                  </Text>
                )}
                {results.enhanced_results.data.ai_insights && (
                  <View
                    style={{
                      marginTop: 8,
                      padding: 12,
                      backgroundColor: "#EBF4FF",
                      borderRadius: 8,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        color: "#1E40AF",
                        fontStyle: "italic",
                      }}
                    >
                      💡 {results.enhanced_results.data.ai_insights}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>
        )}

        {/* 建议 */}
        {results.recommendations && results.recommendations.length > 0 && (
          <View>
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: "#374151",
                marginBottom: 8,
              }}
            >
              💡 智能建议
            </Text>
            {results.recommendations.map((rec, index) => (
              <View
                key={index}
                style={{
                  flexDirection: "row",
                  alignItems: "flex-start",
                  backgroundColor:
                    rec.priority === "high" ? "#FEF2F2" : "#F0FDF4",
                  borderRadius: 8,
                  padding: 12,
                  marginBottom: 8,
                }}
              >
                {rec.priority === "high" ? (
                  <AlertCircle
                    size={16}
                    color="#DC2626"
                    style={{ marginRight: 8, marginTop: 2 }}
                  />
                ) : (
                  <Info
                    size={16}
                    color="#059669"
                    style={{ marginRight: 8, marginTop: 2 }}
                  />
                )}
                <Text
                  style={{
                    fontSize: 12,
                    color: rec.priority === "high" ? "#DC2626" : "#059669",
                    flex: 1,
                    lineHeight: 16,
                  }}
                >
                  {rec.message}
                </Text>
              </View>
            ))}
          </View>
        )}
      </Animated.View>
    );
  };

  if (!visible) return null;

  return (
    <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View entering={FadeInDown}>
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 16,
              padding: 20,
              marginBottom: 20,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.08,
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
              <Brain size={24} color="#3B82F6" />
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: "bold",
                  color: "#111827",
                  marginLeft: 8,
                }}
              >
                AI增强分析（GPT-4o-mini）
              </Text>
            </View>
            <Text
              style={{
                fontSize: 14,
                color: "#6B7280",
                lineHeight: 20,
              }}
            >
              使用 GPT-4o-mini
              为您的衣物提供精准的智能分析，包含自动方向检测和调整
            </Text>

            {/* 进度条 */}
            {processing && (
              <View
                style={{
                  marginTop: 16,
                  backgroundColor: "#E5E7EB",
                  height: 4,
                  borderRadius: 2,
                  overflow: "hidden",
                }}
              >
                <Animated.View
                  style={[
                    {
                      height: "100%",
                      backgroundColor: "#10B981",
                      borderRadius: 2,
                    },
                    progressStyle,
                  ]}
                />
              </View>
            )}
          </View>
        </Animated.View>

        {/* 图片预览 */}
        {imageUri && (
          <Animated.View entering={FadeInDown.delay(100)}>
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: "#111827",
                marginBottom: 12,
              }}
            >
              待分析图片
            </Text>
            <View
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 16,
                overflow: "hidden",
                marginBottom: 20,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.08,
                shadowRadius: 8,
                elevation: 3,
              }}
            >
              <Image
                source={{ uri: imageUri }}
                style={{
                  width: "100%",
                  height: 200,
                }}
                contentFit="cover"
                transition={200}
              />
            </View>
          </Animated.View>
        )}

        {/* 处理步骤 */}
        <Animated.View entering={FadeInDown.delay(200)}>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: "#111827",
              marginBottom: 16,
            }}
          >
            AI处理流程
          </Text>
          {processingSteps.map(renderProcessingStep)}
        </Animated.View>

        {/* 设置面板 */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 16,
            marginBottom: 8,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: "#111827",
            }}
          >
            处理参数
          </Text>
          <TouchableOpacity
            onPress={() => setShowSettings(!showSettings)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingVertical: 4,
              paddingHorizontal: 8,
            }}
          >
            <Settings size={16} color="#6B7280" />
            <Text
              style={{
                fontSize: 14,
                color: "#6B7280",
                marginLeft: 4,
              }}
            >
              {showSettings ? "收起" : "展开"}
            </Text>
          </TouchableOpacity>
        </View>

        {showSettings && renderSettings()}

        {/* 结果展示 */}
        {renderResults()}
      </ScrollView>

      {/* 底部按钮 */}
      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: "#FFFFFF",
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: 32,
          borderTopWidth: 1,
          borderTopColor: "#E5E7EB",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 8,
        }}
      >
        {!processing && !results && (
          <TouchableOpacity
            style={{
              backgroundColor: "#10B981",
              borderRadius: 12,
              paddingVertical: 16,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
            onPress={startAIProcessing}
          >
            <Zap size={20} color="#FFFFFF" />
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: "#FFFFFF",
              }}
            >
              开始AI增强分析
            </Text>
          </TouchableOpacity>
        )}

        {results && (
          <View style={{ flexDirection: "row", gap: 12 }}>
            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: "#F3F4F6",
                borderRadius: 12,
                paddingVertical: 16,
                alignItems: "center",
              }}
              onPress={() => {
                setResults(null);
                setProcessing(false);
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  color: "#374151",
                }}
              >
                重新分析
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: "#10B981",
                borderRadius: 12,
                paddingVertical: 16,
                alignItems: "center",
              }}
              onPress={() =>
                onProcessingComplete && onProcessingComplete(results)
              }
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  color: "#FFFFFF",
                }}
              >
                应用结果
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}
