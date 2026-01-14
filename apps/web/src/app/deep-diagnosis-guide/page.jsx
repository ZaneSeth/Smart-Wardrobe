"use client";

export default function DeepDiagnosisGuidePage() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl shadow-xl p-8 mb-8 text-white">
          <h1 className="text-4xl font-bold mb-4">🔍 深度问题诊断指南</h1>
          <p className="text-lg text-purple-100">
            通过详细日志定位"选完图片没反应"的真正原因
          </p>
        </div>

        {/* What Changed */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            ✅ 已添加的诊断日志
          </h2>

          <div className="space-y-4">
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
              <h3 className="font-semibold text-blue-900 mb-2">
                📍 try-on.jsx (试衣页面)
              </h3>
              <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside ml-2">
                <li>记录 global.onClothingSelected 的设置和清理</li>
                <li>记录回调被调用时的完整数据</li>
                <li>验证数据类型和长度</li>
                <li>记录 setSelectedClothing 调用</li>
              </ul>
            </div>

            <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded">
              <h3 className="font-semibold text-green-900 mb-2">
                📍 wardrobe-selection.jsx (选择页面)
              </h3>
              <ul className="text-sm text-green-800 space-y-1 list-disc list-inside ml-2">
                <li>记录确认按钮点击</li>
                <li>记录选中的ID和可用衣物数量</li>
                <li>记录过滤后的完整对象</li>
                <li>验证global.onClothingSelected存在性</li>
                <li>捕获回调调用过程中的错误</li>
                <li>添加成功提示弹窗</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Step-by-Step Testing */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            🧪 详细测试步骤
          </h2>

          <div className="space-y-6">
            {/* Step 1 */}
            <div className="border-l-4 border-purple-500 pl-4">
              <h3 className="text-lg font-bold text-purple-900 mb-2">
                步骤 1: 重启应用并打开控制台
              </h3>
              <div className="bg-purple-50 p-4 rounded mb-2">
                <p className="text-sm text-purple-800 mb-2">
                  <strong>操作：</strong>
                </p>
                <ol className="text-sm text-purple-800 list-decimal list-inside space-y-1 ml-2">
                  <li>完全停止开发服务器（Ctrl+C）</li>
                  <li>重新启动服务器</li>
                  <li>在浏览器中打开开发者工具（F12）</li>
                  <li>切换到 Console 标签页</li>
                  <li>清空现有日志（右键 → Clear console）</li>
                </ol>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                <p className="text-sm text-yellow-800">
                  <strong>预期输出：</strong> 无
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="border-l-4 border-blue-500 pl-4">
              <h3 className="text-lg font-bold text-blue-900 mb-2">
                步骤 2: 打开试衣页面
              </h3>
              <div className="bg-blue-50 p-4 rounded mb-2">
                <p className="text-sm text-blue-800 mb-2">
                  <strong>操作：</strong>
                </p>
                <ol className="text-sm text-blue-800 list-decimal list-inside space-y-1 ml-2">
                  <li>点击底部导航栏的"试衣"图标</li>
                  <li>等待页面完全加载</li>
                  <li>检查控制台日志</li>
                </ol>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                <p className="text-sm text-yellow-800 mb-2">
                  <strong>预期输出：</strong>
                </p>
                <code className="text-xs bg-yellow-100 px-2 py-1 rounded block">
                  🔧 [Try-On] Setting up global.onClothingSelected callback
                </code>
              </div>
              <div className="bg-red-50 border border-red-200 rounded p-3 mt-2">
                <p className="text-sm text-red-800">
                  <strong>❌ 如果没有看到这条日志：</strong> 说明 try-on.jsx 的
                  useEffect 没有执行，可能是页面没有加载或代码有错误
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="border-l-4 border-green-500 pl-4">
              <h3 className="text-lg font-bold text-green-900 mb-2">
                步骤 3: 上传人物照片
              </h3>
              <div className="bg-green-50 p-4 rounded mb-2">
                <p className="text-sm text-green-800 mb-2">
                  <strong>操作：</strong>
                </p>
                <ol className="text-sm text-green-800 list-decimal list-inside space-y-1 ml-2">
                  <li>点击上传按钮</li>
                  <li>选择一张人物照片</li>
                  <li>等待上传完成</li>
                </ol>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                <p className="text-sm text-yellow-800">
                  <strong>预期：</strong> 照片显示在页面上，并出现"选择服装"按钮
                </p>
              </div>
            </div>

            {/* Step 4 */}
            <div className="border-l-4 border-orange-500 pl-4">
              <h3 className="text-lg font-bold text-orange-900 mb-2">
                步骤 4: 点击"选择服装"
              </h3>
              <div className="bg-orange-50 p-4 rounded mb-2">
                <p className="text-sm text-orange-800 mb-2">
                  <strong>操作：</strong>
                </p>
                <ol className="text-sm text-orange-800 list-decimal list-inside space-y-1 ml-2">
                  <li>点击"选择服装"按钮</li>
                  <li>选择"从衣橱选择"</li>
                  <li>等待跳转</li>
                </ol>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                <p className="text-sm text-yellow-800">
                  <strong>预期：</strong> 跳转到衣橱选择页面
                </p>
              </div>
            </div>

            {/* Step 5 */}
            <div className="border-l-4 border-pink-500 pl-4">
              <h3 className="text-lg font-bold text-pink-900 mb-2">
                步骤 5: 选择衣物
              </h3>
              <div className="bg-pink-50 p-4 rounded mb-2">
                <p className="text-sm text-pink-800 mb-2">
                  <strong>操作：</strong>
                </p>
                <ol className="text-sm text-pink-800 list-decimal list-inside space-y-1 ml-2">
                  <li>等待衣物列表加载</li>
                  <li>点击选择2-3件衣物</li>
                  <li>检查控制台是否有加载日志</li>
                </ol>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                <p className="text-sm text-yellow-800 mb-2">
                  <strong>预期输出：</strong>
                </p>
                <code className="text-xs bg-yellow-100 px-2 py-1 rounded block mb-1">
                  🔍 Fetching clothing items from API...
                </code>
                <code className="text-xs bg-yellow-100 px-2 py-1 rounded block mb-1">
                  📦 API response structure: ...
                </code>
                <code className="text-xs bg-yellow-100 px-2 py-1 rounded block">
                  📦 Items count: ...
                </code>
              </div>
            </div>

            {/* Step 6 - CRITICAL */}
            <div className="border-l-4 border-red-500 pl-4">
              <h3 className="text-lg font-bold text-red-900 mb-2">
                ⚠️ 步骤 6: 点击"确认选择"按钮（关键步骤）
              </h3>
              <div className="bg-red-50 p-4 rounded mb-2">
                <p className="text-sm text-red-800 mb-2">
                  <strong>操作：</strong>
                </p>
                <ol className="text-sm text-red-800 list-decimal list-inside space-y-1 ml-2">
                  <li>点击底部的"确认选择 (N件)"按钮</li>
                  <li>
                    <strong>立即查看控制台日志</strong>
                  </li>
                  <li>检查是否出现弹窗</li>
                </ol>
              </div>

              <div className="bg-green-100 border border-green-300 rounded p-4 mb-2">
                <p className="text-sm text-green-900 mb-2 font-bold">
                  ✅ 正常流程（应该看到的日志）：
                </p>
                <div className="space-y-1">
                  <code className="text-xs bg-white px-2 py-1 rounded block">
                    🔘 [Wardrobe-Selection] handleConfirmSelection called
                  </code>
                  <code className="text-xs bg-white px-2 py-1 rounded block">
                    🔘 [Wardrobe-Selection] selectedClothing IDs: [1, 2]
                  </code>
                  <code className="text-xs bg-white px-2 py-1 rounded block">
                    🔘 [Wardrobe-Selection] clothingItems available: 10
                  </code>
                  <code className="text-xs bg-white px-2 py-1 rounded block">
                    ✅ [Wardrobe-Selection] Filtered objects: 2
                  </code>
                  <code className="text-xs bg-white px-2 py-1 rounded block">
                    📊 [Wardrobe-Selection] Selected objects: [&#123;...&#125;,
                    &#123;...&#125;]
                  </code>
                  <code className="text-xs bg-white px-2 py-1 rounded block">
                    🎯 [Wardrobe-Selection] Calling global.onClothingSelected
                  </code>
                  <code className="text-xs bg-white px-2 py-1 rounded block">
                    ✅ [Wardrobe-Selection] global.onClothingSelected called
                    successfully
                  </code>
                  <code className="text-xs bg-white px-2 py-1 rounded block">
                    🎯 [Try-On] global.onClothingSelected called!
                  </code>
                  <code className="text-xs bg-white px-2 py-1 rounded block">
                    📦 [Try-On] Received data type: object
                  </code>
                  <code className="text-xs bg-white px-2 py-1 rounded block">
                    📦 [Try-On] Is array: true
                  </code>
                  <code className="text-xs bg-white px-2 py-1 rounded block">
                    📦 [Try-On] Data length: 2
                  </code>
                  <code className="text-xs bg-white px-2 py-1 rounded block">
                    ✅ [Try-On] setSelectedClothing called successfully
                  </code>
                  <code className="text-xs bg-white px-2 py-1 rounded block">
                    🚀 [Wardrobe-Selection] Navigating back to try-on
                  </code>
                </div>
                <div className="mt-3 bg-green-200 p-2 rounded">
                  <p className="text-xs text-green-900 font-bold">
                    同时应该出现弹窗："选择成功 - 已选择 N
                    件衣物，正在返回试衣页面..."
                  </p>
                </div>
              </div>

              <div className="bg-red-100 border border-red-300 rounded p-4">
                <p className="text-sm text-red-900 mb-2 font-bold">
                  ❌ 异常情况分析：
                </p>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-bold text-red-800 mb-1">
                      1. 如果完全没有日志输出：
                    </p>
                    <p className="text-xs text-red-700 ml-2">
                      → 按钮的 onPress 没有触发
                      <br />→ 检查是否点击了正确的按钮
                      <br />→ 检查按钮是否被其他元素覆盖
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-red-800 mb-1">
                      2. 如果看到"handleConfirmSelection called"但后续没有日志：
                    </p>
                    <p className="text-xs text-red-700 ml-2">
                      → clothingItems 数组可能为空
                      <br />→ 检查数据加载是否成功
                      <br />→ 查看前面的加载日志
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-red-800 mb-1">
                      3. 如果看到"Filtered objects: 0"：
                    </p>
                    <p className="text-xs text-red-700 ml-2">
                      → 选中的ID与实际衣物ID不匹配
                      <br />→ 数据可能在加载过程中丢失
                      <br />→ 应该会弹出"未找到选中的衣物数据"提示
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-red-800 mb-1">
                      4. 如果看到"global.onClothingSelected is not a function"：
                    </p>
                    <p className="text-xs text-red-700 ml-2">
                      → try-on 页面的 useEffect 没有执行
                      <br />→ 或者在页面卸载时被清理了
                      <br />→ 需要先返回试衣页面确认回调设置成功
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-red-800 mb-1">
                      5. 如果只看到 Wardrobe-Selection 日志，没有 Try-On 日志：
                    </p>
                    <p className="text-xs text-red-700 ml-2">
                      → global.onClothingSelected 调用失败
                      <br />→ 或者 try-on 页面已经被卸载
                      <br />→ 这是最可能的问题所在
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Next Actions */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl shadow-xl p-8 text-white">
          <h2 className="text-2xl font-bold mb-4">📋 完成测试后的行动</h2>

          <div className="space-y-4">
            <div className="bg-white/10 rounded-lg p-4">
              <h3 className="font-bold mb-2">✅ 如果所有日志都正常：</h3>
              <p className="text-sm text-indigo-100">
                说明数据传递成功！检查 TryOnButton
                组件是否正确显示选中的衣物数量。
              </p>
            </div>

            <div className="bg-white/10 rounded-lg p-4">
              <h3 className="font-bold mb-2">❌ 如果在某个步骤卡住：</h3>
              <p className="text-sm text-indigo-100 mb-2">
                1. 截图控制台日志（包括所有输出）
                <br />
                2. 记录卡在哪一步
                <br />
                3. 记录实际看到的现象
                <br />
                4. 继续与我对话，分享这些信息
              </p>
            </div>

            <div className="bg-white/10 rounded-lg p-4">
              <h3 className="font-bold mb-2">🔍 需要更多诊断：</h3>
              <p className="text-sm text-indigo-100">
                可以使用浏览器开发者工具的 React DevTools 查看组件状态和 props。
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
