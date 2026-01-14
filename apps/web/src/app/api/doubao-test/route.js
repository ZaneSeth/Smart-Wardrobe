/**
 * Doubao API Connection Test Endpoint
 * Use this to troubleshoot API connectivity issues
 */

const DOUBAO_API_BASE = "https://ark.cn-beijing.volces.com/api/v3";
const DOUBAO_API_KEY = process.env.DOUBAO_API_KEY;

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const testType = searchParams.get("test") || "basic";

  try {
    // Check if API key is configured
    if (!DOUBAO_API_KEY) {
      return Response.json(
        {
          success: false,
          error: "DOUBAO_API_KEY not configured",
          details: "Please set the DOUBAO_API_KEY environment variable",
          apiKeyStatus: "missing",
        },
        { status: 500 },
      );
    }

    console.log("Testing Doubao API connection...", {
      apiKeyLength: DOUBAO_API_KEY.length,
      apiKeyPrefix: DOUBAO_API_KEY.substring(0, 8) + "...",
      testType,
    });

    const results = {
      success: true,
      timestamp: new Date().toISOString(),
      apiKeyStatus: "configured",
      tests: {},
    };

    // Test 1: Basic API connectivity
    if (testType === "basic" || testType === "all") {
      console.log("Testing basic API connectivity...");
      try {
        const response = await fetch(`${DOUBAO_API_BASE}/models`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${DOUBAO_API_KEY}`,
            "Content-Type": "application/json",
          },
        });

        const responseText = await response.text();

        results.tests.models = {
          status: response.status,
          statusText: response.statusText,
          success: response.ok,
          headers: Object.fromEntries(response.headers.entries()),
          body: responseText.substring(0, 1000), // Truncate for readability
        };

        console.log("Models API test result:", {
          status: response.status,
          ok: response.ok,
          bodyLength: responseText.length,
        });
      } catch (error) {
        results.tests.models = {
          success: false,
          error: error.message,
          type: error.name,
        };
        console.error("Models API test failed:", error);
      }
    }

    // Test 2: Content generation endpoint
    if (testType === "content" || testType === "all") {
      console.log("Testing content generation endpoint...");
      try {
        const testPayload = {
          model: "doubao-seedance-1-0-pro-250528",
          content: [
            {
              type: "text",
              text: "test prompt",
            },
          ],
        };

        const response = await fetch(
          `${DOUBAO_API_BASE}/content_generation/tasks`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${DOUBAO_API_KEY}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(testPayload),
          },
        );

        const responseText = await response.text();

        results.tests.contentGeneration = {
          status: response.status,
          statusText: response.statusText,
          success: response.ok,
          headers: Object.fromEntries(response.headers.entries()),
          body: responseText.substring(0, 1000),
          requestPayload: testPayload,
        };

        console.log("Content generation test result:", {
          status: response.status,
          ok: response.ok,
          bodyLength: responseText.length,
        });
      } catch (error) {
        results.tests.contentGeneration = {
          success: false,
          error: error.message,
          type: error.name,
        };
        console.error("Content generation test failed:", error);
      }
    }

    // Test 3: Alternative endpoints
    if (testType === "endpoints" || testType === "all") {
      const alternativeEndpoints = [
        "/models",
        "/chat/completions",
        "/content_generation/models",
        "/v1/models",
      ];

      results.tests.endpoints = {};

      for (const endpoint of alternativeEndpoints) {
        try {
          const response = await fetch(`${DOUBAO_API_BASE}${endpoint}`, {
            method: "GET",
            headers: {
              Authorization: `Bearer ${DOUBAO_API_KEY}`,
              "Content-Type": "application/json",
            },
          });

          const responseText = await response.text();

          results.tests.endpoints[endpoint] = {
            status: response.status,
            success: response.ok,
            bodyPreview: responseText.substring(0, 200),
          };
        } catch (error) {
          results.tests.endpoints[endpoint] = {
            success: false,
            error: error.message,
          };
        }
      }
    }

    return Response.json(results);
  } catch (error) {
    console.error("Doubao test endpoint error:", error);
    return Response.json(
      {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString(),
        apiKeyStatus: DOUBAO_API_KEY ? "configured" : "missing",
      },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { endpoint, method = "GET", payload } = body;

    if (!DOUBAO_API_KEY) {
      return Response.json(
        {
          success: false,
          error: "DOUBAO_API_KEY not configured",
        },
        { status: 500 },
      );
    }

    console.log("Custom API test:", { endpoint, method });

    const response = await fetch(`${DOUBAO_API_BASE}${endpoint}`, {
      method,
      headers: {
        Authorization: `Bearer ${DOUBAO_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: payload ? JSON.stringify(payload) : undefined,
    });

    const responseText = await response.text();

    return Response.json({
      success: true,
      test: {
        endpoint,
        method,
        status: response.status,
        statusText: response.statusText,
        success: response.ok,
        headers: Object.fromEntries(response.headers.entries()),
        body: responseText,
      },
    });
  } catch (error) {
    return Response.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 },
    );
  }
}
