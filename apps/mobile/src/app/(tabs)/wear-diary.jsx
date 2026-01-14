import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import Animated, { FadeInDown } from "react-native-reanimated";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Star,
  TrendingUp,
  Users,
  ChevronLeft,
  ChevronRight,
  Award,
  Heart,
  Sparkles,
} from "lucide-react-native";

export default function WearDiaryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  // 状态管理
  const [currentDate, setCurrentDate] = useState(new Date());
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // 获取当前年月
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;

  // 加载数据
  useEffect(() => {
    loadData();
  }, [currentYear, currentMonth]);

  const loadData = async () => {
    setLoading(true);
    try {
      await Promise.all([loadRecords(), loadStats()]);
    } catch (error) {
      console.error("Load data error:", error);
    } finally {
      setLoading(false);
    }
  };

  // 加载穿搭记录
  const loadRecords = async () => {
    try {
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_PROXY_BASE_URL}/api/wear-records?year=${currentYear}&month=${currentMonth}&limit=100`,
      );
      const data = await response.json();

      if (data.success) {
        setRecords(data.records || []);
      }
    } catch (error) {
      console.error("Load records error:", error);
    }
  };

  // 加载统计数据
  const loadStats = async () => {
    try {
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_PROXY_BASE_URL}/api/wear-records/stats?year=${currentYear}&month=${currentMonth}`,
      );
      const data = await response.json();

      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error("Load stats error:", error);
    }
  };

  // 下拉刷新
  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  // 切换月份
  const changeMonth = (delta) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + delta);
    setCurrentDate(newDate);
  };

  // 格式化日期
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("zh-CN", {
      month: "long",
      day: "numeric",
      weekday: "short",
    });
  };

  // 渲染月份选择器
  const MonthSelector = () => (
    <View style={styles.monthSelector}>
      <TouchableOpacity
        onPress={() => changeMonth(-1)}
        style={styles.monthButton}
      >
        <ChevronLeft size={20} color="#6B7280" />
      </TouchableOpacity>

      <Text style={styles.monthText}>
        {currentYear}年 {currentMonth}月
      </Text>

      <TouchableOpacity
        onPress={() => changeMonth(1)}
        style={styles.monthButton}
        disabled={
          currentYear === new Date().getFullYear() &&
          currentMonth === new Date().getMonth() + 1
        }
      >
        <ChevronRight
          size={20}
          color={
            currentYear === new Date().getFullYear() &&
            currentMonth === new Date().getMonth() + 1
              ? "#D1D5DB"
              : "#6B7280"
          }
        />
      </TouchableOpacity>
    </View>
  );

  // 渲染统计卡片
  const StatsCard = () => {
    if (!stats) return null;

    return (
      <Animated.View entering={FadeInDown.delay(100)} style={styles.statsCard}>
        {/* 本月总计 */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <View style={[styles.statIcon, { backgroundColor: "#DBEAFE" }]}>
              <Calendar size={20} color="#3B82F6" />
            </View>
            <Text style={styles.statValue}>{stats.monthly_count}</Text>
            <Text style={styles.statLabel}>次穿搭</Text>
          </View>

          <View style={styles.statItem}>
            <View style={[styles.statIcon, { backgroundColor: "#FEF3C7" }]}>
              <Star size={20} color="#F59E0B" />
            </View>
            <Text style={styles.statValue}>
              {stats.avg_ratings?.overall || 0}
            </Text>
            <Text style={styles.statLabel}>平均评分</Text>
          </View>

          <View style={styles.statItem}>
            <View style={[styles.statIcon, { backgroundColor: "#ECFDF5" }]}>
              <TrendingUp size={20} color="#10B981" />
            </View>
            <Text style={styles.statValue}>
              {stats.top_rated_outfits?.length || 0}
            </Text>
            <Text style={styles.statLabel}>优质搭配</Text>
          </View>
        </View>

        {/* 最常去场合 */}
        {stats.top_occasions && stats.top_occasions.length > 0 && (
          <View style={styles.topOccasions}>
            <Text style={styles.miniTitle}>🎯 最常去场合</Text>
            <View style={styles.occasionTags}>
              {stats.top_occasions.slice(0, 3).map((occ, idx) => (
                <View key={idx} style={styles.occasionTag}>
                  <Text style={styles.occasionName}>{occ.name}</Text>
                  <Text style={styles.occasionCount}>{occ.count}次</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </Animated.View>
    );
  };

  // 渲染记录卡片
  const RecordCard = ({ record, index }) => {
    const metPeople = record.met_people ? JSON.parse(record.met_people) : [];

    return (
      <Animated.View
        entering={FadeInDown.delay(index * 50)}
        style={styles.recordCard}
      >
        {/* 日期标签 */}
        <View style={styles.dateLabel}>
          <Calendar size={14} color="#6B7280" />
          <Text style={styles.dateText}>{formatDate(record.worn_date)}</Text>
        </View>

        {/* 搭配预览 */}
        <View style={styles.recordContent}>
          {record.outfit_image_url && (
            <Image
              source={{ uri: record.outfit_image_url }}
              style={styles.outfitImage}
              contentFit="cover"
              transition={200}
            />
          )}

          <View style={styles.recordInfo}>
            {/* 搭配名称 */}
            <Text style={styles.outfitName} numberOfLines={1}>
              {record.outfit_name || "未命名搭配"}
            </Text>

            {/* 场合 */}
            {record.occasion_name && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>🎯</Text>
                <Text style={styles.infoText}>{record.occasion_name}</Text>
              </View>
            )}

            {/* 见面人员 */}
            {metPeople.length > 0 && (
              <View style={styles.infoRow}>
                <Users size={12} color="#6B7280" />
                <Text style={styles.infoText} numberOfLines={1}>
                  {metPeople.join("、")}
                </Text>
              </View>
            )}

            {/* 地点 */}
            {record.location && (
              <View style={styles.infoRow}>
                <MapPin size={12} color="#6B7280" />
                <Text style={styles.infoText}>{record.location}</Text>
              </View>
            )}

            {/* 评分 */}
            {record.rating && (
              <View style={styles.ratingRow}>
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    color={i < record.rating ? "#F59E0B" : "#D1D5DB"}
                    fill={i < record.rating ? "#F59E0B" : "transparent"}
                  />
                ))}
              </View>
            )}

            {/* 备注 */}
            {record.notes && (
              <Text style={styles.notes} numberOfLines={2}>
                💭 {record.notes}
              </Text>
            )}
          </View>
        </View>
      </Animated.View>
    );
  };

  // 空状态
  const EmptyState = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Sparkles size={48} color="#D1D5DB" />
      </View>
      <Text style={styles.emptyTitle}>本月还没有穿搭记录</Text>
      <Text style={styles.emptyHint}>去收藏页面记录今天的穿搭吧！</Text>
      <TouchableOpacity
        style={styles.emptyButton}
        onPress={() => router.push("/(tabs)/outfits")}
      >
        <Heart size={16} color="#FFFFFF" />
        <Text style={styles.emptyButtonText}>前往收藏</Text>
      </TouchableOpacity>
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
        {/* 返回按钮 */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#6B7280" />
        </TouchableOpacity>

        {/* 标题 */}
        <Text style={styles.headerTitle}>穿搭日记</Text>
        <Text style={styles.headerSubtitle}>记录每一次精彩亮相 ✨</Text>

        {/* 月份选择器 */}
        <MonthSelector />
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F59E0B" />
          <Text style={styles.loadingText}>加载中...</Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 16,
            paddingBottom: insets.bottom + 20,
          }}
        >
          {/* 统计卡片 */}
          <StatsCard />

          {/* 记录列表 */}
          {records.length > 0 ? (
            <View style={styles.recordsList}>
              <Text style={styles.sectionTitle}>
                📖 本月记录 ({records.length})
              </Text>
              {records.map((record, index) => (
                <RecordCard key={record.id} record={record} index={index} />
              ))}
            </View>
          ) : (
            <EmptyState />
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = {
  // Header
  backButton: {
    position: "absolute",
    left: 20,
    top: 56,
    padding: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#111827",
    textAlign: "center",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 16,
  },

  // Month Selector
  monthSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    paddingVertical: 8,
  },
  monthButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: "#F3F4F6",
  },
  monthText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    minWidth: 140,
    textAlign: "center",
  },

  // Stats Card
  statsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 16,
  },
  statItem: {
    alignItems: "center",
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: "#6B7280",
  },

  // Top Occasions
  topOccasions: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  miniTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
    marginBottom: 8,
  },
  occasionTags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  occasionTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  occasionName: {
    fontSize: 13,
    color: "#374151",
    fontWeight: "500",
  },
  occasionCount: {
    fontSize: 11,
    color: "#6B7280",
    fontWeight: "600",
  },

  // Records List
  recordsList: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 12,
  },

  // Record Card
  recordCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  dateLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 12,
  },
  dateText: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "500",
  },
  recordContent: {
    flexDirection: "row",
    gap: 12,
  },
  outfitImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: "#F3F4F6",
  },
  recordInfo: {
    flex: 1,
    gap: 6,
  },
  outfitName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 4,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  infoLabel: {
    fontSize: 12,
  },
  infoText: {
    fontSize: 12,
    color: "#6B7280",
    flex: 1,
  },
  ratingRow: {
    flexDirection: "row",
    gap: 2,
    marginTop: 4,
  },
  notes: {
    fontSize: 12,
    color: "#6B7280",
    fontStyle: "italic",
    marginTop: 4,
    lineHeight: 16,
  },

  // Empty State
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  emptyHint: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 24,
  },
  emptyButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#F59E0B",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  emptyButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },

  // Loading
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#6B7280",
  },
};
