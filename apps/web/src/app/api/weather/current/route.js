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
      console.warn("⚠️ [Weather API] 反向地理编码失败，使用默认公制");
      return null;
    }

    const data = await response.json();
    const countryCode = data[0]?.country;

    console.log("🌍 [Weather API] 检测到国家:", countryCode);
    return countryCode;
  } catch (error) {
    console.warn("⚠️ [Weather API] 获取国家代码失败:", error.message);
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
    console.log("🌡️ [Weather API] 使用华氏度 (°F)");
    return { units: "imperial", symbol: "°F", unitName: "fahrenheit" };
  } else {
    console.log("🌡️ [Weather API] 使用摄氏度 (°C)");
    return { units: "metric", symbol: "°C", unitName: "celsius" };
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const lat = searchParams.get("lat");
    const lon = searchParams.get("lon");

    if (!lat || !lon) {
      return Response.json({ error: "缺少位置参数" }, { status: 400 });
    }

    const apiKey = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;

    if (!apiKey) {
      console.error("❌ OpenWeatherMap API key not configured");
      return Response.json(
        { error: "API key not configured" },
        { status: 500 },
      );
    }

    // 🔥 获取国家代码并决定温度单位
    const countryCode = await getCountryCode(lat, lon, apiKey);
    const { units, symbol, unitName } = getTemperatureUnit(countryCode);

    console.log("📍 [Weather API] 位置信息:", { lat, lon, countryCode, units });

    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=${units}&lang=zh_cn&appid=${apiKey}`,
    );

    if (!response.ok) {
      throw new Error(`Weather API error: ${response.status}`);
    }

    const data = await response.json();

    return Response.json({
      temperature: Math.round(data.main.temp),
      feels_like: Math.round(data.main.feels_like),
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      humidity: data.main.humidity,
      wind_speed: data.wind.speed,
      city: data.name,
      country: countryCode,
      unit: unitName, // 'celsius' 或 'fahrenheit'
      unit_symbol: symbol, // '°C' 或 '°F'
    });
  } catch (error) {
    console.error("❌ Error fetching weather:", error);
    return Response.json(
      { error: "获取天气失败", details: error.message },
      { status: 500 },
    );
  }
}
