import { useAuth } from "@/utils/auth/useAuth";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ErrorHandler } from "@/utils/errorHandler";
import useSettingsStore from "@/utils/settingsStore"; // 🔥 新增

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 30, // 30 minutes (之前是 cacheTime)
      retry: 1,
      refetchOnWindowFocus: false,
      // onError 在 React Query v5 中已移除，建议在组件级别处理错误
    },
    mutations: {
      // onError 在 React Query v5 中已移除，建议在组件级别处理错误
    },
  },
});

export default function RootLayout() {
  const { initiate, isReady } = useAuth();
  const { loadSizeStandard, loadCustomStorageLocations } = useSettingsStore(); // 🔥 新增

  useEffect(() => {
    initiate();
  }, [initiate]);

  useEffect(() => {
    if (isReady) {
      SplashScreen.hideAsync();
    }
  }, [isReady]);

  // 🔥 新增：在应用启动时加载用户设置
  useEffect(() => {
    const loadSettings = async () => {
      await Promise.all([loadSizeStandard(), loadCustomStorageLocations()]);
    };

    loadSettings();
  }, []);

  // 🔥 新增：在应用启动时初始化 global.onClothingSelected 占位符
  useEffect(() => {
    if (!global.onClothingSelected) {
      global.onClothingSelected = (selectedClothing) => {
        // Placeholder callback
      };
    }
  }, []);

  useEffect(() => {
    // 设置全局错误处理
    // 捕获未处理的 Promise 拒绝
    const handleUnhandledRejection = (event) => {
      console.error("🚨 Unhandled Promise Rejection:", event.reason);
      if (
        ErrorHandler.isWasmError(event.reason) ||
        ErrorHandler.isNetworkError(event.reason)
      ) {
        ErrorHandler.handleError(event.reason, "应用");
      } else {
        // 防止未处理的 Promise rejection 导致闪退
        console.error("⚠️ Unhandled error caught:", event.reason);
      }
      // 阻止默认行为（避免闪退）
      event.preventDefault?.();
    };
    
    // 添加未处理的 Promise rejection 监听器
    if (typeof window !== 'undefined') {
      window.addEventListener?.('unhandledrejection', handleUnhandledRejection);
    }

    // 在 React Native 中，我们需要监听全局错误
    const originalErrorHandler = global.ErrorUtils?.getGlobalHandler();

    global.ErrorUtils?.setGlobalHandler((error, isFatal) => {
      console.error("🚨 Global error:", error, "Fatal:", isFatal);

      // 检查是否是 WASM 或网络错误
      if (
        ErrorHandler.isWasmError(error) ||
        ErrorHandler.isNetworkError(error)
      ) {
        ErrorHandler.handleError(error, "应用");
      }

      // 调用原始错误处理器
      if (originalErrorHandler) {
        originalErrorHandler(error, isFatal);
      }
    });

    // 清理函数
    return () => {
      if (originalErrorHandler) {
        global.ErrorUtils?.setGlobalHandler(originalErrorHandler);
      }
      // 移除 Promise rejection 监听器
      if (typeof window !== 'undefined') {
        window.removeEventListener?.('unhandledrejection', handleUnhandledRejection);
      }
    };
  }, []);

  if (!isReady) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Stack screenOptions={{ headerShown: false }}>
          {/* 移除 initialRouteName 和显式的 Screen 声明，让路由器自动发现 */}
        </Stack>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
