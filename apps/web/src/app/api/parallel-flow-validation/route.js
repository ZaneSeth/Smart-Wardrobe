/**
 * 🔬 并行流程技术验证API
 *
 * 验证4个核心技术点：
 * 1. Replicate返回格式（HTTP URL - 已确认）
 * 2. GPT-4o-mini并行调用性能
 * 3. Replicate + GPT并行执行效率
 * 4. 完整流程的实际表现
 *
 * 最新流程：
 * 步骤1: 📤 上传压缩后图
 *    ↓
 * 步骤2: 🤖 Replicate抠图（返回HTTP URL）
 *    ↓
 *    ├─→ 步骤3A: 🎨 Skia添加背景  ┐
 *    │                            ├→ 并行执行
 *    └─→ 步骤3B: 🧠 GPT分析      ┘
 */

import { uploadBuffer } from "@/app/api/utils/supabase-storage.js";

/**
 * 🔑 Simple test to check if Replicate API token works
 */
async function testReplicateTokenSimple() {
  try {
    // Test if Replicate token works
    const testResponse = await fetch("https://api.replicate.com/v1/models", {
      headers: {
        Authorization: `Token ${process.env.REPLICATE_API_TOKEN}`,
      },
    });
    console.log("Replicate API accessible:", testResponse.ok);

    return {
      success: testResponse.ok,
      status: testResponse.status,
      accessible: testResponse.ok,
    };
  } catch (error) {
    console.error("Replicate token test failed:", error);
    return {
      success: false,
      error: error.message,
      accessible: false,
    };
  }
}

/**
 * 🔑 测试Replicate API Token是否有效
 */
async function testReplicateToken() {
  const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN;

  console.log("🔍 检查 Token 配置...");
  console.log("  Token 是否存在:", !!REPLICATE_API_TOKEN);
  console.log("  Token 长度:", REPLICATE_API_TOKEN?.length || 0);
  console.log("  Token 前缀:", REPLICATE_API_TOKEN?.substring(0, 10) + "...");

  if (!REPLICATE_API_TOKEN) {
    return {
      valid: false,
      error: "REPLICATE_API_TOKEN 环境变量未设置",
      configured: false,
    };
  }

  try {
    console.log("🚀 测试 Replicate API 连接...");
    const testResponse = await fetch("https://api.replicate.com/v1/models", {
      headers: {
        Authorization: `Token ${REPLICATE_API_TOKEN}`,
        "Content-Type": "application/json",
      },
    });

    console.log("📊 API 响应状态:", testResponse.status);

    if (!testResponse.ok) {
      const errorText = await testResponse.text();
      console.error("❌ API 响应错误:", errorText);

      return {
        valid: false,
        error: `Replicate API 返回错误: ${testResponse.status}`,
        status: testResponse.status,
        details: errorText,
        configured: true,
      };
    }

    const data = await testResponse.json();
    console.log("✅ Replicate API 连接成功!");
    console.log("📋 返回数据样本:", data?.results?.slice(0, 2));

    return {
      valid: true,
      configured: true,
      status: testResponse.status,
      message: "Replicate API Token 有效",
      models_count: data?.results?.length || 0,
    };
  } catch (error) {
    console.error("❌ Token 测试失败:", error);
    return {
      valid: false,
      configured: true,
      error: error.message,
      details: error.stack,
    };
  }
}

export async function POST(request) {
  try {
    const { image_url, test_type = "full" } = await request.json();

    if (!image_url) {
      return Response.json({ error: "image_url is required" }, { status: 400 });
    }

    console.log("\n🔬 ========== 并行流程技术验证 ==========");
    console.log("📋 测试类型:", test_type);
    console.log("📷 图片来源:", image_url.substring(0, 50) + "...");

    // 🔑 Step 0: 首先验证 Replicate API Token
    console.log("\n🔑 步骤0: 验证 Replicate API Token...");
    const tokenValidation = await testReplicateToken();

    // ⚠️ 修改：Token 验证失败时记录警告，继续执行其他测试
    if (!tokenValidation.valid) {
      console.warn(
        "⚠️ Token验证失败，将跳过依赖Replicate的测试:",
        tokenValidation,
      );
      console.warn("⚠️ 继续执行不依赖Replicate的测试（如GPT并行测试）...");
    } else {
      console.log("✅ Token验证通过!");
    }

    const validationResults = {
      test_type,
      timestamp: new Date().toISOString(),
      token_validation: tokenValidation,
      tests: {},
    };

    // 步骤1: 压缩图片并上传（如果是data URI）
    let httpUrl = image_url;
    if (image_url.startsWith("data:image/")) {
      console.log("\n📤 步骤1: 压缩图片并上传...");
      const uploadStartTime = Date.now();

      try {
        httpUrl = await compressAndUploadImage(image_url);
        validationResults.preparation = {
          compressed_and_uploaded: true,
          upload_time: Date.now() - uploadStartTime,
          http_url: httpUrl,
        };
        console.log("✅ 压缩上传完成:", httpUrl.substring(0, 60) + "...");
      } catch (uploadError) {
        console.error("❌ 上传失败，使用原始URL:", uploadError.message);
        validationResults.preparation = {
          compressed_and_uploaded: false,
          error: uploadError.message,
          using_original_url: true,
        };
      }
    }

    // 验证1: Replicate返回格式（需要Token）
    if (test_type === "full" || test_type === "replicate_format") {
      console.log("\n🧪 验证1: Replicate返回格式测试...");
      if (!tokenValidation.valid) {
        console.log("⚠️ 跳过测试：Replicate Token 无效");
        validationResults.tests.replicate_format = {
          test_name: "Replicate返回格式验证",
          success: false,
          skipped: true,
          reason: "Replicate Token 验证失败",
          token_error: tokenValidation.error,
        };
      } else {
        validationResults.tests.replicate_format =
          await testReplicateFormat(httpUrl);
      }
    }

    // 验证2: GPT-4o-mini并行调用（不需要Replicate Token）
    if (test_type === "full" || test_type === "gpt_parallel") {
      console.log("\n🧪 验证2: GPT-4o-mini并行调用测试...");
      try {
        validationResults.tests.gpt_parallel =
          await testGptParallelCalls(httpUrl);
      } catch (error) {
        console.error("❌ GPT并行测试失败:", error);
        validationResults.tests.gpt_parallel = {
          test_name: "GPT-4o-mini并行调用验证",
          success: false,
          error: error.message,
        };
      }
    }

    // 验证3: Replicate + GPT并行执行（需要Token）
    if (test_type === "full" || test_type === "combined_parallel") {
      console.log("\n🧪 验证3: Replicate + GPT并行执行测试...");
      if (!tokenValidation.valid) {
        console.log("⚠️ 跳过测试：Replicate Token 无效");
        validationResults.tests.combined_parallel = {
          test_name: "Replicate + GPT并行执行验证",
          success: false,
          skipped: true,
          reason: "Replicate Token 验证失败",
          token_error: tokenValidation.error,
        };
      } else {
        try {
          validationResults.tests.combined_parallel =
            await testCombinedParallel(httpUrl);
        } catch (error) {
          console.error("❌ 并行执行测试失败:", error);
          validationResults.tests.combined_parallel = {
            test_name: "Replicate + GPT并行执行验证",
            success: false,
            error: error.message,
          };
        }
      }
    }

    // 验证4: 完整流程对比（需要Token）
    if (test_type === "full" || test_type === "flow_comparison") {
      console.log("\n🧪 验证4: 完整流程对比测试...");
      if (!tokenValidation.valid) {
        console.log("⚠️ 跳过测试：Replicate Token 无效");
        validationResults.tests.flow_comparison = {
          test_name: "完整流程对比（新 vs 旧）",
          success: false,
          skipped: true,
          reason: "Replicate Token 验证失败",
          token_error: tokenValidation.error,
        };
      } else {
        try {
          validationResults.tests.flow_comparison =
            await testFlowComparison(httpUrl);
        } catch (error) {
          console.error("❌ 流程对比测试失败:", error);
          validationResults.tests.flow_comparison = {
            test_name: "完整流程对比（新 vs 旧）",
            success: false,
            error: error.message,
          };
        }
      }
    }

    console.log("\n✅ ========== 验证完成 ==========\n");

    return Response.json({
      success: true,
      validation_results: validationResults,
      summary: generateSummary(validationResults),
    });
  } catch (error) {
    console.error("❌ 验证失败:", error);
    return Response.json(
      {
        success: false,
        error: error.message,
        details: error.stack,
      },
      { status: 500 },
    );
  }
}

/**
 * 验证1: 测试Replicate返回格式
 */
async function testReplicateFormat(imageUrl) {
  const startTime = Date.now();
  const results = {
    test_name: "Replicate返回格式验证",
    success: false,
    details: {},
  };

  try {
    console.log("🚀 调用Replicate API...");

    const replicateResult = await callReplicateApi(imageUrl);

    results.details = {
      response_time: Date.now() - startTime,
      output_type: typeof replicateResult.output,
      is_http_url:
        typeof replicateResult.output === "string" &&
        replicateResult.output.startsWith("http"),
      is_data_uri:
        typeof replicateResult.output === "string" &&
        replicateResult.output.startsWith("data:"),
      output_sample: replicateResult.output?.substring(0, 100) + "...",
      prediction_id: replicateResult.id,
      processing_time: replicateResult.metrics?.predict_time || "N/A",
    };

    // 验证结论
    if (results.details.is_http_url) {
      results.success = true;
      results.conclusion = "✅ Replicate返回HTTP URL - 符合预期！";
      console.log("✅ 验证通过:", results.conclusion);
    } else if (results.details.is_data_uri) {
      results.success = false;
      results.conclusion = "❌ Replicate返回data URI - 需要调整方案";
      console.log("⚠️ 警告:", results.conclusion);
    } else {
      results.success = false;
      results.conclusion = "❓ 未知格式 - 需要进一步检查";
      console.log("❓ 未知:", results.conclusion);
    }
  } catch (error) {
    results.error = error.message;
    results.conclusion = "❌ 测试失败: " + error.message;
    console.error("❌ 测试失败:", error);
  }

  return results;
}

/**
 * 验证2: 测试GPT-4o-mini并行调用
 */
async function testGptParallelCalls(imageUrl) {
  const results = {
    test_name: "GPT-4o-mini并行调用验证",
    success: false,
    details: {},
  };

  try {
    console.log("🚀 启动3个并行GPT分析...");

    const parallelStartTime = Date.now();

    // 并行调用3次（模拟批量场景）
    const promises = [
      callGptAnalysis(imageUrl, "分析1"),
      callGptAnalysis(imageUrl, "分析2"),
      callGptAnalysis(imageUrl, "分析3"),
    ];

    const gptResults = await Promise.all(promises);
    const parallelTime = Date.now() - parallelStartTime;

    // 串行对比
    const serialStartTime = Date.now();
    await callGptAnalysis(imageUrl, "串行1");
    await callGptAnalysis(imageUrl, "串行2");
    await callGptAnalysis(imageUrl, "串行3");
    const serialTime = Date.now() - serialStartTime;

    results.details = {
      parallel_time: parallelTime,
      serial_time: serialTime,
      time_saved: serialTime - parallelTime,
      efficiency_gain:
        (((serialTime - parallelTime) / serialTime) * 100).toFixed(1) + "%",
      individual_times: gptResults.map((r) => r.processing_time),
      avg_response_time: Math.round(
        gptResults.reduce((sum, r) => sum + r.processing_time, 0) /
          gptResults.length,
      ),
    };

    results.success = parallelTime < serialTime;
    results.conclusion = results.success
      ? `✅ 并行优于串行 - 节省${results.details.efficiency_gain}时间`
      : "⚠️ 并行效果不明显";

    console.log("✅ 并行测试完成:", results.conclusion);
  } catch (error) {
    results.error = error.message;
    results.conclusion = "❌ 测试失败: " + error.message;
    console.error("❌ 测试失败:", error);
  }

  return results;
}

/**
 * 验证3: 测试Replicate + GPT并行执行
 */
async function testCombinedParallel(imageUrl) {
  const results = {
    test_name: "Replicate + GPT并行执行验证",
    success: false,
    details: {},
  };

  try {
    console.log("🚀 同时启动Replicate和GPT...");

    // 并行执行
    const parallelStartTime = Date.now();
    const [replicateResult, gptResult] = await Promise.all([
      callReplicateApi(imageUrl),
      callGptAnalysis(imageUrl, "并行分析"),
    ]);
    const parallelTime = Date.now() - parallelStartTime;

    // 串行执行（对比）
    const serialStartTime = Date.now();
    await callReplicateApi(imageUrl);
    await callGptAnalysis(imageUrl, "串行分析");
    const serialTime = Date.now() - serialStartTime;

    results.details = {
      parallel_time: parallelTime,
      serial_time: serialTime,
      time_saved: serialTime - parallelTime,
      efficiency_gain:
        (((serialTime - parallelTime) / serialTime) * 100).toFixed(1) + "%",
      replicate_time: replicateResult.processing_time || "N/A",
      gpt_time: gptResult.processing_time,
      overlap_benefit: Math.max(0, serialTime - parallelTime),
    };

    results.success = parallelTime < serialTime;
    results.conclusion = results.success
      ? `✅ 并行执行成功 - 节省${results.details.efficiency_gain}时间`
      : "⚠️ 并行效果有限";

    console.log("✅ 并行执行测试完成:", results.conclusion);
  } catch (error) {
    results.error = error.message;
    results.conclusion = "❌ 测试失败: " + error.message;
    console.error("❌ 测试失败:", error);
  }

  return results;
}

/**
 * 验证4: 完整流程对比
 */
async function testFlowComparison(imageUrl) {
  const results = {
    test_name: "完整流程对比（新 vs 旧）",
    success: false,
    details: {},
  };

  try {
    console.log("🚀 测试新流程（Replicate → Skia+GPT并行）...");

    // 🎯 新流程：Replicate先完成，然后Skia + GPT并行
    const newFlowStartTime = Date.now();

    // Step 1: Replicate抠图（必须先完成）
    console.log("  Step 1: Replicate抠图...");
    const replicateStart = Date.now();
    const newReplicate = await callReplicateApi(imageUrl);
    const replicateTime = Date.now() - replicateStart;
    console.log(`  ✅ Replicate完成: ${replicateTime}ms`);

    // Step 2: 获取透明图URL后，Skia + GPT并行执行
    console.log("  Step 2: Skia + GPT 并行执行...");
    const parallelStart = Date.now();
    const [skiaResult, gptResult] = await Promise.all([
      callSkiaAddBackground(newReplicate.output, "#F5F5DC"), // 使用Replicate输出的透明图
      callGptAnalysis(imageUrl, "新流程分析"),
    ]);
    const parallelTime = Date.now() - parallelStart;
    console.log(`  ✅ 并行完成: ${parallelTime}ms (Skia+GPT)`);

    const newFlowTime = Date.now() - newFlowStartTime;

    console.log("🔄 测试旧流程（Replicate → Skia → GPT串行）...");

    // 🎯 旧流程：完全串行执行
    const oldFlowStartTime = Date.now();

    // Step 1: Replicate抠图
    console.log("  Step 1: Replicate抠图...");
    const oldReplicateStart = Date.now();
    const oldReplicate = await callReplicateApi(imageUrl);
    const oldReplicateTime = Date.now() - oldReplicateStart;
    console.log(`  ✅ Replicate完成: ${oldReplicateTime}ms`);

    // Step 2: Skia添加背景（等待Replicate完成）
    console.log("  Step 2: Skia添加背景...");
    const oldSkiaStart = Date.now();
    const oldSkia = await callSkiaAddBackground(oldReplicate.output, "#F5F5DC");
    const oldSkiaTime = Date.now() - oldSkiaStart;
    console.log(`  ✅ Skia完成: ${oldSkiaTime}ms`);

    // Step 3: GPT分析（等待Skia完成）
    console.log("  Step 3: GPT分析...");
    const oldGptStart = Date.now();
    const oldGpt = await callGptAnalysis(imageUrl, "旧流程分析");
    const oldGptTime = Date.now() - oldGptStart;
    console.log(`  ✅ GPT完成: ${oldGptTime}ms`);

    const oldFlowTime = Date.now() - oldFlowStartTime;

    results.details = {
      new_flow: {
        total_time: newFlowTime,
        replicate_time: replicateTime,
        parallel_time: parallelTime, // Skia + GPT 并行时间
        skia_time: skiaResult?.processing_time || parallelTime,
        gpt_time: gptResult?.processing_time || parallelTime,
        parallel_execution: true,
        flow_description: "Replicate串行 → Skia+GPT并行",
      },
      old_flow: {
        total_time: oldFlowTime,
        replicate_time: oldReplicateTime,
        skia_time: oldSkiaTime,
        gpt_time: oldGptTime,
        parallel_execution: false,
        flow_description: "Replicate → Skia → GPT 完全串行",
      },
      comparison: {
        time_saved: oldFlowTime - newFlowTime,
        improvement_percentage:
          (((oldFlowTime - newFlowTime) / oldFlowTime) * 100).toFixed(1) + "%",
        is_better: newFlowTime < oldFlowTime,
        parallel_benefit: oldSkiaTime + oldGptTime - parallelTime, // 并行节省的时间
      },
    };

    results.success = results.details.comparison.is_better;
    results.conclusion = results.success
      ? `✅ 新流程更快 - 提升${results.details.comparison.improvement_percentage} (并行节省${results.details.comparison.parallel_benefit}ms)`
      : "⚠️ 新流程未达预期";

    console.log("✅ 流程对比完成:", results.conclusion);
  } catch (error) {
    results.error = error.message;
    results.conclusion = "❌ 测试失败: " + error.message;
    console.error("❌ 测试失败:", error);
  }

  return results;
}

/**
 * 辅助函数：调用Skia添加背景（模拟）
 */
async function callSkiaAddBackground(transparentImageUrl, backgroundColor) {
  const startTime = Date.now();

  // 🎯 实际场景中，这里会调用Skia处理API
  // 为了测试，我们模拟一个合理的处理时间
  console.log("🎨 调用Skia添加背景（模拟）...");

  // 模拟Skia处理时间：通常很快，1-3秒
  await new Promise((resolve) => setTimeout(resolve, 1500));

  return {
    success: true,
    final_image_url: transparentImageUrl, // 模拟输出
    background_color: backgroundColor,
    processing_time: Date.now() - startTime,
    method: "skia_background_composite",
  };
}

/**
 * 辅助函数：调用Replicate API
 */
async function callReplicateApi(imageUrl) {
  const startTime = Date.now();
  const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN;

  if (!REPLICATE_API_TOKEN) {
    throw new Error("REPLICATE_API_TOKEN not configured");
  }

  // 创建预测
  const createResponse = await fetch(
    "https://api.replicate.com/v1/predictions",
    {
      method: "POST",
      headers: {
        Authorization: `Token ${REPLICATE_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        version:
          "fb8af171cfa1616ddcf1242c093f9c46bcada5ad4cf6f2fbe8b81b330ec5c003",
        input: {
          image: imageUrl,
          model: "u2netcloth",
        },
      }),
    },
  );

  if (!createResponse.ok) {
    throw new Error(`Replicate API failed: ${createResponse.status}`);
  }

  const prediction = await createResponse.json();

  // 等待完成
  let completedPrediction = prediction;
  let attempts = 0;
  const maxAttempts = 40;

  while (
    completedPrediction.status !== "succeeded" &&
    completedPrediction.status !== "failed" &&
    attempts < maxAttempts
  ) {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    attempts++;

    const statusResponse = await fetch(
      `https://api.replicate.com/v1/predictions/${prediction.id}`,
      {
        headers: {
          Authorization: `Token ${REPLICATE_API_TOKEN}`,
        },
      },
    );

    if (!statusResponse.ok) {
      throw new Error(`Status check failed: ${statusResponse.status}`);
    }

    completedPrediction = await statusResponse.json();

    if (completedPrediction.status === "failed") {
      throw new Error(
        `Replicate failed: ${completedPrediction.error || "Unknown error"}`,
      );
    }
  }

  if (completedPrediction.status !== "succeeded") {
    throw new Error("Replicate timed out");
  }

  return {
    ...completedPrediction,
    processing_time: Date.now() - startTime,
  };
}

/**
 * 辅助函数：调用GPT分析
 */
async function callGptAnalysis(imageUrl, label = "") {
  const startTime = Date.now();

  const response = await fetch(
    `${process.env.EXPO_PUBLIC_BASE_URL || ""}/api/clothing/analyze`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image_url: imageUrl,
        analysis_type: "comprehensive",
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`GPT Analysis failed: ${response.status}`);
  }

  const data = await response.json();

  return {
    ...data,
    processing_time: Date.now() - startTime,
    label,
  };
}

/**
 * 辅助函数：压缩图片并转换为HTTP URL
 */
async function compressAndUploadImage(dataUri) {
  const match = dataUri.match(/^data:image\/(jpeg|jpg|png|webp);base64,(.+)$/);
  if (!match) {
    throw new Error("Invalid data URI format");
  }

  const imageType = match[1];
  let base64Data = match[2];

  // 修复 base64 padding
  const paddingNeeded = (4 - (base64Data.length % 4)) % 4;
  if (paddingNeeded > 0) {
    base64Data = base64Data + "=".repeat(paddingNeeded);
  }

  const buffer = Buffer.from(base64Data, "base64");

  // 压缩图片（如果需要）
  const compressedBuffer = await compressImageBuffer(buffer, imageType);

  const uploadResult = await uploadBuffer(compressedBuffer, {
    folder: "validation-test",
    extension: imageType === "jpg" ? "jpeg" : imageType,
    mimeType: `image/${imageType}`,
  });

  return uploadResult.url;
}

/**
 * 辅助函数：压缩图片Buffer
 */
async function compressImageBuffer(buffer, imageType) {
  // 简单实现：直接返回原Buffer
  // 在实际场景中，这里会使用sharp等库进行压缩
  // 例如:
  // const sharp = require('sharp');
  // return await sharp(buffer)
  //   .resize({ width: 1200, withoutEnlargement: true })
  //   .jpeg({ quality: 80 })
  //   .toBuffer();

  console.log(`  压缩图片（${imageType}）...`);
  return buffer; // 暂时返回原图
}

/**
 * 生成验证总结
 */
function generateSummary(validationResults) {
  const summary = {
    timestamp: validationResults.timestamp,
    tests_run: Object.keys(validationResults.tests).length,
    tests_passed: 0,
    tests_failed: 0,
    tests_skipped: 0,
    key_findings: [],
    recommendations: [],
  };

  // 统计测试结果
  for (const [testName, testResult] of Object.entries(
    validationResults.tests,
  )) {
    if (testResult.skipped) {
      summary.tests_skipped++;
      summary.key_findings.push({
        test: testName,
        finding: `⚠️ 跳过: ${testResult.reason}`,
      });
    } else if (testResult.success) {
      summary.tests_passed++;
      // 添加关键发现
      if (testResult.conclusion) {
        summary.key_findings.push({
          test: testName,
          finding: testResult.conclusion,
        });
      }
    } else {
      summary.tests_failed++;
      // 添加关键发现
      if (testResult.conclusion) {
        summary.key_findings.push({
          test: testName,
          finding: testResult.conclusion,
        });
      }
    }
  }

  // 生成建议
  if (validationResults.tests.replicate_format?.success) {
    summary.recommendations.push("✅ Replicate返回HTTP URL - 可以直接使用");
  } else if (
    validationResults.tests.replicate_format &&
    !validationResults.tests.replicate_format.skipped
  ) {
    summary.recommendations.push(
      "⚠️ Replicate返回格式需要确认 - 可能需要调整方案",
    );
  }

  if (validationResults.tests.gpt_parallel?.success) {
    summary.recommendations.push("✅ GPT并行调用有效 - 建议采用并行策略");
  }

  if (validationResults.tests.combined_parallel?.success) {
    summary.recommendations.push("✅ Replicate+GPT并行执行有效 - 推荐使用");
  }

  if (validationResults.tests.flow_comparison?.success) {
    const improvement =
      validationResults.tests.flow_comparison.details.comparison
        ?.improvement_percentage;
    summary.recommendations.push(
      `✅ 新流程性能提升${improvement} - 强烈建议迁移`,
    );
  }

  // 如果 Token 无效，添加特殊建议
  if (!validationResults.token_validation?.valid) {
    summary.recommendations.unshift(
      "⚠️ Replicate API Token 无效 - 请检查环境变量配置",
    );
  }

  return summary;
}
