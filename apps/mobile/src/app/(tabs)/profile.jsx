import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import {
  Menu,
  User,
  Bell,
  Palette,
  Database,
  Info,
  ChevronRight,
  Trash2,
  Download,
  Share2,
  RefreshCw,
} from "lucide-react-native";
import SideMenu from "@/components/SideMenu";
import { RefreshControl } from "react-native";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const [menuVisible, setMenuVisible] = useState(false);

  // 🔥 使用统一的统计数据状态
  const [stats, setStats] = useState({
    totalItems: 0,
    totalOutfits: 0,
    totalFavorites: 0,
    totalCategories: 0,
    lastUpdated: null,
    isLoading: true,
  });

  // 🔥 添加刷新状态
  const [refreshing, setRefreshing] = useState(false);

  // 加载统计数据
  React.useEffect(() => {
    loadStats();
  }, []);

  // 🔥 使用统一的 Stats API 获取准确数据
  const loadStats = async (showRefreshing = false) => {
    if (showRefreshing) {
      setRefreshing(true);
    } else {
      setStats((prev) => ({ ...prev, isLoading: true }));
    }

    try {
      console.log("📊 Loading unified stats from /api/stats...");

      const response = await fetch("/api/stats?include=categories");

      if (!response.ok) {
        throw new Error(
          `Stats API failed: ${response.status} ${response.statusText}`,
        );
      }

      const data = await response.json();
      console.log("✅ Unified stats received:", data);

      setStats({
        totalItems: data.base_stats.total_items,
        totalOutfits: data.base_stats.total_outfits,
        totalFavorites: data.base_stats.total_favorites,
        totalCategories: data.base_stats.total_categories,
        lastUpdated: data.timestamp,
        isLoading: false,
      });

      console.log("📊 Profile stats updated:", {
        items: data.base_stats.total_items,
        outfits: data.base_stats.total_outfits,
        favorites: data.base_stats.total_favorites,
        categories: data.base_stats.total_categories,
      });
    } catch (error) {
      console.error("❌ Error loading unified stats:", error);

      // 降级到旧方法作为备选
      console.log("🔄 Falling back to legacy stats loading...");
      try {
        await loadStatsLegacy();
      } catch (legacyError) {
        console.error("❌ Legacy stats loading also failed:", legacyError);
        Alert.alert("错误", "获取统计数据失败，请检查网络连接");
        setStats((prev) => ({ ...prev, isLoading: false }));
      }
    } finally {
      setRefreshing(false);
    }
  };

  // 🔥 保留旧方法作为备选（仅用于错误恢复）
  const loadStatsLegacy = async () => {
    console.log("📊 Loading stats using legacy method...");

    const results = await Promise.allSettled([
      fetch("/api/clothing").then((r) => (r.ok ? r.json() : { items: [] })),
      fetch("/api/outfits").then((r) => (r.ok ? r.json() : [])),
      fetch("/api/favorites").then((r) => (r.ok ? r.json() : [])),
      fetch("/api/categories").then((r) =>
        r.ok ? r.json() : { categories: [] },
      ),
    ]);

    const [clothingResult, outfitsResult, favoritesResult, categoriesResult] =
      results;

    // 处理结果，即使部分失败也能显示可用数据
    const clothingData =
      clothingResult.status === "fulfilled"
        ? clothingResult.value
        : { items: [] };
    const outfitsData =
      outfitsResult.status === "fulfilled" ? outfitsResult.value : [];
    const favoritesData =
      favoritesResult.status === "fulfilled" ? favoritesResult.value : [];
    const categoriesData =
      categoriesResult.status === "fulfilled"
        ? categoriesResult.value
        : { categories: [] };

    setStats({
      totalItems: clothingData.items?.length || clothingData.length || 0,
      totalOutfits: outfitsData.length || 0,
      totalFavorites: favoritesData.length || 0,
      totalCategories: categoriesData.categories?.length || 0,
      lastUpdated: new Date().toISOString(),
      isLoading: false,
    });

    console.log("⚠️ Using legacy stats (may be inaccurate due to pagination)");
  };

  // 🔥 手动刷新统计数据
  const handleRefreshStats = () => {
    console.log("🔄 Manual stats refresh requested");
    loadStats(true);
  };

  // 处理清空数据
  const handleClearData = () => {
    Alert.alert(
      "确认清空",
      "此操作将清空所有衣橱数据，包括衣物、搭配和收藏。此操作不可恢复，确定要继续吗？",
      [
        { text: "取消", style: "cancel" },
        {
          text: "清空",
          style: "destructive",
          onPress: async () => {
            try {
              // 这里可以添加清空数据的API调用
              Alert.alert("提示", "数据清空功能开发中");
            } catch (error) {
              Alert.alert("错误", "清空数据失败");
            }
          },
        },
      ],
    );
  };

  // 处理导出数据
  const handleExportData = () => {
    Alert.alert("提示", "数据导出功能开发中");
  };

  // 处理分享
  const handleShare = () => {
    Alert.alert("提示", "分享功能开发中");
  };

  // 设置项组件
  const SettingItem = ({
    icon: Icon,
    title,
    subtitle,
    onPress,
    color = "#6B7280",
    showChevron = true,
  }) => (
    <TouchableOpacity
      onPress={onPress}
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        flexDirection: "row",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 2,
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          backgroundColor: color + "15",
          justifyContent: "center",
          alignItems: "center",
          marginRight: 12,
        }}
      >
        <Icon size={20} color={color} />
      </View>

      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: "#111827",
            marginBottom: subtitle ? 4 : 0,
          }}
        >
          {title}
        </Text>
        {subtitle && (
          <Text style={{ fontSize: 13, color: "#6B7280" }}>{subtitle}</Text>
        )}
      </View>

      {showChevron && <ChevronRight size={20} color="#9CA3AF" />}
    </TouchableOpacity>
  );

  // 🔥 增强的统计卡片组件
  const StatCard = ({ label, value, color, isLoading = false }) => (
    <View
      style={{
        flex: 1,
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 2,
      }}
    >
      <Text
        style={{
          fontSize: 28,
          fontWeight: "bold",
          color: isLoading ? "#D1D5DB" : color,
          marginBottom: 4,
        }}
      >
        {isLoading ? "---" : value}
      </Text>
      <Text style={{ fontSize: 13, color: "#6B7280" }}>{label}</Text>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <StatusBar style="dark" />

      {/* Header */}
      <View
        style={{
          backgroundColor: "#FFFFFF",
          paddingTop: insets.top + 12,
          paddingHorizontal: 20,
          paddingBottom: 16,
          borderBottomWidth: 1,
          borderBottomColor: "#E5E7EB",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <TouchableOpacity
            style={{
              padding: 8,
              borderRadius: 8,
              backgroundColor: "#F3F4F6",
            }}
            onPress={() => setMenuVisible(true)}
          >
            <Menu size={20} color="#6B7280" />
          </TouchableOpacity>

          {/* 🔥 新增：刷新统计数据按钮 */}
          <TouchableOpacity
            style={{
              padding: 8,
              borderRadius: 8,
              backgroundColor: refreshing ? "#F3F4F6" : "#F0FDF4",
            }}
            onPress={handleRefreshStats}
            disabled={refreshing}
          >
            <RefreshCw
              size={18}
              color={refreshing ? "#9CA3AF" : "#059669"}
              style={{
                transform: refreshing ? [{ rotate: "180deg" }] : [],
              }}
            />
          </TouchableOpacity>
        </View>

        <Text
          style={{
            fontSize: 24,
            fontWeight: "bold",
            color: "#111827",
            textAlign: "center",
          }}
        >
          个人中心
        </Text>

        {/* 🔥 新增：显示最后更新时间 */}
        {stats.lastUpdated && (
          <Text
            style={{
              fontSize: 11,
              color: "#9CA3AF",
              textAlign: "center",
              marginTop: 4,
            }}
          >
            数据更新: {new Date(stats.lastUpdated).toLocaleTimeString()}
          </Text>
        )}
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: insets.bottom + 20,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadStats(true)}
            tintColor="#059669"
            title="更新统计数据..."
          />
        }
      >
        {/* 用户信息卡片 */}
        <Animated.View entering={FadeInDown.delay(0)}>
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 16,
              padding: 20,
              marginBottom: 24,
              alignItems: "center",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 6,
              elevation: 3,
            }}
          >
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 40,
                backgroundColor: "#F59E0B15",
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <User size={40} color="#F59E0B" />
            </View>
            <Text
              style={{
                fontSize: 20,
                fontWeight: "bold",
                color: "#111827",
                marginBottom: 4,
              }}
            >
              智能衣橱用户
            </Text>
            <Text style={{ fontSize: 14, color: "#6B7280" }}>
              管理你的时尚生活
            </Text>
          </View>
        </Animated.View>

        {/* 🔥 增强的统计数据 - 使用统一API数据 */}
        <Animated.View entering={FadeInDown.delay(100)}>
          <View
            style={{
              flexDirection: "row",
              gap: 8,
              marginBottom: 24,
            }}
          >
            <StatCard
              label="衣物"
              value={stats.totalItems}
              color="#F59E0B"
              isLoading={stats.isLoading}
            />
            <StatCard
              label="搭配"
              value={stats.totalOutfits}
              color="#8B5CF6"
              isLoading={stats.isLoading}
            />
            <StatCard
              label="收藏"
              value={stats.totalFavorites}
              color="#EF4444"
              isLoading={stats.isLoading}
            />
            <StatCard
              label="分类"
              value={stats.totalCategories}
              color="#10B981"
              isLoading={stats.isLoading}
            />
          </View>
        </Animated.View>

        {/* 设置分组 - 通知设置 */}
        <Animated.View entering={FadeInDown.delay(200)}>
          <Text
            style={{
              fontSize: 14,
              fontWeight: "600",
              color: "#6B7280",
              marginBottom: 12,
              marginLeft: 4,
            }}
          >
            通知设置
          </Text>
          <SettingItem
            icon={Bell}
            title="推送通知"
            subtitle="管理应用通知提醒"
            onPress={() => Alert.alert("提示", "通知设置功能开发中")}
            color="#3B82F6"
          />
        </Animated.View>

        {/* 设置分组 - 外观设置 */}
        <Animated.View entering={FadeInDown.delay(300)}>
          <Text
            style={{
              fontSize: 14,
              fontWeight: "600",
              color: "#6B7280",
              marginBottom: 12,
              marginTop: 12,
              marginLeft: 4,
            }}
          >
            外观设置
          </Text>
          <SettingItem
            icon={Palette}
            title="主题颜色"
            subtitle="自定义应用主题"
            onPress={() => Alert.alert("提示", "主题设置功能开发中")}
            color="#8B5CF6"
          />
        </Animated.View>

        {/* 设置分组 - 数据管理 */}
        <Animated.View entering={FadeInDown.delay(400)}>
          <Text
            style={{
              fontSize: 14,
              fontWeight: "600",
              color: "#6B7280",
              marginBottom: 12,
              marginTop: 12,
              marginLeft: 4,
            }}
          >
            数据管理
          </Text>
          <SettingItem
            icon={Download}
            title="导出数据"
            subtitle="导出所有衣橱数据"
            onPress={handleExportData}
            color="#10B981"
          />
          <SettingItem
            icon={Database}
            title="数据统计"
            subtitle={`查看详细的使用统计 ${stats.lastUpdated ? "(实时)" : ""}`}
            onPress={() => Alert.alert("提示", "数据统计功能开发中")}
            color="#F59E0B"
          />
          <SettingItem
            icon={Trash2}
            title="清空数据"
            subtitle="删除所有衣橱数据"
            onPress={handleClearData}
            color="#EF4444"
          />
        </Animated.View>

        {/* 设置分组 - 其他 */}
        <Animated.View entering={FadeInDown.delay(500)}>
          <Text
            style={{
              fontSize: 14,
              fontWeight: "600",
              color: "#6B7280",
              marginBottom: 12,
              marginTop: 12,
              marginLeft: 4,
            }}
          >
            其他
          </Text>
          <SettingItem
            icon={Share2}
            title="分享应用"
            subtitle="推荐给朋友"
            onPress={handleShare}
            color="#06B6D4"
          />
          <SettingItem
            icon={Info}
            title="关于"
            subtitle="版本 1.0.0"
            onPress={() =>
              Alert.alert(
                "智能衣橱",
                "版本 1.0.0\n\n一个帮助你管理衣橱的智能应用",
              )
            }
            color="#6B7280"
          />
        </Animated.View>

        {/* 版本信息 */}
        <View style={{ alignItems: "center", marginTop: 32, marginBottom: 20 }}>
          <Text style={{ fontSize: 12, color: "#9CA3AF" }}>
            智能衣橱 v1.0.0
          </Text>
          <Text style={{ fontSize: 11, color: "#D1D5DB", marginTop: 4 }}>
            让时尚管理更简单
          </Text>
        </View>
      </ScrollView>

      {/* Side Menu */}
      <SideMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />
    </View>
  );
}
