/**
 * 自动修复 Supabase Storage 权限策略
 */

export async function POST(request) {
  try {
    console.log("🔧 Starting automatic Supabase Storage policy fix...");

    const SUPABASE_URL =
      process.env.SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL;
    const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
      return Response.json(
        {
          success: false,
          error: "Missing Supabase configuration",
          details: {
            hasUrl: !!SUPABASE_URL,
            hasServiceKey: !!SUPABASE_SERVICE_KEY,
          },
        },
        { status: 400 },
      );
    }

    // 1. 确保存储桶存在
    console.log("📁 Ensuring clothing-images bucket exists...");

    const createBucketResponse = await fetch(
      `${SUPABASE_URL}/storage/v1/bucket`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
          apikey: SUPABASE_SERVICE_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: "clothing-images",
          name: "clothing-images",
          public: true,
        }),
      },
    );

    let bucketCreated = false;
    if (createBucketResponse.ok) {
      bucketCreated = true;
      console.log("✅ Bucket created successfully");
    } else {
      const error = await createBucketResponse.text();
      if (error.includes("already exists") || error.includes("duplicate")) {
        console.log("ℹ️ Bucket already exists");

        // 更新为公开
        const updateBucketResponse = await fetch(
          `${SUPABASE_URL}/storage/v1/bucket/clothing-images`,
          {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
              apikey: SUPABASE_SERVICE_KEY,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              public: true,
            }),
          },
        );

        if (updateBucketResponse.ok) {
          console.log("✅ Bucket updated to public");
        } else {
          console.log("⚠️ Could not update bucket to public, but continuing...");
        }
      } else {
        console.error("❌ Unexpected error creating bucket:", error);
      }
    }

    // 2. 创建 RLS 策略 - 使用更直接的方法
    console.log("🔐 Creating RLS policies...");

    const policyResults = [];

    // 使用SQL Editor API或者REST API的方式
    const policySqlStatements = [
      {
        name: "Allow public uploads",
        sql: "CREATE POLICY IF NOT EXISTS \"Allow public uploads\" ON storage.objects FOR INSERT TO public WITH CHECK (bucket_id = 'clothing-images');",
      },
      {
        name: "Allow public reads",
        sql: "CREATE POLICY IF NOT EXISTS \"Allow public reads\" ON storage.objects FOR SELECT TO public USING (bucket_id = 'clothing-images');",
      },
      {
        name: "Allow public deletes",
        sql: "CREATE POLICY IF NOT EXISTS \"Allow public deletes\" ON storage.objects FOR DELETE TO public USING (bucket_id = 'clothing-images');",
      },
      {
        name: "Allow public updates",
        sql: "CREATE POLICY IF NOT EXISTS \"Allow public updates\" ON storage.objects FOR UPDATE TO public USING (bucket_id = 'clothing-images');",
      },
    ];

    // 尝试使用多种方法来执行SQL
    for (const policy of policySqlStatements) {
      console.log(`📝 Creating policy: ${policy.name}`);

      let policyCreated = false;
      let lastError = null;

      // 方法1: 使用sql-editor API
      try {
        const editorResponse = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
            apikey: SUPABASE_SERVICE_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            sql: policy.sql,
          }),
        });

        if (editorResponse.ok) {
          console.log(`✅ Policy "${policy.name}" created via editor API`);
          policyResults.push({
            name: policy.name,
            status: "created",
            method: "editor-api",
          });
          policyCreated = true;
        } else {
          const errorText = await editorResponse.text();
          console.log(`⚠️ Editor API failed for "${policy.name}":`, errorText);
          lastError = errorText;
        }
      } catch (error) {
        console.log(`⚠️ Editor API error for "${policy.name}":`, error.message);
        lastError = error.message;
      }

      // 方法2: 如果第一种方法失败，尝试使用不同的API
      if (!policyCreated) {
        try {
          const queryResponse = await fetch(
            `${SUPABASE_URL}/rest/v1/rpc/query`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
                apikey: SUPABASE_SERVICE_KEY,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                query: policy.sql,
              }),
            },
          );

          if (queryResponse.ok) {
            console.log(`✅ Policy "${policy.name}" created via query API`);
            policyResults.push({
              name: policy.name,
              status: "created",
              method: "query-api",
            });
            policyCreated = true;
          } else {
            const errorText = await queryResponse.text();
            console.log(`⚠️ Query API failed for "${policy.name}":`, errorText);
            lastError = errorText;
          }
        } catch (error) {
          console.log(`⚠️ Query API error for "${policy.name}":`, error.message);
          lastError = error.message;
        }
      }

      // 如果所有方法都失败，记录失败状态
      if (!policyCreated) {
        console.error(`❌ All methods failed for policy "${policy.name}"`);

        // 检查是否是策略已存在的错误
        if (
          lastError &&
          (lastError.includes("already exists") ||
            lastError.includes("duplicate"))
        ) {
          policyResults.push({
            name: policy.name,
            status: "exists",
            method: "manual-check",
          });
        } else {
          policyResults.push({
            name: policy.name,
            status: "failed",
            error: lastError,
            method: "none",
          });
        }
      }
    }

    // 3. 测试上传权限
    console.log("🧪 Testing upload permissions...");

    const testBase64 =
      "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwA/wAA";
    const testFileName = `policy_test_${Date.now()}.jpg`;

    const testBuffer = Buffer.from(testBase64.split(",")[1], "base64");

    let uploadTestResult;
    try {
      const uploadResponse = await fetch(
        `${SUPABASE_URL}/storage/v1/object/clothing-images/test/${testFileName}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
            apikey: SUPABASE_SERVICE_KEY,
            "Content-Type": "image/jpeg",
          },
          body: testBuffer,
        },
      );

      if (uploadResponse.ok) {
        console.log("✅ Upload test successful");
        uploadTestResult = { success: true };

        // 清理测试文件
        try {
          await fetch(
            `${SUPABASE_URL}/storage/v1/object/clothing-images/test/${testFileName}`,
            {
              method: "DELETE",
              headers: {
                Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
                apikey: SUPABASE_SERVICE_KEY,
              },
            },
          );
          console.log("🗑️ Test file cleaned up");
        } catch (e) {
          console.log("⚠️ Could not clean up test file, but upload test passed");
        }
      } else {
        const errorText = await uploadResponse.text();
        console.error("❌ Upload test failed:", errorText);
        uploadTestResult = { success: false, error: errorText };
      }
    } catch (error) {
      console.error("❌ Upload test error:", error);
      uploadTestResult = { success: false, error: error.message };
    }

    return Response.json({
      success: true,
      message: "Storage policy fix completed",
      results: {
        bucket_created: bucketCreated,
        policies: policyResults,
        upload_test: uploadTestResult,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ Storage policy fix error:", error);

    return Response.json(
      {
        success: false,
        error: "Failed to fix storage policies",
        details: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}

export async function GET() {
  return Response.json({
    description: "Automatic Supabase Storage policy fix",
    methods: ["POST"],
    actions: [
      "Create clothing-images bucket (if not exists)",
      "Set bucket to public",
      "Create RLS policies for uploads, reads, and deletes",
      "Test upload permissions",
    ],
    usage: "POST to this endpoint to automatically fix storage permissions",
  });
}
