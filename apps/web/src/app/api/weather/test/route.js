// 天气 API 测试端点
export async function GET() {
  try {
    const apiKey = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;

    if (!apiKey) {
      return Response.json(
        {
          status: "error",
          message: "API key not configured",
          details: "NEXT_PUBLIC_OPENWEATHER_API_KEY is missing",
        },
        { status: 500 }
      );
    }

    // 测试 API key 是否有效（使用北京坐标）
    const testUrl = `https://api.openweathermap.org/data/2.5/weather?lat=39.9042&lon=116.4074&units=metric&lang=zh_cn&appid=${apiKey}`;
    
    const response = await fetch(testUrl);
    
    if (!response.ok) {
      const errorText = await response.text();
      return Response.json(
        {
          status: "error",
          message: "OpenWeatherMap API call failed",
          details: {
            status: response.status,
            statusText: response.statusText,
            error: errorText,
          },
        },
        { status: 500 }
      );
    }

    const data = await response.json();

    return Response.json({
      status: "success",
      message: "Weather API is working",
      apiKey: {
        configured: true,
        length: apiKey.length,
        prefix: apiKey.substring(0, 4) + "***",
      },
      testResponse: {
        city: data.name,
        temperature: data.main.temp,
        description: data.weather[0].description,
      },
    });
  } catch (error) {
    return Response.json(
      {
        status: "error",
        message: "Test failed",
        details: error.message,
        stack: error.stack,
      },
      { status: 500 }
    );
  }
}
