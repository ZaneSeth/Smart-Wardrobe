import { Alert } from "react-native";

export const fixDuplicateUrls = async (setFixing, setFixResults, onSuccess) => {
  setFixing(true);
  setFixResults(null);

  try {
    console.log("🔧 [GradientTest] Starting URL fix...");
    const response = await fetch("/api/clothing/fix-duplicate-urls", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`修复失败: ${response.status}`);
    }

    const result = await response.json();
    console.log("✅ [GradientTest] Fix completed:", result);

    setFixResults(result);

    if (result.fixed > 0) {
      // 修复成功后重新加载数据
      setTimeout(() => {
        onSuccess();
      }, 1000);
    }
  } catch (error) {
    console.error("❌ [GradientTest] Fix failed:", error);
    Alert.alert("修复失败", error.message || "请重试");
  } finally {
    setFixing(false);
  }
};
