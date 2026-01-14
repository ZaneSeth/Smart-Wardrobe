import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { X, MapPin, Droplets, Wind } from "lucide-react-native";
import {
  Cloud,
  Sun,
  CloudRain,
  CloudSnow,
  CloudDrizzle,
} from "lucide-react-native";

// 天气图标映射
const getWeatherIcon = (iconCode, size = 20) => {
  const iconMap = {
    "01d": { Icon: Sun, color: "#F59E0B" },
    "01n": { Icon: Sun, color: "#9CA3AF" },
    "02d": { Icon: Cloud, color: "#60A5FA" },
    "02n": { Icon: Cloud, color: "#9CA3AF" },
    "03d": { Icon: Cloud, color: "#9CA3AF" },
    "03n": { Icon: Cloud, color: "#6B7280" },
    "04d": { Icon: Cloud, color: "#6B7280" },
    "04n": { Icon: Cloud, color: "#4B5563" },
    "09d": { Icon: CloudDrizzle, color: "#60A5FA" },
    "09n": { Icon: CloudDrizzle, color: "#60A5FA" },
    "10d": { Icon: CloudRain, color: "#3B82F6" },
    "10n": { Icon: CloudRain, color: "#3B82F6" },
    "11d": { Icon: CloudRain, color: "#6366F1" },
    "11n": { Icon: CloudRain, color: "#6366F1" },
    "13d": { Icon: CloudSnow, color: "#60A5FA" },
    "13n": { Icon: CloudSnow, color: "#60A5FA" },
  };

  const { Icon, color } = iconMap[iconCode] || {
    Icon: Cloud,
    color: "#9CA3AF",
  };
  return <Icon size={size} color={color} />;
};

// 格式化日期
const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const dateKey = date.toISOString().split("T")[0];
  const todayKey = today.toISOString().split("T")[0];
  const tomorrowKey = tomorrow.toISOString().split("T")[0];

  if (dateKey === todayKey) return "今天";
  if (dateKey === tomorrowKey) return "明天";

  const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  return `${date.getMonth() + 1}/${date.getDate()} ${weekdays[date.getDay()]}`;
};

export function WeatherDetailModal({
  visible,
  onClose,
  location,
  weather,
  unitSymbol = "°C",
}) {
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Extract stable values to prevent infinite loops
  const latitude = location?.latitude;
  const longitude = location?.longitude;

  // Use ref to prevent duplicate fetches
  const isFetchingRef = useRef(false);

  useEffect(() => {
    if (!visible) {
      // Only clear error when modal closes
      if (error) {
        setError(null);
      }
      return;
    }

    if (!latitude || !longitude) {
      return;
    }

    // Prevent duplicate fetches
    if (isFetchingRef.current) {
      console.log("🔄 [WeatherDetailModal] 正在获取中，跳过重复请求");
      return;
    }

    console.log("🌤️ [WeatherDetailModal] Modal 打开");

    isFetchingRef.current = true;
    setLoading(true);
    setError(null);
    setForecast(null);

    const fetchWeatherData = async () => {
      try {
        // 获取预报数据
        const forecastRes = await fetch(
          `/api/weather/forecast?lat=${latitude}&lon=${longitude}`,
        );

        console.log("📨 [WeatherDetailModal] 预报响应:", forecastRes.status);

        if (!forecastRes.ok) {
          throw new Error(`API错误: ${forecastRes.status}`);
        }

        const forecastData = await forecastRes.json();
        console.log("📦 [WeatherDetailModal] 预报数据:", forecastData);

        setForecast(forecastData);
        setLoading(false);
      } catch (err) {
        console.error("❌ [WeatherDetailModal] 失败:", err.message);
        setError(err.message);
        setLoading(false);
      } finally {
        isFetchingRef.current = false;
      }
    };

    fetchWeatherData();
  }, [visible, latitude, longitude]);

  const forecastList = forecast?.forecasts || [];
  const hasData = forecastList.length > 0;
  const displayUnitSymbol = forecast?.unit_symbol || unitSymbol; // 🔥 使用API返回的单位符号

  console.log("🎨 [WeatherDetailModal] 渲染:", {
    loading,
    error,
    hasData,
    count: forecastList.length,
    unitSymbol: displayUnitSymbol, // 🔥 新增
  });

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          justifyContent: "flex-end",
        }}
      >
        <TouchableOpacity
          style={{ flex: 1 }}
          activeOpacity={1}
          onPress={onClose}
        />

        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            paddingTop: 20,
            maxHeight: "85%",
            height: "70%",
          }}
        >
          {/* Header */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: 20,
              paddingBottom: 16,
              borderBottomWidth: 1,
              borderBottomColor: "#E5E7EB",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <MapPin size={20} color="#6B7280" />
              <View style={{ marginLeft: 8 }}>
                <Text
                  style={{
                    fontSize: 18,
                    fontWeight: "bold",
                    color: "#111827",
                  }}
                >
                  {forecast?.city || "天气预报"}
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    color: "#6B7280",
                    marginTop: 2,
                  }}
                >
                  未来{forecastList.length || 0}天预报
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={onClose}
              style={{
                backgroundColor: "#F3F4F6",
                padding: 8,
                borderRadius: 20,
              }}
            >
              <X size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* Content */}
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 16,
              paddingBottom: 40,
            }}
            showsVerticalScrollIndicator={true}
            nestedScrollEnabled={false}
            bounces={true}
          >
            {/* 加载状态 */}
            {loading && (
              <View style={{ paddingVertical: 60, alignItems: "center" }}>
                <ActivityIndicator size="large" color="#3B82F6" />
                <Text style={{ fontSize: 14, color: "#6B7280", marginTop: 16 }}>
                  正在加载天气预报...
                </Text>
                <Text style={{ fontSize: 12, color: "#9CA3AF", marginTop: 8 }}>
                  {location
                    ? `位置: ${location.latitude?.toFixed(2)}, ${location.longitude?.toFixed(2)}`
                    : "等待位置信息"}
                </Text>
              </View>
            )}

            {/* 错误状态 */}
            {!loading && error && (
              <View style={{ paddingVertical: 60, alignItems: "center" }}>
                <Cloud size={48} color="#DC2626" />
                <Text style={{ fontSize: 14, color: "#DC2626", marginTop: 12 }}>
                  {error}
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    color: "#9CA3AF",
                    marginTop: 8,
                    textAlign: "center",
                    paddingHorizontal: 20,
                  }}
                >
                  {location
                    ? `位置: ${location.latitude?.toFixed(2)}, ${location.longitude?.toFixed(2)}`
                    : "位置信息缺失"}
                </Text>
              </View>
            )}

            {/* 成功状态 - 显示数据 */}
            {!loading && !error && hasData && (
              <View>
                {forecastList.map((day, index) => {
                  return (
                    <View
                      key={`forecast-${day.date || index}`}
                      style={{
                        backgroundColor: "#F9FAFB",
                        borderRadius: 16,
                        padding: 16,
                        borderWidth: 1,
                        borderColor: "#E5E7EB",
                        marginBottom: 12,
                      }}
                    >
                      {/* 第一行：日期、天气、最高/最低温 */}
                      <View
                        style={{
                          flexDirection: "row",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: 12,
                        }}
                      >
                        {/* 左侧：日期 */}
                        <View style={{ flex: 1 }}>
                          <Text
                            style={{
                              fontSize: 16,
                              fontWeight: "bold",
                              color: "#111827",
                            }}
                          >
                            {formatDate(day.date)}
                          </Text>
                        </View>

                        {/* 中间：天气图标和描述 */}
                        <View
                          style={{
                            flex: 1.2,
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 6,
                          }}
                        >
                          {getWeatherIcon(day.icon, 24)}
                          <Text
                            style={{
                              fontSize: 13,
                              color: "#6B7280",
                            }}
                            numberOfLines={1}
                          >
                            {day.description}
                          </Text>
                        </View>

                        {/* 右侧：使用正确的单位符号 */}
                        <View
                          style={{
                            flex: 1,
                            alignItems: "flex-end",
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 15,
                              fontWeight: "600",
                              color: "#111827",
                            }}
                          >
                            {day.temp_max}
                            {displayUnitSymbol} / {day.temp_min}
                            {displayUnitSymbol}
                          </Text>
                        </View>
                      </View>

                      {/* 第二行：详细信息 */}
                      <View
                        style={{
                          flexDirection: "row",
                          paddingTop: 12,
                          borderTopWidth: 1,
                          borderTopColor: "#E5E7EB",
                          gap: 24,
                          justifyContent: "center",
                        }}
                      >
                        <View style={{ alignItems: "center" }}>
                          <Text
                            style={{
                              fontSize: 11,
                              color: "#9CA3AF",
                              marginBottom: 4,
                            }}
                          >
                            湿度
                          </Text>
                          <View
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              gap: 4,
                            }}
                          >
                            <Droplets size={14} color="#3B82F6" />
                            <Text
                              style={{
                                fontSize: 13,
                                fontWeight: "600",
                                color: "#111827",
                              }}
                            >
                              {day.humidity}%
                            </Text>
                          </View>
                        </View>

                        <View style={{ alignItems: "center" }}>
                          <Text
                            style={{
                              fontSize: 11,
                              color: "#9CA3AF",
                              marginBottom: 4,
                            }}
                          >
                            风速
                          </Text>
                          <View
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              gap: 4,
                            }}
                          >
                            <Wind size={14} color="#10B981" />
                            <Text
                              style={{
                                fontSize: 13,
                                fontWeight: "600",
                                color: "#111827",
                              }}
                            >
                              {day.wind_speed}m/s
                            </Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}

            {/* 无数据状态 */}
            {!loading && !error && !hasData && (
              <View style={{ paddingVertical: 60, alignItems: "center" }}>
                <Cloud size={48} color="#D1D5DB" />
                <Text style={{ fontSize: 14, color: "#6B7280", marginTop: 12 }}>
                  暂无预报数据
                </Text>
                <Text style={{ fontSize: 12, color: "#9CA3AF", marginTop: 8 }}>
                  {location
                    ? `位置: ${location.latitude?.toFixed(2)}, ${location.longitude?.toFixed(2)}`
                    : "位置信息缺失"}
                </Text>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
