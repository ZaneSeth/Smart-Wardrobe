"use client";

import { useState } from "react";

export default function FixAnimationWarning() {
  const [selectedSolution, setSelectedSolution] = useState(null);

  const solutions = [
    {
      id: "expo-app",
      title: "🎯 主要解决方案: 使用 Anything 原生应用",
      description:
        "从 Expo Go 切换到 Anything 原生应用可以解决大多数原生模块警告",
      priority: "high",
      steps: [
        "下载并安装 Anything 原生应用",
        "重新扫描 QR 码连接到 Anything 应用",
        "测试动画功能是否正常工作",
        "如果仍有问题，尝试其他解决方案",
      ],
      pros: [
        "✅ 完全支持原生动画模块",
        "✅ 更好的性能表现",
        "✅ 支持更多原生功能",
        "✅ 与生产环境更接近",
      ],
      technical:
        "Anything 原生应用包含完整的 react-native-reanimated 和其他动画模块支持",
    },
    {
      id: "ignore-warning",
      title: "⚠️ 临时方案: 忽略警告（功能仍然正常）",
      description: "这个警告不会影响应用功能，动画会自动降级为 JS 驱动",
      priority: "medium",
      steps: [
        "确认动画功能仍然正常工作",
        "观察是否有性能问题",
        "如果影响用户体验，再采用其他方案",
      ],
      pros: ["✅ 应用功能不受影响", "✅ 动画会自动降级", "✅ 无需修改代码"],
      cons: ["❌ 动画性能可能稍差", "❌ 控制台有警告信息"],
      technical:
        "JavaScript 驱动的动画在大多数情况下表现良好，只是性能稍逊于原生驱动",
    },
    {
      id: "platform-check",
      title: "🔧 技术方案: 平台检测与条件动画",
      description: "通过代码修改，根据平台条件使用动画",
      priority: "medium",
      steps: [
        "使用提供的动画工具函数",
        "在关键动画组件中添加平台检测",
        "测试不同平台的动画效果",
      ],
      pros: ["✅ 消除警告信息", "✅ 跨平台兼容性好", "✅ 可以精细控制动画行为"],
      cons: ["❌ 需要修改现有代码", "❌ 增加代码复杂度"],
      technical:
        "已为你创建了 /apps/mobile/src/utils/animationUtils.js 工具文件",
    },
    {
      id: "library-update",
      title: "📦 依赖方案: 检查第三方库",
      description: "警告可能来自第三方库，检查并更新相关依赖",
      priority: "low",
      steps: [
        "检查 package.json 中的动画相关依赖",
        "更新 react-native-reanimated 到最新版本",
        "检查 Expo SDK 版本兼容性",
        "清理缓存并重新启动",
      ],
      pros: ["✅ 从根源解决问题", "✅ 获得最新功能和修复"],
      cons: ["❌ 可能引入其他兼容性问题", "❌ 需要测试所有功能"],
      technical:
        "常见的动画库包括: react-native-reanimated, lottie-react-native 等",
    },
  ];

  const renderSolution = (solution) => (
    <div
      key={solution.id}
      className={`bg-white rounded-lg shadow-md border-2 cursor-pointer transition-all duration-200 ${
        selectedSolution === solution.id
          ? "border-blue-500 shadow-lg"
          : "border-gray-200 hover:border-gray-300"
      }`}
      onClick={() =>
        setSelectedSolution(
          selectedSolution === solution.id ? null : solution.id,
        )
      }
    >
      {/* 头部 */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              {solution.title}
            </h3>
            <p className="text-gray-600">{solution.description}</p>
          </div>
          <div className="ml-4 flex items-center gap-2">
            <span
              className={`px-2 py-1 rounded-full text-xs font-medium ${
                solution.priority === "high"
                  ? "bg-red-100 text-red-700"
                  : solution.priority === "medium"
                    ? "bg-yellow-100 text-yellow-700"
                    : "bg-gray-100 text-gray-700"
              }`}
            >
              {solution.priority === "high"
                ? "推荐"
                : solution.priority === "medium"
                  ? "可选"
                  : "备选"}
            </span>
            <span className="text-gray-400">
              {selectedSolution === solution.id ? "▼" : "▶"}
            </span>
          </div>
        </div>
      </div>

      {/* 详细信息 */}
      {selectedSolution === solution.id && (
        <div className="p-6 bg-gray-50">
          {/* 操作步骤 */}
          <div className="mb-6">
            <h4 className="font-semibold text-gray-800 mb-3">📋 操作步骤</h4>
            <div className="space-y-2">
              {solution.steps.map((step, index) => (
                <div key={index} className="flex items-start">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm mr-3 mt-0.5">
                    {index + 1}
                  </span>
                  <span className="text-gray-700">{step}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 优缺点 */}
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            {solution.pros && (
              <div>
                <h4 className="font-semibold text-green-700 mb-3">✅ 优点</h4>
                <ul className="space-y-1">
                  {solution.pros.map((pro, index) => (
                    <li key={index} className="text-sm text-gray-700">
                      {pro}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {solution.cons && (
              <div>
                <h4 className="font-semibold text-red-700 mb-3">❌ 注意事项</h4>
                <ul className="space-y-1">
                  {solution.cons.map((con, index) => (
                    <li key={index} className="text-sm text-gray-700">
                      {con}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* 技术详情 */}
          <div className="bg-white rounded-lg p-4 border-l-4 border-blue-500">
            <h4 className="font-semibold text-gray-800 mb-2">🔧 技术说明</h4>
            <p className="text-sm text-gray-600">{solution.technical}</p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* 头部 */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            🎨 动画模块警告修复指南
          </h1>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <h2 className="font-semibold text-yellow-800 mb-2">
              ⚠️ 你遇到的警告:
            </h2>
            <code className="text-sm text-yellow-700 block bg-yellow-100 p-3 rounded font-mono">
              Animated: `useNativeDriver` is not supported because the native
              animated module is missing. Falling back to JS-based animation.
            </code>
          </div>
          <p className="text-gray-600">
            这个警告出现是因为应用运行环境不完全支持原生动画模块。虽然
            <span className="font-semibold">不会影响应用功能</span>
            ，但我们提供了几种解决方案来优化体验。
          </p>
        </div>

        {/* 快速诊断 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">🔍 快速诊断</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl mb-2">📱</div>
              <h3 className="font-semibold text-blue-700">运行环境</h3>
              <p className="text-sm text-blue-600">Expo Go 或开发环境限制</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl mb-2">⚡</div>
              <h3 className="font-semibold text-green-700">功能状态</h3>
              <p className="text-sm text-green-600">动画正常，性能稍差</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl mb-2">🎯</div>
              <h3 className="font-semibold text-purple-700">推荐方案</h3>
              <p className="text-sm text-purple-600">使用 Anything 原生应用</p>
            </div>
          </div>
        </div>

        {/* 解决方案列表 */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-800">💡 解决方案</h2>
          {solutions.map(renderSolution)}
        </div>

        {/* 附加信息 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mt-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">📚 深入了解</h2>

          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">
                🤔 为什么出现这个警告？
              </h3>
              <p className="text-gray-600 text-sm mb-4">
                React Native 的动画系统有两种驱动模式：JavaScript
                驱动和原生驱动。 原生驱动性能更好，但需要完整的原生模块支持。在
                Expo Go 或某些开发环境中，
                部分原生模块可能不可用，因此系统会自动降级到 JavaScript 驱动。
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-800 mb-2">
                📈 Smart Wardrobe 中的动画
              </h3>
              <p className="text-gray-600 text-sm mb-2">
                你的应用主要使用了
                react-native-reanimated（新一代动画库），这些动画大多数情况下不会受到影响：
              </p>
              <ul className="text-sm text-gray-600 ml-4 space-y-1">
                <li>• 搜索提示的淡入淡出动画</li>
                <li>• 添加衣物的步骤转场</li>
                <li>• 键盘避让的平滑动画</li>
                <li>• 各种 entering/exiting 动画</li>
              </ul>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-800 mb-2">
                💻 开发者信息
              </h3>
              <div className="text-sm text-blue-700 space-y-2">
                <p>
                  • 已创建动画工具:{" "}
                  <code>/apps/mobile/src/utils/animationUtils.js</code>
                </p>
                <p>• 当前使用: react-native-reanimated (推荐)</p>
                <p>• 环境检测: 自动适配 iOS/Android/Web</p>
                <p>
                  • 查看详细分析:
                  <a
                    href="/anything-app-impact-assessment"
                    className="underline ml-1"
                  >
                    Anything应用影响评估
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 底部提示 */}
        <div className="text-center mt-8 text-gray-500 text-sm">
          <p>💡 如果问题仍然存在，可以在聊天中询问更具体的技术支持</p>
        </div>
      </div>
    </div>
  );
}
