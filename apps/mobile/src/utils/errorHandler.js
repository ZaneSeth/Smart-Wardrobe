import { Alert } from "react-native";
import { networkDiagnostics } from "./networkDiagnostics";

export class ErrorHandler {
  static isWasmError(error) {
    const wasmErrorPatterns = [
      /wasm streaming compile failed/i,
      /webassembly compilation aborted/i,
      /network error.*response body loading was aborted/i,
      /failed to fetch.*wasm/i,
      /compilation aborted/i,
      /response body loading was aborted/i, // 添加这个模式来捕获用户遇到的错误
      /webassembly.*network error/i,
      /streaming.*compile.*failed/i,
    ];

    const errorMessage = error?.message || error?.toString() || "";
    return wasmErrorPatterns.some((pattern) => pattern.test(errorMessage));
  }

  static isNetworkError(error) {
    const networkErrorPatterns = [
      /failed to fetch/i,
      /network request failed/i,
      /network error/i,
      /connection refused/i,
      /timeout/i,
      /aborted/i,
    ];

    const errorMessage = error?.message || error?.toString() || "";
    return networkErrorPatterns.some((pattern) => pattern.test(errorMessage));
  }

  static async handleError(error, context = "应用") {
    console.error(`❌ Error in ${context}:`, error);

    if (this.isWasmError(error)) {
      return this.handleWasmError(error, context);
    }

    if (this.isNetworkError(error)) {
      return this.handleNetworkError(error, context);
    }

    // 通用错误处理
    return this.handleGenericError(error, context);
  }

  static async handleWasmError(error, context) {
    console.log("🔧 Detected WASM error, running diagnostics...");

    try {
      // 运行 WASM 诊断
      const wasmResults = await networkDiagnostics.testWasmIssues();
      const failedTests = wasmResults.filter((r) => !r.success);

      let diagnosticInfo = "";
      if (failedTests.length > 0) {
        diagnosticInfo = `\n\n诊断发现 ${failedTests.length} 个问题：\n${failedTests.map((t) => `• ${t.test}: ${t.error || "失败"}`).join("\n")}`;
      }

      Alert.alert(
        "⚡ WebAssembly 编译错误",
        `应用遇到了 WASM 编译问题。这通常是由于网络连接不稳定或开发服务器问题导致的。${diagnosticInfo}`,
        [
          {
            text: "重试",
            onPress: () => {
              // 可以在这里添加重试逻辑
              console.log("User chose to retry after WASM error");
            },
          },
          {
            text: "查看解决方案",
            onPress: () => this.showWasmSolutions(),
          },
          {
            text: "取消",
            style: "cancel",
          },
        ],
      );
    } catch (diagnosticError) {
      console.error("Failed to run WASM diagnostics:", diagnosticError);
      this.showWasmSolutions();
    }
  }

  static handleNetworkError(error, context) {
    console.log("🌐 Detected network error");

    Alert.alert(
      "🌐 网络连接错误",
      `${context}遇到网络连接问题：${error.message}`,
      [
        {
          text: "重试",
          onPress: () => {
            console.log("User chose to retry after network error");
          },
        },
        {
          text: "网络诊断",
          onPress: () => this.runNetworkDiagnostics(),
        },
        {
          text: "取消",
          style: "cancel",
        },
      ],
    );
  }

  static handleGenericError(error, context) {
    console.log("❓ Generic error detected");

    Alert.alert(
      "❌ 应用错误",
      `${context}遇到了一个错误：${error.message || error.toString()}`,
      [
        {
          text: "重试",
          onPress: () => {
            console.log("User chose to retry after generic error");
          },
        },
        {
          text: "确定",
          style: "cancel",
        },
      ],
    );
  }

  static showWasmSolutions() {
    Alert.alert(
      "💡 WASM 错误解决方案",
      `这个错误通常是由于网络连接中断或开发服务器不稳定导致的。请按顺序尝试以下解决方案：

🔄 立即尝试：
1. 重新加载应用 (摇晃设备 → Reload)
2. 检查网络连接是否稳定

🛠️ 开发服务器解决方案：
3. 重启 Expo 开发服务器
   • 终端按 Ctrl+C 停止
   • 运行: expo start --clear

4. 清除所有缓存
   • 运行: npx expo start --clear --reset-cache
   • 或: expo r -c

🌐 网络问题解决方案：
5. 确保设备与电脑在同一WiFi网络
6. 检查防火墙是否阻止了连接
7. 尝试切换到其他网络
8. 如果使用隧道，尝试切换到LAN模式

🔧 高级解决方案：
9. 完全关闭应用后重新打开
10. 重启设备
11. 检查Expo CLI版本是否最新

如果问题持续存在，可能是开发环境配置问题或网络环境不稳定。`,
      [{ text: "了解", style: "default" }],
    );
  }

  static async runNetworkDiagnostics() {
    try {
      console.log("🔍 Running network diagnostics from error handler...");
      const results = await networkDiagnostics.testConnection();
      const failedTests = results.filter((r) => !r.success);

      if (failedTests.length > 0) {
        Alert.alert(
          "🔍 网络诊断结果",
          `发现 ${failedTests.length} 个网络问题：\n${failedTests.map((t) => `• ${t.test}: ${t.error || "失败"}`).join("\n")}\n\n建议检查网络连接和开发服务器状态。`,
          [{ text: "了解", style: "default" }],
        );
      } else {
        Alert.alert(
          "🔍 网络诊断结果",
          "网络连接测试全部通过，问题可能是临时的。请重试操作。",
          [{ text: "了解", style: "default" }],
        );
      }
    } catch (diagnosticError) {
      console.error("Network diagnostics failed:", diagnosticError);
      Alert.alert("诊断失败", "无法运行网络诊断，请手动检查网络连接。", [
        { text: "了解", style: "default" },
      ]);
    }
  }

  // 手动触发WASM错误处理（用于测试）
  static async triggerWasmErrorHandling() {
    console.log("🔧 Manually triggering WASM error handling...");
    const wasmError = new Error(
      "WebAssembly compilation aborted: Network error: Response body loading was aborted",
    );
    await this.handleError(wasmError, "手动测试");
  }

  // 全局错误边界处理
  static setupGlobalErrorHandler() {
    const originalConsoleError = console.error;
    console.error = (...args) => {
      // 检查是否是 WASM 错误
      const errorMessage = args.join(" ");
      if (this.isWasmError({ message: errorMessage })) {
        console.log("🔧 Global WASM error detected:", errorMessage);
        // 可以在这里添加全局 WASM 错误处理逻辑
      }

      // 调用原始的 console.error
      originalConsoleError.apply(console, args);
    };
  }
}

// 自动设置全局错误处理
ErrorHandler.setupGlobalErrorHandler();
