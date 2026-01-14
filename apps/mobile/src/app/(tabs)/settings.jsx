import React, { useEffect } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { ArrowLeft, Ruler, Check } from "lucide-react-native";
import { router } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import useSettingsStore from "../../utils/settingsStore";

export default function SettingsPage() {
  const insets = useSafeAreaInsets();
  const { sizeStandard, setSizeStandard, loadSizeStandard } =
    useSettingsStore();

  // 加载保存的设置
  useEffect(() => {
    loadSizeStandard();
  }, []);

  const sizeOptions = [
    {
      value: "US",
      label: "美标 (US)",
      description: "美国尺码标准 (XS, S, M, L, XL等)",
    },
    {
      value: "EU",
      label: "欧标 (EU)",
      description: "欧洲尺码标准 (34, 36, 38, 40等)",
    },
  ];

  const handleSelectSize = (value) => {
    setSizeStandard(value);
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <StatusBar style="dark" />

      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 20,
          paddingBottom: 16,
          backgroundColor: "#FFFFFF",
          borderBottomWidth: 1,
          borderBottomColor: "#E5E7EB",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            style={{
              paddingVertical: 8,
              paddingRight: 16,
            }}
          >
            <ArrowLeft size={24} color="#111827" />
          </TouchableOpacity>

          <Text
            style={{
              fontSize: 20,
              fontWeight: "bold",
              color: "#111827",
              flex: 1,
              textAlign: "center",
            }}
          >
            设置
          </Text>

          <View style={{ width: 40 }} />
        </View>
      </View>

      {/* Content */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 24,
          paddingBottom: insets.bottom + 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* 尺码标准设置 */}
        <Animated.View entering={FadeInDown}>
          {/* Section Header */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <View
              style={{
                backgroundColor: "#FEF3C7",
                borderRadius: 10,
                padding: 8,
                marginRight: 12,
              }}
            >
              <Ruler size={20} color="#F59E0B" />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "bold",
                  color: "#111827",
                }}
              >
                尺码标准
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  color: "#6B7280",
                  marginTop: 2,
                }}
              >
                选择你常用的尺码系统
              </Text>
            </View>
          </View>

          {/* Size Options */}
          <View style={{ gap: 12 }}>
            {sizeOptions.map((option, index) => {
              const isSelected = sizeStandard === option.value;

              return (
                <Animated.View
                  key={option.value}
                  entering={FadeInDown.delay(index * 100)}
                >
                  <TouchableOpacity
                    style={{
                      backgroundColor: isSelected ? "#FEF3C7" : "#FFFFFF",
                      borderRadius: 16,
                      borderWidth: 2,
                      borderColor: isSelected ? "#F59E0B" : "#E5E7EB",
                      padding: 16,
                      flexDirection: "row",
                      alignItems: "center",
                      shadowColor: isSelected ? "#F59E0B" : "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: isSelected ? 0.15 : 0.05,
                      shadowRadius: 4,
                      elevation: isSelected ? 3 : 1,
                    }}
                    onPress={() => handleSelectSize(option.value)}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 17,
                          fontWeight: "bold",
                          color: isSelected ? "#D97706" : "#111827",
                          marginBottom: 4,
                        }}
                      >
                        {option.label}
                      </Text>
                      <Text
                        style={{
                          fontSize: 14,
                          color: isSelected ? "#92400E" : "#6B7280",
                        }}
                      >
                        {option.description}
                      </Text>
                    </View>

                    {/* Check Icon */}
                    {isSelected && (
                      <View
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 14,
                          backgroundColor: "#F59E0B",
                          alignItems: "center",
                          justifyContent: "center",
                          marginLeft: 12,
                        }}
                      >
                        <Check size={18} color="#FFFFFF" strokeWidth={3} />
                      </View>
                    )}
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </View>

          {/* Info Tip */}
          <View
            style={{
              marginTop: 16,
              backgroundColor: "#EFF6FF",
              borderRadius: 12,
              padding: 14,
              borderLeftWidth: 4,
              borderLeftColor: "#3B82F6",
            }}
          >
            <Text
              style={{
                fontSize: 13,
                color: "#1E40AF",
                lineHeight: 20,
              }}
            >
              💡 提示：你选择的尺码标准将应用到添加衣物和编辑衣物的尺码选择中。
            </Text>
          </View>
        </Animated.View>

        {/* 未来功能占位 */}
        <View style={{ marginTop: 32 }}>
          <Text
            style={{
              fontSize: 14,
              color: "#9CA3AF",
              textAlign: "center",
            }}
          >
            更多设置功能即将推出...
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
