import { useEffect, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import quickAddEventBus from "@/utils/quickAddEventBus"; // 🔥 新增导入

export function useStepLogger(step) {
  useEffect(() => {
    console.log("🔄 Step changed to:", step);
  }, [step]);
}

export function useFocusReset(step, resetToInitialState) {
  useFocusEffect(
    useCallback(() => {
      // 🔥 修改：如果有快速添加数据，则跳过重置（让 add-item.jsx 中的 useFocusEffect 处理）
      if (quickAddEventBus.hasPendingData()) {
        console.log("📦 检测到快速添加数据，跳过自动重置");
        return;
      }

      const timeoutId = setTimeout(() => {
        if (
          step !== "select" &&
          step !== "library-options" &&
          step !== "camera" &&
          step !== "edit" &&
          step !== "form" &&
          step !== "batch"
        ) {
          console.log(
            "🔄 Resetting add-item state to initial on component focus, current step:",
            step,
          );
          resetToInitialState();
        }
      }, 100);

      return () => clearTimeout(timeoutId);
    }, [step, resetToInitialState]),
  );
}
