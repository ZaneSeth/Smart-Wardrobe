// 豆包视频生成API - 增强换衣功能版本（支持衣物图片）
const DOUBAO_API_BASE = "https://ark.cn-beijing.volces.com/api/v3";
const DOUBAO_API_KEY = process.env.DOUBAO_API_KEY;

// 📋 模型配置对象 - 支持多种豆包模型
const VIDEO_MODELS = {
  PRO_ENDPOINT: "ep-m-20251112122034-5qh44", // 当前使用的接入点
  NEW_ENDPOINT: "ep-20251114094105-4f7hn", // 🆕 新的接入点 (2024-11-14)
  LITE_I2V: "doubao-seedance-1-0-lite-i2v-250428", // 新的lite图生视频模型
  LITE_T2V: "doubao-seedance-1-0-lite-t2v-250428", // lite文生视频模型
};

// 🎯 智能模型选择逻辑
function selectOptimalModel(userPhotoUrl, clothingItems, prompt) {
  if (userPhotoUrl && clothingItems?.length > 0) {
    // 有用户照片+衣物：优先使用新接入点，如果失败则fallback到lite i2v
    console.log("📊 选择模型: NEW_ENDPOINT (用户照片 + 衣物图片)");
    return VIDEO_MODELS.NEW_ENDPOINT;
  } else if (userPhotoUrl) {
    // 只有用户照片：使用新接入点
    console.log("📊 选择模型: NEW_ENDPOINT (仅用户照片)");
    return VIDEO_MODELS.NEW_ENDPOINT;
  } else {
    // 纯文生视频：使用新接入点
    console.log("📊 选择模型: NEW_ENDPOINT (纯文本)");
    return VIDEO_MODELS.NEW_ENDPOINT;
  }
}

// 🧠 为lite模型构建更合适的content格式 - 修复版：使用支持的角色
function buildContentForLiteModel(userPhotoUrl, clothingItems, prompt) {
  const content = [];

  // 简化但精确的提示词
  const simplifiedPrompt = `
任务：虚拟换装
指令：保持第一张图片中人物的所有特征不变，只更换为后续图片中的服装
要求：人物面部、体型、发色保持100%一致，只改变服装
动作：轻微转动展示换装效果
`;

  // 先添加文本提示词
  content.push({
    type: "text",
    text: simplifiedPrompt,
  });

  // 用户照片作为起始帧（豆包Lite I2V只支持first_frame和last_frame）
  if (userPhotoUrl) {
    content.push({
      type: "image_url",
      image_url: { url: userPhotoUrl },
      role: "first_frame", // 🔑 修复：使用豆包支持的角色
    });
  }

  // 衣物图片作为参考（不使用role，让模型自动理解）
  if (clothingItems?.length > 0) {
    const validClothingItems = clothingItems.filter(
      (item) => item.image_url && isValidPublicUrl(item.image_url),
    );

    validClothingItems.forEach((item, index) => {
      content.push({
        type: "image_url",
        image_url: { url: item.image_url },
        // 🔑 修复：移除不支持的role，让模型根据提示词理解衣物图片用途
      });

      console.log(`👕 添加换装参考图 ${index + 1}: ${item.name || "未命名"}`);
    });
  }

  console.log("🎯 构建修复版lite模型content:", {
    textPrompts: content.filter((c) => c.type === "text").length,
    firstFrames: content.filter((c) => c.role === "first_frame").length,
    clothingImages: content.filter((c) => c.type === "image_url" && !c.role)
      .length,
    totalImages: content.filter((c) => c.type === "image_url").length,
  });

  return content;
}

// 🎨 增强的提示词策略
function buildEnhancedPrompt(userPrompt, hasUserPhoto, clothingCount) {
  let prompt = "";

  if (hasUserPhoto && clothingCount > 0) {
    prompt = `参考图说明：
[图1] 真实人物照片 - 必须严格保持此人的面部、发型、体型、肌肤等所有特征
[图2-图${1 + clothingCount}] 服装参考图 - 精确复制这些衣物的颜色、款式、图案

任务要求：${userPrompt || "人物试穿参考服装，自然展示效果"}

关键约束：
1. 绝对保持第一张图中人物的所有原始特征，不得替换为其他人物
2. 准确还原后续参考图中的服装细节，包括颜色、材质、剪裁
3. 动作和表情要自然流畅，可以包含轻微的姿态调整
4. 专业时装摄影风格，柔和灯光`;
  } else if (hasUserPhoto) {
    prompt = `基于参考图中的真实人物进行视频生成：${userPrompt || "自然动作展示"}

约束条件：
1. 必须完全保持参考图人物的所有特征不变
2. 动作自然流畅
3. 专业摄影风格`;
  } else {
    prompt = userPrompt || "专业时装摄影风格视频，自然动作展示";
  }

  console.log("🎨 生成增强提示词:", {
    hasUserPhoto,
    clothingCount,
    promptLength: prompt.length,
  });

  return prompt;
}

// URL验证和增强检测函数
function isValidPublicUrl(url) {
  try {
    const urlObj = new URL(url);
    if (!["http:", "https:"].includes(urlObj.protocol)) {
      return false;
    }
    const hostname = urlObj.hostname.toLowerCase();
    if (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname.startsWith("192.168.") ||
      hostname.startsWith("10.") ||
      hostname.startsWith("172.")
    ) {
      return false;
    }
    if (hostname === "via.placeholder.com") {
      console.warn("⚠️ 检测到placeholder.com URL，建议使用真实图片URL");
    }
    return true;
  } catch (e) {
    return false;
  }
}

// 🧹 清理提示词，移除豆包不支持的参数
function cleanPromptParameters(promptText) {
  if (!promptText || typeof promptText !== "string") {
    return promptText;
  }
  let cleaned = promptText
    .replace(/\s*--\w+\s+[^\s-]+/g, "")
    .replace(/\s*--\w+=[^\s]+/g, "")
    .replace(/\s*--\w+:[^\s]+/g, "")
    .replace(/\s*--\w+/g, "")
    .replace(/\s+/g, " ")
    .trim();

  console.log("🧹 提示词清理:", {
    original: promptText.substring(0, 100) + "...",
    cleaned: cleaned.substring(0, 100) + "...",
    removed: promptText.length - cleaned.length + " 字符",
  });
  return cleaned;
}

// 测试图片URL是否可访问
async function testImageUrl(url, timeout = 3000) {
  try {
    // 🚨 使用更严格的超时时间，模拟豆包的行为
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    console.log(
      `🔍 开始严格验证图片URL (${timeout}ms超时):`,
      url.substring(0, 60) + "...",
    );

    // 第一次测试：快速HEAD请求
    let headResult = null;
    try {
      const headResponse = await fetch(url, {
        method: "HEAD",
        signal: controller.signal,
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; DoubaoAPI/1.0)",
          Accept: "image/*",
          "Cache-Control": "no-cache",
        },
      });

      headResult = {
        method: "HEAD",
        status: headResponse.status,
        ok: headResponse.ok,
        contentType: headResponse.headers.get("content-type"),
        contentLength: headResponse.headers.get("content-length"),
      };

      console.log(`📊 HEAD请求结果:`, headResult);
    } catch (headError) {
      console.log(`⚠️ HEAD请求失败: ${headError.message}`);
    }

    clearTimeout(timeoutId);

    // 第二次测试：GET请求获取部分内容（更严格）
    const controller2 = new AbortController();
    const timeoutId2 = setTimeout(() => controller2.abort(), timeout);

    const response = await fetch(url, {
      method: "GET",
      signal: controller2.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; DoubaoAPI/1.0)",
        Accept: "image/*,*/*;q=0.8",
        "Accept-Encoding": "gzip, deflate, br",
        "Cache-Control": "no-cache",
        Range: "bytes=0-2047", // 只获取前2KB来快速验证
      },
    });
    clearTimeout(timeoutId2);

    const result = {
      accessible: response.ok,
      status: response.status,
      contentType: response.headers.get("content-type"),
      contentLength: response.headers.get("content-length"),
      server: response.headers.get("server"),
      headTest: headResult,
    };

    // 验证是否为图片类型
    if (result.accessible && result.contentType) {
      const isImage = result.contentType.startsWith("image/");
      if (!isImage) {
        result.accessible = false;
        result.error = `不是图片文件，Content-Type: ${result.contentType}`;
      } else {
        // 检查图片大小
        if (result.contentLength) {
          const sizeInMB = parseInt(result.contentLength) / (1024 * 1024);
          if (sizeInMB > 10) {
            // 更严格的大小限制
            result.accessible = false;
            result.error = `图片文件过大 (${sizeInMB.toFixed(1)}MB)，豆包建议小于10MB`;
          }
        }
      }
    }

    // 如果状态码不是200，记录具体错误
    if (!response.ok) {
      result.error = `HTTP ${response.status} ${response.statusText}`;

      // 特殊状态码处理
      if (response.status === 403) {
        result.error += " - 可能被防盗链保护，豆包无法访问";
      } else if (response.status === 404) {
        result.error += " - 图片不存在";
      } else if (response.status === 429) {
        result.error += " - 服务器限流，豆包可能被拒绝访问";
      } else if (response.status >= 500) {
        result.error += " - 服务器不稳定";
      } else if (response.status === 206) {
        // 206是Range请求的正常响应，但要检查是否真的是图片
        result.accessible = true;
        result.status = 200; // 标准化状态码
      }
    }

    console.log(`🔍 严格图片验证结果:`, {
      url: url.substring(0, 50) + "...",
      accessible: result.accessible,
      status: result.status,
      contentType: result.contentType,
      size: result.contentLength
        ? `${(parseInt(result.contentLength) / 1024).toFixed(1)}KB`
        : "未知",
      error: result.error || "无",
      headWorked: headResult?.ok || false,
    });

    return result;
  } catch (error) {
    console.log(`❌ 严格图片验证失败: ${error.message}`);

    // 特别处理超时错误
    const isTimeout =
      error.name === "AbortError" || error.message.includes("timeout");

    if (isTimeout) {
      console.log(`⏰ 图片加载超时 (${timeout}ms)，豆包可能也会超时`);
    }

    return {
      accessible: false,
      error: error.message,
      isTimeout: isTimeout,
      suggestion: isTimeout
        ? "图片加载太慢，请使用更快的图片托管服务"
        : "图片无法访问",
    };
  }
}

// 创建视频生成任务 - 支持衣物图片版本
export async function POST(request) {
  try {
    if (!DOUBAO_API_KEY) {
      console.error("❌ DOUBAO_API_KEY未配置");
      return Response.json(
        {
          error: "视频生成服务未配置",
          details:
            "DOUBAO_API_KEY环境变量未设置，请在项目设置中配置豆包API密钥",
          errorType: "CONFIGURATION_ERROR",
          timestamp: new Date().toISOString(),
        },
        { status: 500 },
      );
    }

    const {
      userPhotoUrl,
      clothingItems,
      prompt,
      options = {},
    } = await request.json();

    // 🆕 检查是否有强制模型头（用于A/B测试）
    const forceModel = request.headers.get("X-Force-Model");

    console.log("🎬 创建视频生成任务 (支持衣物图片版):", {
      modelType: userPhotoUrl ? "图生视频" : "文生视频",
      userPhotoUrl: userPhotoUrl ? "✅ 已提供" : "❌ 未提供",
      userPhotoUrlValid: userPhotoUrl ? isValidPublicUrl(userPhotoUrl) : false,
      clothingItemsCount: clothingItems?.length || 0,
      clothingImageUrls:
        clothingItems?.map((item) => (item.image_url ? "✅" : "❌")) || [],
      forceModel: forceModel || "🔄 智能选择",
    });

    // 🚨 图片URL深度验证
    if (userPhotoUrl) {
      if (!isValidPublicUrl(userPhotoUrl)) {
        return Response.json(
          {
            error: "图片URL无效",
            details: `URL格式错误或为本地地址: ${userPhotoUrl}`,
            errorType: "INVALID_IMAGE_URL",
            timestamp: new Date().toISOString(),
          },
          { status: 400 },
        );
      }

      console.log("🔍 验证用户照片URL:", userPhotoUrl);
      const urlTest = await testImageUrl(userPhotoUrl);
      if (!urlTest.accessible) {
        let errorMessage = "用户照片无法访问";
        let suggestions = [];

        if (urlTest.isTimeout) {
          errorMessage = "用户照片下载超时";
          suggestions = [
            "图片服务器响应太慢，豆包API无法在规定时间内下载",
            "请尝试使用其他图片托管服务（如Imgur、Cloudinary等）",
            "确保图片文件大小不超过10MB",
            "检查图片URL是否可以在浏览器中快速打开",
          ];
        } else if (urlTest.error?.includes("不是图片文件")) {
          errorMessage = "文件类型错误";
          suggestions = [
            "请确保URL指向的是图片文件（JPG、PNG、GIF、WebP等）",
            "检查URL是否正确，不要包含HTML页面链接",
          ];
        } else {
          suggestions = [
            "请确保图片URL可公开访问",
            "检查图片是否需要登录或特殊权限",
            "尝试在浏览器中直接打开该URL",
            "考虑使用不同的图片托管服务",
          ];
        }

        return Response.json(
          {
            error: errorMessage,
            details: `${urlTest.error || `HTTP ${urlTest.status}`}`,
            suggestions,
            errorType: urlTest.isTimeout
              ? "IMAGE_TIMEOUT"
              : "IMAGE_INACCESSIBLE",
            timestamp: new Date().toISOString(),
          },
          { status: 400 },
        );
      }
    }

    // 🚨 验证衣物图片URL
    if (clothingItems && clothingItems.length > 0) {
      console.log("🔍 验证衣物图片URLs...");
      for (let i = 0; i < clothingItems.length; i++) {
        const item = clothingItems[i];
        if (item.image_url) {
          if (!isValidPublicUrl(item.image_url)) {
            return Response.json(
              {
                error: `衣物图片 ${i + 1} URL无效`,
                details: `URL格式错误或为本地地址: ${item.image_url}`,
                errorType: "INVALID_IMAGE_URL",
                timestamp: new Date().toISOString(),
              },
              { status: 400 },
            );
          }

          console.log(`🔍 验证衣物图片 ${i + 1}:`, item.image_url);
          const clothingUrlTest = await testImageUrl(item.image_url);
          if (!clothingUrlTest.accessible) {
            let errorMessage = `衣物图片 ${i + 1} 无法访问`;
            let suggestions = [];

            if (clothingUrlTest.isTimeout) {
              errorMessage = `衣物图片 ${i + 1} 下载超时`;
              suggestions = [
                "图片服务器响应太慢，豆包API无法下载",
                "请重新上传该衣物图片",
                "尝试使用其他图片托管服务",
              ];
            } else {
              suggestions = [
                "请确保衣物图片URL可公开访问",
                "重新上传该衣物图片",
                "检查图片是否需要特殊权限",
              ];
            }

            return Response.json(
              {
                error: errorMessage,
                details: `${clothingUrlTest.error || `HTTP ${clothingUrlTest.status}`}`,
                suggestions,
                errorType: clothingUrlTest.isTimeout
                  ? "IMAGE_TIMEOUT"
                  : "IMAGE_INACCESSIBLE",
                timestamp: new Date().toISOString(),
              },
              { status: 400 },
            );
          }
        }
      }
    }

    if (!userPhotoUrl && (!prompt || prompt.trim() === "")) {
      return Response.json(
        {
          error: "缺少必要参数：需要用户照片或文本提示词",
          errorType: "INVALID_INPUT",
          timestamp: new Date().toISOString(),
        },
        { status: 400 },
      );
    }

    // 🎯 模型选择逻辑 - 支持强制模型
    let selectedModel;

    if (forceModel) {
      // A/B测试模式：强制使用指定模型
      if (VIDEO_MODELS[forceModel]) {
        selectedModel = VIDEO_MODELS[forceModel];
        console.log(`🔧 强制使用模型: ${forceModel} (${selectedModel})`);
      } else {
        return Response.json(
          {
            error: "无效的强制模型类型",
            details: `不支持的模型类型: ${forceModel}`,
            supportedModels: Object.keys(VIDEO_MODELS),
            errorType: "INVALID_FORCE_MODEL",
            timestamp: new Date().toISOString(),
          },
          { status: 400 },
        );
      }
    } else {
      // 正常模式：智能选择模型
      selectedModel = selectOptimalModel(userPhotoUrl, clothingItems, prompt);
    }

    // 🚀 构建请求内容 - 根据模型类型选择不同的构建方式
    let content;

    if (selectedModel === VIDEO_MODELS.LITE_I2V) {
      // 使用lite模型的新格式：reference_image角色
      console.log("🎯 使用Lite模型格式 - reference_image角色");
      content = buildContentForLiteModel(userPhotoUrl, clothingItems, prompt);
    } else {
      // 保持原有的PRO模型格式
      console.log("🎯 使用PRO模型格式 - first_frame角色");
      content = [];

      // 添加用户照片（如果有）- 作为视频起始帧
      if (userPhotoUrl) {
        content.push({
          type: "image_url",
          image_url: { url: userPhotoUrl },
          role: "first_frame", // 🔑 用户照片作为视频起始帧
        });
      }

      // ✅ 处理衣物图片 - 移除不支持的role参数
      if (clothingItems && clothingItems.length > 0) {
        const validClothingItems = clothingItems.filter(
          (item) => item.image_url && isValidPublicUrl(item.image_url),
        );

        console.log("📸 处理衣物图片:", {
          totalItems: clothingItems.length,
          validItems: validClothingItems.length,
          invalidItems: clothingItems.length - validClothingItems.length,
        });

        // 🎯 为每张有效的衣物图片添加（不使用role参数）
        validClothingItems.forEach((item, index) => {
          content.push({
            type: "image_url",
            image_url: { url: item.image_url },
            // 移除role参数，PRO模型只支持first_frame和last_frame
          });

          console.log(`👕 添加衣物图片 ${index + 1}:`, {
            name: item.name || "未命名",
            url: item.image_url.substring(0, 50) + "...",
          });
        });

        if (validClothingItems.length > 0) {
          console.log("✅ 成功添加衣物图片:", {
            count: validClothingItems.length,
            note: "PRO模型：移除role参数，只支持first_frame和last_frame",
          });
        }
      }

      // ✅ 构建原有的换衣提示词
      let cleanPrompt;

      if (userPhotoUrl && clothingItems && clothingItems.length > 0) {
        const validItemsCount = clothingItems.filter(
          (item) => item.image_url && isValidPublicUrl(item.image_url),
        ).length;

        cleanPrompt = `这是一个AI虚拟试衣任务。请根据以下要求生成视频：

第一张图片：人物照片（需要换衣的人）
后续${validItemsCount}张图片：要试穿的衣物（请仔细观察每件衣物的具体样式、颜色、设计细节）

任务要求：
1. 让第一张图片中的人物完全换穿后续图片中显示的所有衣物
2. 如果有多件衣物，请合理搭配组合
3. 必须精确复制每件衣物图片中的所有细节：颜色、图案、材质、剪裁、设计等
4. 不要创造或修改衣物样式，要完全按照图片中的衣物外观
5. 保持人物的面部、发型、体型、肤色完全不变
6. 新衣服要自然贴合人物身材
7. 人物缓慢优雅地转身360度，展示试衣效果
8. 使用专业时装摄影的柔和灯光和干净背景

重要：这是换衣而非设计，请严格按照提供的衣物图片进行试穿和搭配。`;
      } else if (userPhotoUrl) {
        cleanPrompt =
          prompt ||
          "模特试穿时装，自然的姿态和表情，展示服装效果，专业时装摄影风格";
      } else {
        cleanPrompt =
          prompt ||
          "模特试穿时装，自然的姿态和表情，展示服装效果，专业时装摄影风格";
      }

      // 🚨 完全移除所有 --参数 格式，豆包不支持这些
      cleanPrompt = cleanPromptParameters(cleanPrompt);

      // 添加文本内容
      content.push({
        type: "text",
        text: cleanPrompt,
      });
    }

    console.log("📤 发送到豆包API (智能模型选择版):", {
      endpoint: `${DOUBAO_API_BASE}/contents/generations/tasks`,
      model: selectedModel,
      modelType:
        selectedModel === VIDEO_MODELS.LITE_I2V
          ? "LITE_I2V"
          : selectedModel === VIDEO_MODELS.LITE_T2V
            ? "LITE_T2V"
            : "PRO_ENDPOINT",
      contentItems: content.length,
      imageCount: content.filter((c) => c.type === "image_url").length,
      hasUserPhoto: !!userPhotoUrl,
      hasClothingImages: clothingItems?.some((item) => item.image_url) || false,
      roles: content.filter((c) => c.role).map((c) => c.role),
    });

    const requestBody = {
      model: selectedModel,
      content: content,
    };

    const createResponse = await fetch(
      `${DOUBAO_API_BASE}/contents/generations/tasks`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${DOUBAO_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      },
    );

    const responseText = await createResponse.text();

    console.log("📥 豆包API响应 (支持衣物图片版):", {
      status: createResponse.status,
      ok: createResponse.ok,
      bodyPreview: responseText.substring(0, 200) + "...",
    });

    if (!createResponse.ok) {
      let errorData;
      try {
        errorData = JSON.parse(responseText);
      } catch (e) {
        errorData = { message: responseText };
      }

      console.error("❌ 豆包API调用详细错误:", {
        status: createResponse.status,
        errorData,
        requestModel: selectedModel,
        hasUserPhoto: !!userPhotoUrl,
      });

      let userFriendlyError = "视频生成请求失败";
      let suggestions = [];

      if (createResponse.status === 401) {
        userFriendlyError = "API密钥无效";
        suggestions.push("检查DOUBAO_API_KEY是否正确配置");
      } else if (createResponse.status === 404) {
        userFriendlyError = "模型不存在或无权限";
        suggestions.push(`模型${selectedModel}可能已过期，需要更新模型ID`);
      } else if (createResponse.status === 400) {
        userFriendlyError = "请求参数错误";
        if (errorData.error?.message?.includes("image_url")) {
          if (errorData.error?.message?.includes("timeout")) {
            userFriendlyError = "图片下载超时";
            suggestions = [
              "图片服务器响应太慢，豆包无法在规定时间内下载",
              "请使用更快的图片托管服务（如Imgur、Cloudinary、阿里云OSS等）",
              "确保图片文件大小小于5MB",
              "避免使用需要登录或有访问限制的图片链接",
              "可以尝试重新上传图片到更稳定的服务",
            ];
          } else if (errorData.error?.message?.includes("download failed")) {
            userFriendlyError = "图片下载失败";
            suggestions = [
              "图片URL可能无法从豆包服务器访问",
              "请检查图片是否需要特殊权限或被防盗链保护",
              "尝试使用公开的图片托管服务",
              "确保图片URL可以在浏览器中直接打开",
            ];
          } else {
            suggestions.push("图片URL无法访问，请使用其他图片");
          }
        }
      } else if (createResponse.status === 429) {
        userFriendlyError = "请求过于频繁";
        suggestions.push("请等待几分钟后重试");
      } else if (createResponse.status >= 500) {
        userFriendlyError = "豆包服务器错误";
        suggestions.push("稍后重试或联系豆包技术支持");
      }

      const errorMessage =
        errorData.error?.message || errorData.message || "未知错误";

      return Response.json(
        {
          error: userFriendlyError,
          details: errorMessage,
          suggestions,
          errorType: "API_ERROR",
          apiStatus: createResponse.status,
          modelId: selectedModel,
          timestamp: new Date().toISOString(),
        },
        { status: createResponse.status },
      );
    }

    const result = JSON.parse(responseText);

    console.log("✅ 视频生成任务创建成功 (支持衣物图片版):", {
      taskId: result.id,
      status: result.status,
      model: selectedModel,
      modelType: userPhotoUrl ? "图生视频" : "文生视频",
      hasClothingImages: !!(clothingItems && clothingItems.length > 0),
    });

    return Response.json({
      success: true,
      taskId: result.id,
      status: result.status || "created",
      message: "视频生成任务已创建，正在处理中...",
      estimatedTime: "预计需要30-90秒",
      modelId: selectedModel,
      modelType: userPhotoUrl ? "图生视频" : "文生视频",
    });
  } catch (error) {
    console.error("❌ 视频生成完整错误 (支持衣物图片版):", {
      name: error.name,
      message: error.message,
      timestamp: new Date().toISOString(),
    });

    return Response.json(
      {
        error: "视频生成失败",
        details: error.message,
        errorType: error.name || "UNKNOWN_ERROR",
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}

// 查询视频生成任务状态
export async function GET(request) {
  try {
    if (!DOUBAO_API_KEY) {
      return Response.json(
        {
          error: "视频生成服务未配置",
          details: "DOUBAO_API_KEY环境变量未设置",
          errorType: "CONFIGURATION_ERROR",
          timestamp: new Date().toISOString(),
        },
        { status: 500 },
      );
    }

    const { searchParams } = new URL(request.url);
    const taskId = searchParams.get("taskId");

    if (!taskId) {
      return Response.json(
        {
          error: "缺少taskId参数",
          errorType: "INVALID_INPUT",
          timestamp: new Date().toISOString(),
        },
        { status: 400 },
      );
    }

    console.log("🔍 查询任务状态:", taskId);

    const response = await fetch(
      `${DOUBAO_API_BASE}/contents/generations/tasks/${taskId}`,
      {
        headers: {
          Authorization: `Bearer ${DOUBAO_API_KEY}`,
          "Content-Type": "application/json",
        },
      },
    );

    const responseText = await response.text();

    if (!response.ok) {
      let errorData;
      try {
        errorData = JSON.parse(responseText);
      } catch (e) {
        errorData = { message: responseText };
      }

      throw new Error(
        `查询任务失败 (${response.status}): ${errorData.message || errorData.error || responseText}`,
      );
    }

    const result = JSON.parse(responseText);
    const progress = getProgressFromStatus(result.status);

    console.log("📈 任务状态:", {
      taskId: result.id,
      status: result.status,
      progress: progress,
      hasVideoUrl: !!result.content?.video_url,
    });

    return Response.json({
      taskId: result.id,
      status: result.status,
      videoUrl: result.content?.video_url || null,
      error: result.error?.message || null,
      progress: progress,
      usage: result.usage || null,
      updatedAt: result.updated_at || result.updatedAt || null,
    });
  } catch (error) {
    console.error("❌ 查询任务状态错误:", {
      name: error.name,
      message: error.message,
      timestamp: new Date().toISOString(),
    });

    return Response.json(
      {
        error: "查询失败",
        details: error.message,
        errorType: error.name || "UNKNOWN_ERROR",
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}

function getProgressFromStatus(status) {
  const statusMap = {
    created: 10,
    queued: 20,
    running: 60,
    succeeded: 100,
    failed: 0,
  };
  return statusMap[status] || 5;
}
