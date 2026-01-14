"use client";

export default function TryOnFixGuidePage() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            🔧 试衣模块修复指南
          </h1>

          <div className="space-y-6">
            {/* 问题说明 */}
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h2 className="font-semibold text-red-900 mb-2">❌ 问题</h2>
              <p className="text-sm text-red-800">
                选择衣物并点击"确认选择"后，试衣按钮无法正常工作，无法开始试衣。
              </p>
            </div>

            {/* 原因分析 */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h2 className="font-semibold text-yellow-900 mb-2">
                🔍 原因分析
              </h2>
              <div className="text-sm text-yellow-800 space-y-2">
                <p>
                  <strong>数据格式不匹配：</strong>
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    <code className="bg-yellow-100 px-1 rounded">
                      wardrobe-selection.jsx
                    </code>{" "}
                    传递:{" "}
                    <code className="bg-yellow-100 px-1 rounded">
                      [1, 2, 3]
                    </code>{" "}
                    （ID数组）
                  </li>
                  <li>
                    <code className="bg-yellow-100 px-1 rounded">
                      TryOnButton.jsx
                    </code>{" "}
                    需要:{" "}
                    <code className="bg-yellow-100 px-1 rounded">
                      [&#123;id, name, image_url, ...&#125;]
                    </code>{" "}
                    （对象数组）
                  </li>
                </ul>
              </div>
            </div>

            {/* 修复步骤 */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h2 className="font-semibold text-green-900 mb-3">✅ 修复步骤</h2>

              <div className="text-sm text-green-800 space-y-4">
                <div>
                  <p className="font-semibold mb-2">
                    1. 找到 handleConfirmSelection 函数
                  </p>
                  <p className="mb-2">
                    文件位置:{" "}
                    <code className="bg-green-100 px-1 rounded">
                      /apps/mobile/src/app/wardrobe-selection.jsx
                    </code>
                  </p>
                  <p className="mb-2">大约在第 190 行</p>
                </div>

                <div>
                  <p className="font-semibold mb-2">2. 替换函数代码</p>
                  <div className="bg-white border border-green-300 rounded p-3 font-mono text-xs overflow-x-auto">
                    <pre>{`const handleConfirmSelection = () => {
  // 🔥 修复：获取完整的衣物对象，而不是只传递ID
  const selectedClothingObjects = clothingItems.filter((item) =>
    selectedClothing.includes(item.id)
  );

  console.log("✅ 确认选择的衣物:", selectedClothingObjects);
  console.log("📊 选择数量:", selectedClothingObjects.length);

  // 验证数据完整性
  if (selectedClothingObjects.length === 0) {
    Alert.alert("提示", "未找到选中的衣物数据，请重新选择");
    return;
  }

  // 跳转到虚拟试衣页面并传递选择的衣物完整对象
  if (global.onClothingSelected) {
    global.onClothingSelected(selectedClothingObjects);
  }

  // 跳转到虚拟试衣页面
  router.push("/(tabs)/try-on");
};`}</pre>
                  </div>
                </div>

                <div>
                  <p className="font-semibold mb-2">3. 测试验证</p>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>打开试衣页面</li>
                    <li>上传人物照片</li>
                    <li>点击"选择服装"，选择2-3件衣物</li>
                    <li>点击"确认选择"</li>
                    <li>应该看到"开始AI试衣 (2件)"按钮</li>
                    <li>查看控制台，应该看到完整的衣物对象输出</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* 修复前后对比 */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h2 className="font-semibold text-blue-900 mb-3">
                📊 修复前后对比
              </h2>

              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-blue-100">
                    <tr>
                      <th className="px-4 py-2 text-left">对比项</th>
                      <th className="px-4 py-2 text-left">修复前</th>
                      <th className="px-4 py-2 text-left">修复后</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white">
                    <tr className="border-t">
                      <td className="px-4 py-2 font-medium">数据格式</td>
                      <td className="px-4 py-2 text-red-600">[1, 2, 3]</td>
                      <td className="px-4 py-2 text-green-600">
                        [&#123;id: 1, name: "...", ...&#125;]
                      </td>
                    </tr>
                    <tr className="border-t">
                      <td className="px-4 py-2 font-medium">试衣按钮显示</td>
                      <td className="px-4 py-2 text-red-600">不显示或错误</td>
                      <td className="px-4 py-2 text-green-600">正常显示件数</td>
                    </tr>
                    <tr className="border-t">
                      <td className="px-4 py-2 font-medium">衣物名称</td>
                      <td className="px-4 py-2 text-red-600">undefined</td>
                      <td className="px-4 py-2 text-green-600">显示正确</td>
                    </tr>
                    <tr className="border-t">
                      <td className="px-4 py-2 font-medium">衣物图片</td>
                      <td className="px-4 py-2 text-red-600">undefined</td>
                      <td className="px-4 py-2 text-green-600">显示正确</td>
                    </tr>
                    <tr className="border-t">
                      <td className="px-4 py-2 font-medium">试衣功能</td>
                      <td className="px-4 py-2 text-red-600">无法启动</td>
                      <td className="px-4 py-2 text-green-600">正常工作</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 关键点说明 */}
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <h2 className="font-semibold text-purple-900 mb-2">💡 关键点</h2>
              <ul className="text-sm text-purple-800 space-y-2 list-disc pl-5">
                <li>
                  <strong>数据传递：</strong> 使用{" "}
                  <code className="bg-purple-100 px-1 rounded">filter()</code>{" "}
                  从{" "}
                  <code className="bg-purple-100 px-1 rounded">
                    clothingItems
                  </code>{" "}
                  中提取完整对象
                </li>
                <li>
                  <strong>数据验证：</strong> 添加检查确保数据不为空
                </li>
                <li>
                  <strong>日志输出：</strong> 添加 console.log 便于调试
                </li>
                <li>
                  <strong>向后兼容：</strong> 保持原有的跳转逻辑不变
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
