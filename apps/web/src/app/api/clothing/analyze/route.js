import sql from "@/app/api/utils/sql";

/**
 * 云端衣物分析 API - 使用 GPTsAPI GPT-4o-mini
 * 完全移除 CoreML 依赖，支持 Expo Go 跨平台
 * 🆕 集成方向检测，一次性完成分析和方向调整
 */

const GPTSAPI_BASE_URL = "https://api.gptsapi.net/v1";
const GPTSAPI_MODEL = "gpt-4o-mini";

export async function POST(request) {
  try {
    const { image_url, analysis_type = "comprehensive" } = await request.json();

    if (!image_url) {
      return Response.json({ error: "Image URL is required" }, { status: 400 });
    }

    console.log("🔮 Starting cloud AI analysis with GPTsAPI GPT-4o-mini...");
    console.log("📸 Image URL:", image_url);
    console.log("📋 Analysis type:", analysis_type);

    const startTime = Date.now();

    // 🎯 使用 GPT-4o-mini 进行智能分析（包含方向检测）
    const analysisResult = await analyzeClothingWithGPT(
      image_url,
      analysis_type,
    );

    const processingTime = Date.now() - startTime;

    console.log("✅ Cloud analysis completed in", processingTime, "ms");
    console.log("🎯 Analysis result:", analysisResult);

    // 标准化返回格式
    const standardizedResult = await standardizeAnalysisResult(analysisResult);

    return Response.json({
      success: true,
      analysis: standardizedResult,
      // 🆕 方向检测结果
      orientation: analysisResult.orientation || {
        needs_rotation: false,
        suggested_rotation: 0,
        confidence: 0.9,
        reason: "图片方向正确",
      },
      fallback: null,
      processing_time: processingTime,
      method: "cloud_gptsapi_4o_mini_with_orientation",
      confidence: standardizedResult.confidence || 0.85,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ Cloud analysis failed:", error);

    // 提供基础 fallback
    const fallbackResult = generateFallbackAnalysis();

    return Response.json({
      success: false,
      analysis: null,
      orientation: {
        needs_rotation: false,
        suggested_rotation: 0,
        confidence: 0.5,
        reason: "方向检测失败",
      },
      fallback: fallbackResult,
      error: error.message,
      method: "fallback_only",
      timestamp: new Date().toISOString(),
    });
  }
}

/**
 * 使用 GPTsAPI GPT-4o-mini 分析衣物图片（包含方向检测）
 */
async function analyzeClothingWithGPT(imageUrl, analysisType) {
  console.log(
    "🤖 Calling GPTsAPI GPT-4o-mini for clothing analysis + orientation...",
  );
  console.log("🌐 Base URL:", GPTSAPI_BASE_URL);

  const apiKey = process.env.GPTSAPI_API_KEY;

  if (!apiKey) {
    throw new Error("GPTSAPI_API_KEY is not configured");
  }

  // 🆕 构建包含方向检测的提示词
  const analysisPrompt = buildAnalysisPromptWithOrientation(analysisType);

  // ⏱️ 创建超时控制器（30秒超时）
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch(`${GPTSAPI_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: GPTSAPI_MODEL,
        messages: [
          {
            role: "system",
            content:
              "你是一个专业的时尚和服装分析师，具有丰富的服装识别和搭配经验。你还擅长判断衣物照片的拍摄方向是否正确。请基于图片进行准确的分析。",
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: analysisPrompt,
              },
              {
                type: "image_url",
                image_url: {
                  url: imageUrl,
                },
              },
            ],
          },
        ],
        response_format: {
          type: "json_object",
        },
        max_tokens: 1500,
        temperature: 0.3,
      }),
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ GPTsAPI error:", errorText);
      throw new Error(
        `GPTsAPI failed: ${response.status} ${response.statusText}`,
      );
    }

    const data = await response.json();

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error("Invalid GPTsAPI response format");
    }

    const content = data.choices[0].message.content;

    try {
      const parsedResult = JSON.parse(content);
      console.log("✅ GPTsAPI analysis parsed successfully");
      console.log("🧭 Orientation result:", parsedResult.orientation);
      return parsedResult;
    } catch (parseError) {
      console.warn("⚠️ Failed to parse GPTsAPI JSON response:", content);
      throw new Error("Failed to parse AI response");
    }
  } catch (error) {
    clearTimeout(timeoutId);

    if (error.name === "AbortError") {
      console.error("⏱️ GPTsAPI request timeout after 30 seconds");
      throw new Error("AI分析超时（30秒），请重试");
    }

    console.error("❌ GPTsAPI analysis failed:", error);
    throw error;
  }
}

/**
 * 🆕 构建包含方向检测的分析提示词
 */
function buildAnalysisPromptWithOrientation(analysisType) {
  return `
请仔细分析这张衣物图片,提供准确的分类和详细信息，同时检测照片方向是否正确。

📋 **第一部分：衣物分析**

分类规则（严格按照以下ID对应）：
1 = 上装：T恤、衬衫、毛衣、背心、吊带、卫衣等
2 = 下装：牛仔裤、运动裤、短裤、长裤、裙子等
3 = 鞋子：运动鞋、皮鞋、高跟鞋、靴子、凉鞋、拖鞋等
4 = 包包：手提包、背包、钱包、行李箱等
5 = 配饰：帽子、眼镜、手表、项链、围巾等  
6 = 外套：夹克、大衣、风衣、羽绒服等
7 = 套装：西装、连衣裙、睡衣套装等

颜色描述要求（必须使用精准的颜色名称）：
- 黑白系：纯黑、纯白、象牙白、米白
- 灰色系：深灰、浅灰、灰色
- 米色系：米色、驼色、卡其色
- 红色系：大红、橘红、砖红、酒红、粉红、玫红
- 黄橙色系：橙色、姜黄、柠檬黄、金黄
- 绿色系：草绿、墨绿、橄榄绿、薄荷绿
- 蓝色系：天蓝、深蓝、宝蓝、藏青
- 紫色系：紫色、淡紫、深紫
- 棕色系：棕色、咖啡色、巧克力色

**季节判断规则（必须从以下4个选项中选择1个）：**
- **spring（春季）**：适合15-22°C，轻薄透气的衣物，如薄外套、长袖T恤、轻薄针织衫等
- **summer（夏季）**：适合23°C以上，短袖、短裤、裙子、凉鞋、透气材质等
- **autumn（秋季）**：适合10-18°C，中等厚度外套、长袖衬衫、牛仔裤、薄毛衣等
- **winter（冬季）**：适合10°C以下，羽绒服、厚大衣、厚毛衣、长靴等

⚠️ **名称规范**（重要）：
- 名称必须是客观的衣物描述，格式："颜色+类别"，例如："黑色羽绒服"、"蓝色牛仔裤"
- 禁止包含：图片中的文字、标签、品牌文字、人名、祝福语、广告语等任何非衣物本身的信息
- 只描述衣物本身，不要提及照片中的其他元素

🔥 **尺码建议规则**（重要 - 根据类别推荐正确的尺码）：

**服装类（上装、下装、外套、套装 - category_id: 1, 2, 6, 7）：**
- 推荐使用标准服装尺码：XXS, XS, S, M, L, XL, XXL, XXXL, One Size
- 如果无法判断尺码，返回 null
- ⚠️ **禁止**为服装类返回鞋码数字

**鞋类（category_id: 3）：**
- ⚠️ 注意：鞋类必须使用鞋码，不能使用服装尺码
- 美码范围：4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14
- 欧码范围：35, 35.5, 36, 36.5, 37, 37.5, 38, 38.5, 39, 39.5, 40, 40.5, 41, 41.5, 42, 42.5, 43, 43.5, 44, 44.5, 45, 45.5, 46, 46.5, 47, 47.5, 48
- 只返回数字和半码（如 "7.5", "40", "42.5"），不要加 "码" 字
- 如果无法判断鞋码，返回 null
- **禁止**为鞋类返回 XXS, XS, S, M, L, XL, XXL, XXXL 等服装尺码

**包包/配饰类（category_id: 4, 5）：**
- 可以使用：小号 (Small)、中号 (Medium)、大号 (Large)、加大号 (X-Large)、均码 (One Size)
- 如果无法判断，返回 null

🧭 **第二部分：方向检测**

## 📐 旋转角度定义

**正数 = 顺时针旋转 ⟳**  
**负数 = 逆时针旋转 ⟲**

- **90** = 顺时针旋转90度 ⟳
- **-90** = 逆时针旋转90度 ⟲
- **180** = 旋转180度

## ✅ 各类衣物的正确方向标准

### 1️⃣ **上装（T恤、衬衫、毛衣、背心、吊带、卫衣等）**

**正确方向：**
- **领口**在图片**顶部**（12点方向）
- **袖子**在图片**左右两侧**（3点、9点方向）或底部
- **下摆**在图片**底部**（6点方向）

**判断口诀：** "领口朝上，袖子两旁，下摆朝下"

**常见错误及修正：**
- 领口在右侧（3点）→ 需要 **-90°**（逆时针）
- 领口在左侧（9点）→ 需要 **90°**（顺时针）
- 领口在底部（6点）→ 需要 **180°**

### 2️⃣ **外套/套装（夹克、大衣、风衣、羽绒服、西装等）**

**正确方向：**
- 领口/衣领在图片**顶部**
- 袖子在图片**左右两侧或底部**
- 拉链或纽扣从上到下排列（从12点到6点方向）

### 3️⃣ **下装（牛仔裤、运动裤、短裤、长裤、裙子等）**

**正确方向：**
- 腰部在图片**顶部**
- 裤腿/裙摆在图片**底部**
- 拉链/纽扣在上方

### 4️⃣ **鞋子（运动鞋、皮鞋、高跟鞋、靴子、凉鞋、拖鞋等）**

## 🎯 标准摆放规则（仅两条核心规则）

**正确摆放：**
1. ✅ **两只鞋上下排列**（不是左右排列）
2. ✅ **能够看到鞋底边缘的那只鞋，鞋底边缘必须水平在底部**（6点方向）

## 🔍 判断方法（3秒快速判断）

**Step 1: 找到能看到鞋底边缘的那只鞋**
- 观察两只鞋，哪只能看到**鞋底边缘**？
- 鞋底边缘通常是一条明显的水平线或弧线

**Step 2: 检查鞋底边缘的方向和位置**
- ✅ **正确**：鞋底边缘是**水平的**，并且在图片**底部**（6点方向）
- ❌ **错误**：鞋底边缘不是水平的，或者不在底部 → 需要旋转

## 📐 旋转角度速查

**根据鞋底边缘的位置判断：**

鞋底边缘水平在底部（6点）→ **0°** （✅ 正确，不需要旋转）
鞋底边缘水平在左侧（9点）→ **-90°** （逆时针转，让9点转到6点）
鞋底边缘水平在右侧（3点）→ **90°** （顺时针转，让3点转到6点）
鞋底边缘水平在顶部（12点）→ **180°** （转半圈，让12点转到6点）

**注意：** 如果鞋底边缘不是水平的，需要先判断鞋底边缘应该在哪个位置，然后计算旋转角度

## 💡 判断口诀

**"找到鞋底边，水平放底边"**

## 🔍 鞋底边缘识别技巧

**能看到鞋底边缘的鞋特征：**
- ✅ 可以看到鞋底的边缘线条
- ✅ 鞋底边缘通常是一条明显的分界线
- ✅ 这只鞋看起来更"平"、更"展开"

**看不到鞋底边缘的鞋特征：**
- ❌ 只能看到鞋面，看不到鞋底
- ❌ 这只鞋看起来更"立"、更"收起"

**detected_features 格式示例（鞋子）：**
{
  "shoe_with_sole_edge": "能看到鞋底边缘的鞋在12点方向、顶部",
  "sole_edge_orientation": "鞋底边缘是水平的",
  "sole_edge_position": "鞋底边缘在顶部（12点），应该在底部（6点）",
  "current_arrangement": "上下排列",
  "neckline_position": null,
  "sleeves_position": null,
  "hem_position": null
}

### 5️⃣ **包包（手提包、背包、钱包、行李箱等）**

**正确方向：**
- 包口/拉链在图片**顶部**
- 包底在图片**底部**
- 手提带或背带在上方

### 6️⃣ **配饰（帽子、眼镜、手表、项链、围巾等）**

**正确方向：**
- 帽子：帽檐朝下，帽顶朝上
- 眼镜：镜片在中间，镜腿朝下或朝左右
- 手表：表盘正向，表带展开
- 项链：吊坠朝下

## 🎯 检测步骤

**Step 1: 识别衣物类别**
- 这是什么类型的衣物？（上装/下装/鞋子/包包/配饰/外套）

**Step 2: 找到关键特征**
- 上装：领口在哪里？袖子在哪里？下摆在哪里？
- 鞋子：哪只鞋能看到鞋底边缘？鞋底边缘是水平的吗？鞋底边缘在哪个位置？

**Step 3: 判断当前方向**
- 用时钟方位标注关键部位的位置（3点、6点、9点、12点）
- 检查是否符合标准方向

**Step 4: 计算旋转角度**
- 根据当前位置和目标位置计算需要旋转的角度

**Step 5: 验证判断**
- 检查文字、图案是否正向可读

## 📊 旋转方向速查表

**上装领口位置 → 旋转角度**

领口在右侧（3点）→ **-90°** （逆时针转1/4圈）
领口在左侧（9点）→ **90°** （顺时针转1/4圈）
领口在底部（6点）→ **180°** （转半圈）

**鞋子鞋底边缘位置 → 旋转角度**

鞋底边缘水平在左侧（9点）→ **-90°** （逆时针转1/4圈）
鞋底边缘水平在右侧（3点）→ **90°** （顺时针转1/4圈）
鞋底边缘水平在顶部（12点）→ **180°** （转半圈）

## ⚠️ 重要提示

1. **置信度设置建议**
   - 如果所有关键特征都能清晰识别 → confidence = 0.9-1.0
   - 如果只能看到部分特征 → confidence = 0.7-0.9
   - 如果特征模糊 → confidence = 0.5-0.7
   - 如果完全看不清 → confidence < 0.5，建议 needs_rotation = false

2. **文字和图案辅助判断**
   - 检查文字是否正向可读
   - 如果文字是横向或倒置的，说明方向不对

请严格按照以下 JSON 格式返回：

{
  "name": "颜色+衣物类别（例如：黑色羽绒服、蓝色牛仔裤，不要包含任何非衣物信息）",
  "category_id": 分类ID数字（1-7）,
  "color": "主要颜色（使用精准描述词）",
  "style": "风格",
  "material": "材质或null",
  "season": "spring 或 summer 或 autumn 或 winter（必须四选一）",
  "brand": "品牌或null",
  "size_info": "🔥 根据类别推荐的尺码（服装：S/M/L等，鞋类：鞋码数字，包包/配饰：小号/中号/大号/均码）或null",
  "confidence": 置信度（0-1的小数）,
  "storage_location": null,
  "orientation": {
    "needs_rotation": true或false,
    "suggested_rotation": 0 或 90 或 -90 或 180（严格按照上述定义），
    "confidence": 0-1的小数（根据特征清晰度设置）,
    "reason": "详细的判断理由，必须包含：1.衣物类别 2.关键部位位置（时钟方向）3.旋转方向和角度",
    "detected_features": {
      "neckline_position": "上装领口位置（例如：3点方向、右侧）或null",
      "sleeves_position": "上装袖子位置（例如：12点和6点方向、上下两端）或null",
      "hem_position": "上装下摆位置（例如：9点方向、左侧）或null",
      "shoe_with_sole_edge": "鞋子中能看到鞋底边缘的那只鞋的位置（例如：12点方向、顶部）或null",
      "sole_edge_orientation": "鞋底边缘的方向（例如：水平、竖直、倾斜）或null",
      "sole_edge_position": "鞋底边缘在图片中的位置（例如：顶部12点，应该在底部6点）或null",
      "current_arrangement": "鞋子当前排列方式（例如：上下排列、左右排列）或null"
    },
    "rotation_reasoning": "具体解释为什么选择这个旋转角度（例如：这是一双鞋→能看到鞋底边缘的鞋在顶部（12点）→鞋底边缘是水平的→应该在底部（6点）→需要旋转180°→让鞋底边缘从12点转到6点）"
  }
}

⚠️ **关键要求**：
- name 字段只能是"颜色+类别"的格式，不能包含其他任何信息
- 主要颜色必须使用精准的颜色描述词
- 季节必须确定为 spring、summer、autumn 或 winter 其中之一
- 品牌如无法识别必须返回 null
- 🔥 **size_info 必须根据类别返回正确的尺码类型：服装类用S/M/L，鞋类用鞋码数字，包包/配饰用小号/中号/大号/均码**
- 🔥 **禁止为鞋类（category_id=3）返回 S、M、L 等服装尺码**
- **orientation.suggested_rotation 必须严格遵守正负定义：正数=顺时针，负数=逆时针**
- **detected_features 必须详细列出关键部位的具体位置（时钟方向）**
- **对于鞋子，必须检查：shoe_with_sole_edge（能看到鞋底边缘的鞋在哪）、sole_edge_orientation（鞋底边缘方向）、sole_edge_position（鞋底边缘位置）、current_arrangement（当前排列）**
- **对于上装，只需要检查 neckline_position、sleeves_position、hem_position，其他字段设为null**
- **rotation_reasoning 必须清晰说明转换逻辑，强调鞋底边缘水平在底部的目标**
- **confidence 要根据特征清晰度合理设置**
`;
}

/**
 * 标准化分析结果
 */
async function standardizeAnalysisResult(gptResult) {
  // 确保必需字段存在并符合数据库要求
  const standardized = {
    name: gptResult.name || "服装单品",
    category_id: Math.min(Math.max(parseInt(gptResult.category_id) || 1, 1), 7),
    color: gptResult.color || "未知",
    brand: gptResult.brand || null,
    season: ["spring", "summer", "autumn", "winter"].includes(gptResult.season)
      ? gptResult.season
      : "spring",
    tags: Array.isArray(gptResult.tags) ? gptResult.tags : [],
    size_info: gptResult.size_info || null,
    storage_location: gptResult.storage_location || null,

    // 额外信息（不存储到数据库，用于前端显示）
    colors: Array.isArray(gptResult.colors)
      ? gptResult.colors
      : [gptResult.color || "未知"],
    style: gptResult.style || "休闲",
    material: gptResult.material || null,
    confidence: Math.min(
      Math.max(parseFloat(gptResult.confidence) || 0.85, 0),
      1,
    ),
    analysis_notes: gptResult.analysis_notes || "",

    // 云端分析标识
    cloud_analysis: true,
    ai_model: "gptsapi-gpt-4o-mini",
    analysis_version: "2.1.0-gptsapi",
  };

  console.log("📝 Standardized result:", standardized);
  return standardized;
}

/**
 * 生成 fallback 分析结果
 */
function generateFallbackAnalysis() {
  return {
    name: "服装单品",
    category_id: 1,
    color: null,
    brand: null,
    season: "spring_summer",
    tags: [],
    size_info: null,
    storage_location: null,
    confidence: 0.5,
    analysis_notes: "云端AI分析暂时不可用，请手动设置信息",
    cloud_analysis: false,
    fallback_reason: "GPTsAPI analysis failed",
  };
}
