import { useState, useEffect, useCallback, useRef } from "react";
import * as Location from "expo-location";
import AsyncStorage from "@react-native-async-storage/async-storage";

const CACHE_KEY = "weather_cache";
const CACHE_DURATION = 30 * 60 * 1000; // 30分钟缓存

export function useWeather() {
  const [weather, setWeather] = useState(null);
  const [todayForecast, setTodayForecast] = useState(null);
  const [tomorrowForecast, setTomorrowForecast] = useState(null);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [temperatureUnit, setTemperatureUnit] = useState("celsius"); // 🔥 新增：温度单位
  const [unitSymbol, setUnitSymbol] = useState("°C"); // 🔥 新增：温度符号

  // Use ref to prevent re-creation of callback functions
  const isFetchingRef = useRef(false);

  const getCachedWeather = async () => {
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEY);
      if (!cached) return null;

      const { data, timestamp } = JSON.parse(cached);
      const age = Date.now() - timestamp;

      if (age < CACHE_DURATION) {
        return data;
      }

      return null;
    } catch (err) {
      return null;
    }
  };

  const cacheWeather = async (
    weatherData,
    forecastData,
    tomorrowData,
    locationData,
    unit,
    symbol,
  ) => {
    try {
      const cacheData = {
        data: {
          weather: weatherData,
          todayForecast: forecastData,
          tomorrowForecast: tomorrowData,
          location: locationData,
          temperatureUnit: unit, // 🔥 新增：缓存温度单位
          unitSymbol: symbol, // 🔥 新增：缓存温度符号
        },
        timestamp: Date.now(),
      };
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
    } catch (err) {
      // Cache write error - silent fail
    }
  };

  const fetchWeather = useCallback(async () => {
    // Prevent multiple simultaneous fetches
    if (isFetchingRef.current) {
      return;
    }

    try {
      isFetchingRef.current = true;
      setLoading(true);
      setError(null);

      // 1. 检查缓存
      const cached = await getCachedWeather();
      if (cached) {
        setWeather(cached.weather);
        setTodayForecast(cached.todayForecast);
        setTomorrowForecast(cached.tomorrowForecast);
        setLocation(cached.location);
        setTemperatureUnit(cached.temperatureUnit || "celsius");
        setUnitSymbol(cached.unitSymbol || "°C");
        setLoading(false);
        isFetchingRef.current = false;
        return;
      }

      // 2. 请求位置权限
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        const errorMsg = "需要位置权限才能显示天气";
        setError(errorMsg);
        setLocation(null);
        setLoading(false);
        isFetchingRef.current = false;
        return;
      }

      // 3. 获取位置
      const locationData = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
        timeout: 30000,
      });

      const { latitude, longitude } = locationData.coords;
      const locationObj = { latitude, longitude };

      setLocation(locationObj);

      // 4. 并行调用两个天气API
      const baseUrl = process.env.EXPO_PUBLIC_BASE_URL;
      if (!baseUrl) {
        throw new Error(
          "EXPO_PUBLIC_BASE_URL environment variable is not configured. " +
          "Please set it in apps/mobile/.env file."
        );
      }
      console.log("🌤️ [Weather] Base URL:", baseUrl);
      
      const apiUrl = `/api/weather/current?lat=${latitude}&lon=${longitude}`;
      const forecastUrl = `/api/weather/forecast?lat=${latitude}&lon=${longitude}`;

      console.log("🌤️ [Weather] Fetching:", { apiUrl, forecastUrl });

      const [currentResponse, forecastResponse] = await Promise.all([
        fetch(apiUrl),
        fetch(forecastUrl),
      ]);

      if (!currentResponse.ok) {
        const errorData = await currentResponse.json().catch(() => ({}));
        const errorMessage = errorData.error || errorData.details || `天气API错误: ${currentResponse.status}`;
        throw new Error(errorMessage);
      }

      const currentData = await currentResponse.json();

      // 获取温度单位信息
      const unit = currentData.unit || "celsius";
      const symbol = currentData.unit_symbol || "°C";

      setTemperatureUnit(unit);
      setUnitSymbol(symbol);

      // 获取今天和明天的预报数据
      let todayForecastData = null;
      let tomorrowForecastData = null;

      if (forecastResponse.ok) {
        const forecastData = await forecastResponse.json();

        // 找到今天的预报
        const today = new Date().toISOString().split("T")[0];
        todayForecastData = forecastData.forecasts?.find(
          (f) => f.date === today,
        );

        // 找到明天的预报
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowDateStr = tomorrow.toISOString().split("T")[0];
        tomorrowForecastData = forecastData.forecasts?.find(
          (f) => f.date === tomorrowDateStr,
        );
      }

      // 5. 缓存数据
      await cacheWeather(
        currentData,
        todayForecastData,
        tomorrowForecastData,
        locationObj,
        unit,
        symbol,
      );

      setWeather(currentData);
      setTodayForecast(todayForecastData);
      setTomorrowForecast(tomorrowForecastData);
      setLoading(false);
    } catch (err) {
      setError(err.message || "获取天气失败");
      setLocation(null);
      setLoading(false);
    } finally {
      isFetchingRef.current = false;
    }
  }, []); // Empty dependency array - stable function

  useEffect(() => {
    fetchWeather();
  }, [fetchWeather]); // Only depend on fetchWeather which is stable

  return {
    weather,
    todayForecast,
    tomorrowForecast,
    location,
    loading,
    error,
    temperatureUnit, // 🔥 新增：返回温度单位
    unitSymbol, // 🔥 新增：返回温度符号
    refetch: fetchWeather,
  };
}
