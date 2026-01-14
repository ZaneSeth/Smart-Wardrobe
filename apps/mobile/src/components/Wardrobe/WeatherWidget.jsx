import React, { useState, useEffect } from "react";
import { View, Text, ActivityIndicator, TouchableOpacity } from "react-native";
import {
  Cloud,
  Sun,
  CloudRain,
  CloudSnow,
  CloudDrizzle,
} from "lucide-react-native";
import { WeatherDetailModal } from "./WeatherDetailModal";

// 天气图标映射
const getWeatherIcon = (iconCode) => {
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

  return iconMap[iconCode] || { Icon: Cloud, color: "#9CA3AF" };
};

export function WeatherWidget({
  weather,
  todayForecast,
  tomorrowForecast,
  location,
  loading,
  error,
  temperatureUnit = "celsius", // 🔥 新增
  unitSymbol = "°C", // 🔥 新增
}) {
  const [showDetailModal, setShowDetailModal] = useState(false);

  const currentHour = new Date().getHours();
  const isAfter6PM = currentHour >= 18;

  const displayForecast = isAfter6PM ? tomorrowForecast : todayForecast;
  const dateLabel = isAfter6PM ? "明天" : "今天";

  // 🔍 添加调试日志 - 追踪 props 和温度数据
  useEffect(() => {
    console.log("🌤️ [WeatherWidget] Props changed:", {
      hasWeather: !!weather,
      hasTodayForecast: !!todayForecast,
      hasTomorrowForecast: !!tomorrowForecast,
      hasLocation: !!location,
      temperatureUnit,
      unitSymbol,
      loading,
      error,
      currentHour,
      isAfter6PM,
      dateLabel,
      displayForecast,
    });

    // 🔍 详细追踪温度数据
    if (todayForecast) {
      console.log("📅 [WeatherWidget] 今天预报数据:", {
        temp_max: todayForecast.temp_max,
        temp_min: todayForecast.temp_min,
        description: todayForecast.description,
        icon: todayForecast.icon,
        fullData: todayForecast,
      });
    }

    if (tomorrowForecast) {
      console.log("📅 [WeatherWidget] 明天预报数据:", {
        temp_max: tomorrowForecast.temp_max,
        temp_min: tomorrowForecast.temp_min,
        description: tomorrowForecast.description,
        icon: tomorrowForecast.icon,
        fullData: tomorrowForecast,
      });
    }

    if (displayForecast) {
      console.log("✅ [WeatherWidget] 当前显示的预报数据:", {
        dateLabel,
        temp_max: displayForecast.temp_max,
        temp_min: displayForecast.temp_min,
        description: displayForecast.description,
      });
    } else {
      console.warn("⚠️ [WeatherWidget] displayForecast 为空，将显示实时温度");
    }
  }, [
    weather,
    todayForecast,
    tomorrowForecast,
    location,
    loading,
    error,
    temperatureUnit,
    unitSymbol,
    currentHour,
    isAfter6PM,
    dateLabel,
    displayForecast,
  ]);

  // 加载状态
  if (loading) {
    return (
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: "#F0F9FF",
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: "#DBEAFE",
          gap: 8,
        }}
      >
        <ActivityIndicator size="small" color="#3B82F6" />
        <Text style={{ fontSize: 12, color: "#3B82F6", fontWeight: "500" }}>
          获取天气...
        </Text>
      </View>
    );
  }

  // 错误状态
  if (error) {
    console.error("❌ [WeatherWidget] Weather error:", error);
    return (
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: "#FEF2F2",
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: "#FCA5A5",
          gap: 8,
        }}
      >
        <Cloud size={16} color="#EF4444" />
        <Text style={{ fontSize: 11, color: "#DC2626" }}>天气加载失败</Text>
      </View>
    );
  }

  // 无数据状态
  if (!displayForecast && !weather) {
    console.warn("⚠️ [WeatherWidget] No weather data");
    return (
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: "#F9FAFB",
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: "#E5E7EB",
          gap: 8,
        }}
      >
        <Cloud size={16} color="#9CA3AF" />
        <Text style={{ fontSize: 11, color: "#6B7280" }}>暂无天气</Text>
      </View>
    );
  }

  const displayData = displayForecast || weather;
  const { Icon, color } = getWeatherIcon(displayData.icon);

  return (
    <>
      <TouchableOpacity
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 12,
          gap: 8,
        }}
        onPress={() => {
          console.log("👆 [WeatherWidget] 点击天气组件");
          console.log("📍 [WeatherWidget] 当前 location:", location);
          console.log("🌤️ [WeatherWidget] 当前 weather:", weather);

          if (!location) {
            console.error(
              "❌ [WeatherWidget] location 为 null/undefined！无法打开天气预报",
            );
            alert("获取位置失败，无法显示天气预报");
            return;
          }

          setShowDetailModal(true);
        }}
        activeOpacity={0.7}
      >
        <View style={{ alignItems: "flex-end" }}>
          <Text style={{ fontSize: 12, color: "#6B7280", fontWeight: "600" }}>
            {dateLabel}
          </Text>
        </View>

        <View
          style={{
            width: 1,
            height: 24,
            backgroundColor: "#E5E7EB",
          }}
        />

        <Icon size={20} color={color} />

        {/* 🔥 显示最高/最低温 - 使用正确的单位符号 */}
        {displayForecast ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <Text
              style={{
                fontSize: 15,
                fontWeight: "bold",
                color: "#111827",
              }}
            >
              {displayForecast.temp_max}
              {unitSymbol}
            </Text>
            <Text style={{ fontSize: 13, color: "#9CA3AF" }}>/</Text>
            <Text
              style={{
                fontSize: 15,
                fontWeight: "bold",
                color: "#111827",
              }}
            >
              {displayForecast.temp_min}
              {unitSymbol}
            </Text>
          </View>
        ) : (
          <Text
            style={{
              fontSize: 16,
              fontWeight: "bold",
              color: "#111827",
            }}
          >
            {weather.temperature}
            {unitSymbol}
          </Text>
        )}

        <Text
          style={{
            fontSize: 12,
            color: "#6B7280",
            maxWidth: 50,
          }}
          numberOfLines={1}
        >
          {displayData.description}
        </Text>
      </TouchableOpacity>

      <WeatherDetailModal
        visible={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        location={location}
        weather={weather}
        unitSymbol={unitSymbol} // 🔥 新增：传递单位符号
      />
    </>
  );
}
