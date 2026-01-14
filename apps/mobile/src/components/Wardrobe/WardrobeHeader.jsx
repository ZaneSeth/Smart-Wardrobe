import React, { useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Menu,
  ArrowLeft,
  List,
  Grid,
  Plus,
  Archive,
} from "lucide-react-native";
import { router } from "expo-router";
import { QuickAddModal } from "./QuickAddModal";
// 🔥 新增：导入天气组件和 hook
import { WeatherWidget } from "./WeatherWidget";
import { useWeather } from "@/utils/wardrobe/useWeather";

export function WardrobeHeader({
  selectedCategory,
  groupedItems,
  mainViewMode,
  viewMode,
  isOrganizeMode,
  organizeSelectedCount,
  onMenuPress,
  onBackPress,
  onMainViewModeToggle,
  onViewModeToggle,
  onOrganizeModeToggle,
  onShowOrganizeActions,
  // 🔥 新增：统计数据支持
  stats,
}) {
  const insets = useSafeAreaInsets();
  // 🔥 新增：快速添加弹窗状态
  const [showQuickAddModal, setShowQuickAddModal] = useState(false);
  // 🔥 新增：天气数据
  const {
    weather,
    todayForecast, // 🔥 获取今天的预报数据
    tomorrowForecast, // 🔥 新增：获取明天的预报数据
    location,
    loading: weatherLoading,
    error: weatherError,
    temperatureUnit, // 🔥 新增：获取温度单位
    unitSymbol, // 🔥 新增：获取温度符号
  } = useWeather();

  // 🔥 获取准确的衣物数量
  const getItemCount = () => {
    if (selectedCategory) {
      // 🔥 对于特定分类，优先使用统计API中的分类分解数据
      if (stats?.categoryBreakdown) {
        const categoryStats = stats.categoryBreakdown.find(
          (cat) => cat.category_id === selectedCategory.id,
        );
        if (categoryStats) {
          return categoryStats.item_count;
        }
      }
      // 备选：使用当前加载的groupedItems
      return groupedItems[selectedCategory.id]?.length || 0;
    } else {
      // 🔥 对于总数，使用统计API的准确数据
      if (stats?.totalItems !== undefined && stats?.totalItems !== null) {
        return stats.totalItems;
      }
      // 备选：计算所有groupedItems
      const totalLoaded = Object.values(groupedItems).reduce(
        (total, items) => total + items.length,
        0,
      );
      return totalLoaded;
    }
  };

  // 🔥 获取显示文本 - 处理加载状态
  const getDisplayText = () => {
    if (selectedCategory) {
      const count = getItemCount();
      return `${count} 件衣物`;
    } else {
      // 🔥 检查统计数据是否已加载
      if (
        stats?.statsLoaded === false ||
        (stats?.totalItems === null && !stats?.statsLoaded)
      ) {
        return "正在统计中...";
      } else if (
        stats?.totalItems !== undefined &&
        stats?.totalItems !== null
      ) {
        return `共 ${stats.totalItems} 件衣物`;
      } else {
        // 备选显示
        const totalLoaded = Object.values(groupedItems).reduce(
          (total, items) => total + items.length,
          0,
        );
        return totalLoaded > 0 ? `约 ${totalLoaded} 件衣物` : "我的衣橱";
      }
    }
  };

  // 简化的模式切换函数 - 只在普通模式和整理模式之间切换
  const handleModeToggle = () => {
    onOrganizeModeToggle();
  };

  // 统一的按钮样式 - 使用淡橙色主题
  const getButtonStyle = (isActive = false, variant = "default") => {
    if (variant === "organize" && isActive) {
      return {
        container: {
          paddingVertical: 10,
          paddingHorizontal: 16,
          backgroundColor: "#FED7AA", // 淡橙色背景
          borderRadius: 20,
          borderWidth: 2,
          borderColor: "#FB923C", // 橙色边框
          shadowColor: "#FB923C",
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.25,
          shadowRadius: 6,
          elevation: 4,
        },
        icon: "#EA580C", // 深橙色图标
        text: "#EA580C",
      };
    } else if (variant === "add") {
      return {
        container: {
          paddingVertical: 10,
          paddingHorizontal: 16,
          backgroundColor: "#FDBA74", // 稍深的橙色
          borderRadius: 20,
          borderWidth: 2,
          borderColor: "#F97316",
          shadowColor: "#F97316",
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.3,
          shadowRadius: 6,
          elevation: 5,
        },
        icon: "#FFFFFF",
        text: "#FFFFFF",
      };
    } else if (isActive) {
      return {
        container: {
          paddingVertical: 10,
          paddingHorizontal: 14,
          backgroundColor: "#FEF3E2", // 非常淡的橙色
          borderRadius: 18,
          borderWidth: 1.5,
          borderColor: "#FDBA74",
          shadowColor: "#FDBA74",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.2,
          shadowRadius: 4,
          elevation: 3,
        },
        icon: "#C2410C",
        text: "#C2410C",
      };
    } else {
      return {
        container: {
          paddingVertical: 10,
          paddingHorizontal: 14,
          backgroundColor: "#FFFFFF",
          borderRadius: 18,
          borderWidth: 1.5,
          borderColor: "#E5E7EB",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 2,
        },
        icon: "#6B7280",
        text: "#6B7280",
      };
    }
  };

  return (
    <>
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
            justifyContent: "space-between",
            alignItems: "center",
            minHeight: 44,
          }}
        >
          {/* 左侧菜单按钮 */}
          {!selectedCategory && (
            <TouchableOpacity
              onPress={onMenuPress}
              style={{
                paddingVertical: 10,
                paddingHorizontal: 14,
              }}
            >
              <Menu size={20} color="#6B7280" />
            </TouchableOpacity>
          )}

          {selectedCategory && <View style={{ width: 44 }} />}

          {/* 🔥 右侧天气组件 - 传递温度单位信息 */}
          <View
            style={
              {
                // borderWidth: 2,
                // borderColor: "red",
              }
            }
          >
            <WeatherWidget
              weather={weather}
              todayForecast={todayForecast}
              tomorrowForecast={tomorrowForecast}
              location={location}
              loading={weatherLoading}
              error={weatherError}
              temperatureUnit={temperatureUnit}
              unitSymbol={unitSymbol}
            />
          </View>
        </View>
      </View>

      <View
        style={{
          backgroundColor: "#F9FAFB",
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: 12,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {selectedCategory ? (
            <TouchableOpacity
              onPress={onBackPress}
              style={getButtonStyle(false).container}
            >
              <ArrowLeft size={20} color={getButtonStyle(false).icon} />
            </TouchableOpacity>
          ) : (
            <View style={{ width: 40 }} />
          )}

          <View style={{ flex: 1, alignItems: "center" }}>
            <Text
              style={{
                fontSize: 24,
                fontWeight: "bold",
                color: "#111827",
                textAlign: "center",
              }}
            >
              {selectedCategory ? selectedCategory.name : "我的衣橱"}
            </Text>
            {/* 🔥 使用统一的统计数据显示 */}
            <Text
              style={{
                fontSize: 14,
                color: "#6B7280",
                textAlign: "center",
                marginTop: 4,
              }}
            >
              {getDisplayText()}
            </Text>

            {/* 🔥 显示数据来源提示 (可选，用于调试) */}
            {selectedCategory && stats?.categoryBreakdown && (
              <Text
                style={{
                  fontSize: 10,
                  color: "#9CA3AF",
                  textAlign: "center",
                  marginTop: 2,
                }}
              >
                来源: 统计API
              </Text>
            )}

            {/* 整理模式状态提示 - 更新样式 */}
            {isOrganizeMode && (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "#FED7AA",
                  paddingHorizontal: 12,
                  paddingVertical: 4,
                  borderRadius: 12,
                  marginTop: 6,
                  borderWidth: 1,
                  borderColor: "#FDBA74",
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    color: "#EA580C",
                    fontWeight: "600",
                    textAlign: "center",
                  }}
                >
                  🗂️ 整理模式
                  {organizeSelectedCount > 0 &&
                    ` (已选${organizeSelectedCount}件)`}
                </Text>
              </View>
            )}
          </View>

          <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
            {/* 整理模式下的确认按钮 - 更新样式 */}
            {isOrganizeMode && organizeSelectedCount > 0 && (
              <TouchableOpacity
                style={{
                  paddingVertical: 10,
                  paddingHorizontal: 16,
                  backgroundColor: "#10B981",
                  borderRadius: 20,
                  borderWidth: 2,
                  borderColor: "#059669",
                  shadowColor: "#10B981",
                  shadowOffset: { width: 0, height: 3 },
                  shadowOpacity: 0.25,
                  shadowRadius: 6,
                  elevation: 4,
                }}
                onPress={onShowOrganizeActions}
              >
                <Text
                  style={{
                    color: "#FFFFFF",
                    fontSize: 13,
                    fontWeight: "700",
                  }}
                >
                  整理
                </Text>
              </TouchableOpacity>
            )}

            {/* 视图切换按钮 - 更新样式 */}
            {!selectedCategory && (
              <TouchableOpacity
                style={getButtonStyle(true).container}
                onPress={onMainViewModeToggle}
              >
                {mainViewMode === "grid" ? (
                  <List size={18} color={getButtonStyle(true).icon} />
                ) : (
                  <Grid size={18} color={getButtonStyle(true).icon} />
                )}
              </TouchableOpacity>
            )}
            {selectedCategory && (
              <TouchableOpacity
                style={getButtonStyle(true).container}
                onPress={onViewModeToggle}
              >
                {viewMode === "grid" ? (
                  <List size={18} color={getButtonStyle(true).icon} />
                ) : (
                  <Grid size={18} color={getButtonStyle(true).icon} />
                )}
              </TouchableOpacity>
            )}

            {/* 整理模式切换按钮 - 使用新的橙色主题样式 */}
            <TouchableOpacity
              style={getButtonStyle(isOrganizeMode, "organize").container}
              onPress={handleModeToggle}
            >
              <Archive
                size={18}
                color={getButtonStyle(isOrganizeMode, "organize").icon}
              />
            </TouchableOpacity>

            {/* 🔥 修改：添加按钮改为打开快速添加弹窗 */}
            <TouchableOpacity
              style={getButtonStyle(false, "add").container}
              onPress={() => setShowQuickAddModal(true)}
            >
              <Plus size={18} color={getButtonStyle(false, "add").icon} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* 🔥 新增：快速添加弹窗 */}
      <QuickAddModal
        visible={showQuickAddModal}
        onClose={() => setShowQuickAddModal(false)}
      />
    </>
  );
}
