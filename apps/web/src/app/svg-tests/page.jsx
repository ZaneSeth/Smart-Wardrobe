"use client";

export default function SVGTestsIndexPage() {
  const testPages = [
    {
      title: "🎨 SVG处理完整验证测试",
      description: "验证完整的抠图+SVG背景添加流程，无Canvas依赖",
      link: "/test-svg-processing-fix",
      status: "✅ 已更新",
    },
    {
      title: "🔍 背景添加尺寸追踪测试（SVG专用）",
      description: "验证SVG和API方案的尺寸保持情况",
      link: "/test-background-size-tracking",
      status: "✅ 已更新",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          {/* 页面标题 */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              🧪 SVG处理测试套件
            </h1>
            <p className="text-gray-600 mb-4">
              已移除Canvas相关功能的测试页面集合，专注于SVG处理和验证
            </p>

            {/* 更新说明 */}
            <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4 mb-6">
              <h3 className="text-lg font-semibold text-green-800 mb-2">
                🔧 更新内容
              </h3>
              <ul className="text-sm text-green-700 space-y-1">
                <li>
                  🚫 <strong>已移除</strong>：所有Canvas相关的测试按钮和功能
                </li>
                <li>
                  ✅ <strong>保留</strong>：Replicate抠图 + SVG背景添加流程
                </li>
                <li>
                  🎯 <strong>专注</strong>：SVG处理的稳定性和尺寸保持验证
                </li>
                <li>
                  📱 <strong>优化</strong>：移动端兼容性和无依赖处理
                </li>
              </ul>
            </div>
          </div>

          {/* 测试页面列表 */}
          <div className="grid md:grid-cols-1 gap-6">
            {testPages.map((page, index) => (
              <div
                key={index}
                className="border rounded-lg p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-xl font-semibold text-gray-900">
                    {page.title}
                  </h3>
                  <span className="text-sm text-green-600 bg-green-50 px-2 py-1 rounded">
                    {page.status}
                  </span>
                </div>

                <p className="text-gray-600 mb-4">{page.description}</p>

                <a
                  href={page.link}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  🚀 打开测试页面
                  <svg
                    className="ml-2 w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                    />
                  </svg>
                </a>
              </div>
            ))}
          </div>

          {/* 底部说明 */}
          <div className="mt-8 border-t pt-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">🎯 测试重点</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• 验证完整的抠图+背景添加流程正常工作</li>
                  <li>• 确认SVG处理不再出现Canvas依赖错误</li>
                  <li>• 验证图片尺寸在处理过程中保持一致</li>
                  <li>• 检查输出数据格式和类型标记</li>
                  <li>• 确保移动端和Web端的兼容性</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">✅ 期望结果</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>
                    • <span className="text-green-600">抠图成功</span>
                    ：透明背景图片
                  </li>
                  <li>
                    • <span className="text-green-600">背景替换</span>
                    ：新背景色成功应用
                  </li>
                  <li>
                    • <span className="text-green-600">尺寸验证</span>：原始尺寸
                    = 结果尺寸
                  </li>
                  <li>
                    • <span className="text-green-600">无依赖</span>
                    ：Canvas依赖已移除
                  </li>
                  <li>
                    • <span className="text-green-600">格式正确</span>
                    ：PNG格式输出
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
