// 使用华氏度的国家列表
const FAHRENHEIT_COUNTRIES = [
  "US", // 美国
  "BS", // 巴哈马
  "BZ", // 伯利兹
  "KY", // 开曼群岛
  "PW", // 帕劳
  "FM", // 密克罗尼西亚
  "MH", // 马绍尔群岛
];

// 根据坐标获取国家代码
async function getCountryCode(lat, lon, apiKey) {
  try {
    const response = await fetch(
      `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${apiKey}`,
    );

    if (!response.ok) {
      console.warn("⚠️ [Forecast API] 反向地理编码失败，使用默认公制");
      return null;
    }

    const data = await response.json();
    const countryCode = data[0]?.country;

    console.log("🌍 [Forecast API] 检测到国家:", countryCode);
    return countryCode;
  } catch (error) {
    console.warn("⚠️ [Forecast API] 获取国家代码失败:", error.message);
    return null;
  }
}

// 判断应该使用的温度单位
function getTemperatureUnit(countryCode) {
  if (!countryCode) {
    return { units: "metric", symbol: "°C", unitName: "celsius" };
  }

  const useFahrenheit = FAHRENHEIT_COUNTRIES.includes(countryCode);

  if (useFahrenheit) {
    console.log("🌡️ [Forecast API] 使用华氏度 (°F)");
    return { units: "imperial", symbol: "°F", unitName: "fahrenheit" };
  } else {
    console.log("🌡️ [Forecast API] 使用摄氏度 (°C)");
    return { units: "metric", symbol: "°C", unitName: "celsius" };
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const lat = searchParams.get("lat");
    const lon = searchParams.get("lon");

    console.log("🌤️ [Forecast API] 收到请求 - lat:", lat, "lon:", lon);

    if (!lat || !lon) {
      console.error("❌ [Forecast API] 缺少位置参数");
      return Response.json({ error: "缺少位置参数" }, { status: 400 });
    }

    const apiKey = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;

    if (!apiKey) {
      console.error("❌ [Forecast API] API key not configured");
      return Response.json(
        { error: "API key not configured" },
        { status: 500 },
      );
    }

    console.log("✅ [Forecast API] API Key 已配置");

    // 🔥 获取国家代码并决定温度单位
    const countryCode = await getCountryCode(lat, lon, apiKey);
    const { units, symbol, unitName } = getTemperatureUnit(countryCode);

    console.log("📍 [Forecast API] 位置信息:", {
      lat,
      lon,
      countryCode,
      units,
    });

    // 获取未来8天的天气预报（每3小时一次）
    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=${units}&lang=zh_cn&appid=${apiKey}`;
    console.log(
      "📡 [Forecast API] 请求 OpenWeather URL:",
      url.replace(apiKey, "***"),
    );

    const response = await fetch(url);
    console.log(
      "📨 [Forecast API] OpenWeather 响应状态:",
      response.status,
      response.statusText,
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ [Forecast API] OpenWeather API error:", {
        status: response.status,
        statusText: response.statusText,
        error: errorText,
      });
      
      // 解析错误信息
      let errorDetails = `HTTP ${response.status}`;
      try {
        const errorData = JSON.parse(errorText);
        if (errorData.message) {
          errorDetails = errorData.message;
        }
      } catch (e) {
        errorDetails = errorText || errorDetails;
      }
      
      throw new Error(`Weather API error: ${response.status} - ${errorDetails}`);
    }

    const data = await response.json();
    console.log("📦 [Forecast API] OpenWeather 原始数据:");
    console.log("  - city:", data.city?.name);
    console.log("  - list length:", data.list?.length);
    console.log("  - list 第一条:", data.list?.[0]);
    console.log(
      "  - list 数据类型:",
      typeof data.list,
      Array.isArray(data.list),
    );

    // 检查 list 是否有效
    if (!data.list || !Array.isArray(data.list) || data.list.length === 0) {
      console.error("❌ [Forecast API] data.list 无效:", data.list);
      return Response.json(
        {
          error: "OpenWeather API 返回的数据无效",
          details: "data.list 是空的或不是数组",
          raw_data: data,
        },
        { status: 500 },
      );
    }

    // 处理预报数据，按天分组
    console.log("🔄 [Forecast API] 开始处理预报数据...");
    const dailyForecasts = processForecastData(data.list);
    console.log(
      "✅ [Forecast API] 处理完成，forecasts 数组长度:",
      dailyForecasts.length,
    );
    console.log("📋 [Forecast API] 第一条预报:", dailyForecasts[0]);

    const result = {
      city: data.city.name,
      country: countryCode,
      unit: unitName, // 'celsius' 或 'fahrenheit'
      unit_symbol: symbol, // '°C' 或 '°F'
      forecasts: dailyForecasts,
    };

    console.log("🎉 [Forecast API] 最终返回数据:");
    console.log("  - city:", result.city);
    console.log("  - country:", result.country);
    console.log("  - unit:", result.unit);
    console.log("  - forecasts count:", result.forecasts.length);

    return Response.json(result);
  } catch (error) {
    console.error("❌ [Forecast API] 捕获错误:", error);
    console.error("❌ [Forecast API] 错误堆栈:", error.stack);
    return Response.json(
      { error: "获取天气预报失败", details: error.message },
      { status: 500 },
    );
  }
}

// 处理预报数据，按天分组并取每天的代表性数据
function processForecastData(list) {
  console.log(
    "🔧 [processForecastData] 开始处理，输入 list 长度:",
    list.length,
  );

  const dailyData = {};

  list.forEach((item, index) => {
    const date = new Date(item.dt * 1000);
    const dateKey = date.toISOString().split("T")[0]; // YYYY-MM-DD

    if (index < 3) {
      console.log(
        `  [${index}] dt:${item.dt} -> date:${date.toISOString()} -> key:${dateKey}`,
      );
    }

    if (!dailyData[dateKey]) {
      dailyData[dateKey] = {
        date: dateKey,
        temps: [],
        descriptions: [],
        icons: [],
        humidity: [],
        wind: [],
      };
    }

    dailyData[dateKey].temps.push(item.main.temp);
    dailyData[dateKey].descriptions.push(item.weather[0].description);
    dailyData[dateKey].icons.push(item.weather[0].icon);
    dailyData[dateKey].humidity.push(item.main.humidity);
    dailyData[dateKey].wind.push(item.wind.speed);
  });

  console.log(
    "📅 [processForecastData] 分组后的日期数:",
    Object.keys(dailyData).length,
  );
  console.log(
    "📅 [processForecastData] 分组的日期列表:",
    Object.keys(dailyData),
  );

  // 转换为数组并计算每天的平均值/代表值
  const forecasts = Object.values(dailyData).map((day) => {
    const avgTemp = Math.round(
      day.temps.reduce((a, b) => a + b, 0) / day.temps.length,
    );
    const maxTemp = Math.round(Math.max(...day.temps));
    const minTemp = Math.round(Math.min(...day.temps));

    // 找到出现最多的天气描述和图标
    const mostCommonDescription = getMostCommon(day.descriptions);
    const mostCommonIcon = getMostCommon(day.icons);

    return {
      date: day.date,
      temp_avg: avgTemp,
      temp_max: maxTemp,
      temp_min: minTemp,
      description: mostCommonDescription,
      icon: mostCommonIcon,
      humidity: Math.round(
        day.humidity.reduce((a, b) => a + b, 0) / day.humidity.length,
      ),
      wind_speed: (
        day.wind.reduce((a, b) => a + b, 0) / day.wind.length
      ).toFixed(1),
    };
  });

  console.log(
    "🎯 [processForecastData] 转换后的 forecasts 数量:",
    forecasts.length,
  );

  const result = forecasts.slice(0, 8);
  console.log("✂️ [processForecastData] 截取前8条后的数量:", result.length);

  return result;
}

// 辅助函数：找到数组中出现最多的元素
function getMostCommon(arr) {
  const counts = {};
  arr.forEach((item) => {
    counts[item] = (counts[item] || 0) + 1;
  });
  return Object.keys(counts).reduce((a, b) => (counts[a] > counts[b] ? a : b));
}
