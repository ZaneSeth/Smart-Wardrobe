export default function OrientationFixDebugGuide() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-8 flex items-center">
            <span className="text-5xl mr-4">🔍</span>
            图片方向修复 - 深度调试指南
          </h1>

          {/* 问题现状 */}
          <section className="mb-12">
            <h2 className="text-2xl font-semibold text-red-600 mb-4 flex items-center">
              <span className="text-3xl mr-3">🚨</span>
              当前问题
            </h2>
            <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-r-lg">
              <ul className="space-y-2 text-gray-800">
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">❌</span>
                  <span>拍摄横向照片后，抠图结果仍然是横向（未调整角度）</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">❌</span>
                  <span>保存到数据库的图片方向错误</span>
                </li>
                <li className="flex items-start">
                  <span className="text-yellow-500 mr-2">⚠️</span>
                  <span>Web端控制台没有logs变化</span>
                </li>
                <li className="flex items-start">
                  <span className="text-yellow-500 mr-2">⚠️</span>
                  <span>移动端没有显示logs的地方（现已添加Alert弹窗）</span>
                </li>
              </ul>
            </div>
          </section>

          {/* 怀疑点 */}
          <section className="mb-12">
            <h2 className="text-2xl font-semibold text-orange-600 mb-4 flex items-center">
              <span className="text-3xl mr-3">🤔</span>
              主要怀疑点
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-orange-50 border-l-4 border-orange-500 p-6 rounded-r-lg">
                <h3 className="font-bold text-lg mb-3 text-orange-900">
                  怀疑1: GPT-4o-mini 未正确判断方向
                </h3>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• Prompt 可能不够清晰</li>
                  <li>• 返回的 orientation 数据格式不对</li>
                  <li>• needs_rotation 始终是 false</li>
                  <li>• suggested_rotation 始终是 0</li>
                </ul>
              </div>

              <div className="bg-orange-50 border-l-4 border-orange-500 p-6 rounded-r-lg">
                <h3 className="font-bold text-lg mb-3 text-orange-900">
                  怀疑2: ImageManipulator 未收到指令
                </h3>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• autoAdjustOrientation 未被调用</li>
                  <li>• 条件判断 (analysisData.orientation) 失败</li>
                  <li>• ImageManipulator.manipulateAsync 调用失败</li>
                  <li>• 旋转角度计算错误</li>
                </ul>
              </div>

              <div className="bg-orange-50 border-l-4 border-orange-500 p-6 rounded-r-lg">
                <h3 className="font-bold text-lg mb-3 text-orange-900">
                  怀疑3: URI 传递链断裂
                </h3>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• orientationAdjustedUri 未正确保存</li>
                  <li>• aiAnalysisResult 传递时丢失数据</li>
                  <li>• backgroundRemoval.js 未使用调整后的URI</li>
                  <li>• parallelFlow.js 缺少参数传递</li>
                </ul>
              </div>

              <div className="bg-orange-50 border-l-4 border-orange-500 p-6 rounded-r-lg">
                <h3 className="font-bold text-lg mb-3 text-orange-900">
                  怀疑4: 图片被二次处理覆盖
                </h3>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• 压缩流程重新使用原图</li>
                  <li>• compressImage 覆盖了旋转效果</li>
                  <li>• Replicate 收到的是旋转前的 base64</li>
                  <li>• 多次处理导致 URI 混乱</li>
                </ul>
              </div>
            </div>
          </section>

          {/* 已实施的修复 */}
          <section className="mb-12">
            <h2 className="text-2xl font-semibold text-blue-600 mb-4 flex items-center">
              <span className="text-3xl mr-3">🔧</span>
              已实施的修复措施
            </h2>
            <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-r-lg">
              <div className="space-y-4">
                <div>
                  <h3 className="font-bold text-blue-900 mb-2">
                    ✅ 修复1: backgroundRemoval.js
                  </h3>
                  <p className="text-gray-700 text-sm mb-2">
                    优先使用 AI 调整后的 URI
                  </p>
                  <pre className="bg-gray-800 text-green-400 p-4 rounded-lg text-xs overflow-x-auto">
                    {`let actualImageUri = imageUri;
if (parallelProcessConfig?.aiAnalysisResult?.orientationAdjustedUri &&
    parallelProcessConfig.aiAnalysisResult.orientationResult?.adjusted) {
  actualImageUri = parallelProcessConfig.aiAnalysisResult.orientationAdjustedUri;
}`}
                  </pre>
                </div>

                <div>
                  <h3 className="font-bold text-blue-900 mb-2">
                    ✅ 修复2: aiAnalysis.js
                  </h3>
                  <p className="text-gray-700 text-sm mb-2">
                    添加 Alert 弹窗显示调试信息
                  </p>
                  <ul className="text-sm text-gray-700 space-y-1 ml-4">
                    <li>• GPT 返回的 orientation 数据</li>
                    <li>• 是否需要旋转、建议角度、置信度</li>
                    <li>• ImageManipulator 旋转前后的 URI</li>
                    <li>• 是否成功调整方向</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-bold text-blue-900 mb-2">
                    ✅ 修复3: imageProcessing.js
                  </h3>
                  <p className="text-gray-700 text-sm mb-2">
                    autoAdjustOrientation 详细日志
                  </p>
                  <ul className="text-sm text-gray-700 space-y-1 ml-4">
                    <li>• 检查 orientation 数据是否存在</li>
                    <li>• 验证 needs_rotation 和 suggested_rotation</li>
                    <li>• 记录旋转前后的 URI</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* 测试步骤 */}
          <section className="mb-12">
            <h2 className="text-2xl font-semibold text-green-600 mb-4 flex items-center">
              <span className="text-3xl mr-3">🧪</span>
              详细测试步骤
            </h2>
            <div className="bg-green-50 border-l-4 border-green-500 p-6 rounded-r-lg">
              <ol className="space-y-6">
                <li className="flex">
                  <span className="bg-green-600 text-white rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mr-4 font-bold">
                    1
                  </span>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg mb-2">拍摄横向照片</h3>
                    <p className="text-gray-700 text-sm mb-2">
                      拍摄一张横向的衣物照片（例如横着放置的T恤）
                    </p>
                    <div className="bg-white p-3 rounded border border-green-200">
                      <p className="text-xs text-gray-600">
                        📸 预期：拍摄的原始图片是横向的
                      </p>
                    </div>
                  </div>
                </li>

                <li className="flex">
                  <span className="bg-green-600 text-white rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mr-4 font-bold">
                    2
                  </span>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg mb-2">
                      点击"一键智能处理"
                    </h3>
                    <p className="text-gray-700 text-sm mb-2">
                      观察弹出的 Alert 提示框
                    </p>
                    <div className="bg-white p-4 rounded border border-green-200 space-y-2">
                      <p className="font-semibold text-sm text-green-700">
                        🔍 关键检查点：
                      </p>
                      <div className="space-y-2 text-xs">
                        <div className="bg-yellow-50 p-2 rounded">
                          <p className="font-bold mb-1">
                            Alert 1: "🧭 AI方向检测结果"
                          </p>
                          <ul className="ml-4 space-y-1 text-gray-700">
                            <li>
                              • 是否需要旋转:{" "}
                              <span className="text-red-600 font-bold">
                                应该是"是"
                              </span>
                            </li>
                            <li>
                              • 建议旋转角度:{" "}
                              <span className="text-red-600 font-bold">
                                应该是 -90° 或 90°
                              </span>
                            </li>
                            <li>• 置信度: 应该 &gt; 70%</li>
                            <li>• 原因: 应该说明检测到的特征位置</li>
                          </ul>
                        </div>

                        <div className="bg-blue-50 p-2 rounded">
                          <p className="font-bold mb-1">
                            Alert 2: "🔄 图片方向已自动调整" 或 "✅
                            图片方向正确"
                          </p>
                          <ul className="ml-4 space-y-1 text-gray-700">
                            <li>
                              • 如果显示"已调整":{" "}
                              <span className="text-green-600 font-bold">
                                ✅ 正常
                              </span>
                            </li>
                            <li>
                              • 如果显示"方向正确":{" "}
                              <span className="text-red-600 font-bold">
                                ❌ 异常！GPT误判了
                              </span>
                            </li>
                            <li>• 查看旋转角度和原因</li>
                            <li>• 对比原始URI和调整后URI（应该不同）</li>
                          </ul>
                        </div>

                        <div className="bg-orange-50 p-2 rounded">
                          <p className="font-bold mb-1">
                            Alert 3: "⚠️ 警告" (如果出现)
                          </p>
                          <ul className="ml-4 space-y-1 text-gray-700">
                            <li>
                              • 如果显示"setImageUri 参数未传递":{" "}
                              <span className="text-red-600 font-bold">
                                ❌ 发现参数传递问题
                              </span>
                            </li>
                            <li>
                              • 如果显示"没有方向检测信息":{" "}
                              <span className="text-red-600 font-bold">
                                ❌ 后端没返回orientation
                              </span>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>

                <li className="flex">
                  <span className="bg-green-600 text-white rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mr-4 font-bold">
                    3
                  </span>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg mb-2">记录弹窗信息</h3>
                    <p className="text-gray-700 text-sm mb-2">
                      截图或记录所有弹窗的详细内容
                    </p>
                    <div className="bg-white p-3 rounded border border-green-200">
                      <p className="text-xs text-gray-600">
                        📝 特别注意：旋转角度、原因、原始URI vs 调整后URI
                      </p>
                    </div>
                  </div>
                </li>

                <li className="flex">
                  <span className="bg-green-600 text-white rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mr-4 font-bold">
                    4
                  </span>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg mb-2">检查最终结果</h3>
                    <p className="text-gray-700 text-sm mb-2">
                      等待抠图完成，查看保存的图片方向
                    </p>
                    <div className="bg-white p-3 rounded border border-green-200">
                      <p className="text-xs text-gray-600">
                        ✅ 预期：图片应该是正向的（竖着的）
                      </p>
                    </div>
                  </div>
                </li>
              </ol>
            </div>
          </section>

          {/* 问题诊断表 */}
          <section className="mb-12">
            <h2 className="text-2xl font-semibold text-purple-600 mb-4 flex items-center">
              <span className="text-3xl mr-3">📋</span>
              问题诊断决策树
            </h2>
            <div className="bg-purple-50 border-l-4 border-purple-500 p-6 rounded-r-lg">
              <div className="space-y-4 text-sm">
                <div className="bg-white p-4 rounded shadow">
                  <p className="font-bold text-purple-900 mb-2">
                    🔴 情况A: Alert 1 显示"是否需要旋转: 否"
                  </p>
                  <p className="text-gray-700 mb-2">
                    <strong>根因:</strong> GPT-4o-mini 误判了图片方向
                  </p>
                  <p className="text-gray-700 mb-2">
                    <strong>解决方案:</strong>
                  </p>
                  <ul className="ml-6 space-y-1 text-gray-700">
                    <li>• 优化 /api/clothing/analyze 的 Prompt</li>
                    <li>• 增加方向检测的详细说明和示例</li>
                    <li>• 可能需要切换到 GPT-4 Vision（更准确但更贵）</li>
                  </ul>
                </div>

                <div className="bg-white p-4 rounded shadow">
                  <p className="font-bold text-purple-900 mb-2">
                    🔴 情况B: Alert 1 显示正确，但 Alert 2 显示"方向正确"
                  </p>
                  <p className="text-gray-700 mb-2">
                    <strong>根因:</strong> autoAdjustOrientation 逻辑错误
                  </p>
                  <p className="text-gray-700 mb-2">
                    <strong>解决方案:</strong>
                  </p>
                  <ul className="ml-6 space-y-1 text-gray-700">
                    <li>• 检查 imageProcessing.js 的条件判断</li>
                    <li>
                      • 确认 orientation.needs_rotation 和 suggested_rotation
                      的逻辑
                    </li>
                    <li>• 添加更多 console.log 到 autoAdjustOrientation</li>
                  </ul>
                </div>

                <div className="bg-white p-4 rounded shadow">
                  <p className="font-bold text-purple-900 mb-2">
                    🔴 情况C: Alert 2 显示"已调整"，但抠图结果仍然横向
                  </p>
                  <p className="text-gray-700 mb-2">
                    <strong>根因:</strong> backgroundRemoval.js 使用了错误的 URI
                  </p>
                  <p className="text-gray-700 mb-2">
                    <strong>解决方案:</strong>
                  </p>
                  <ul className="ml-6 space-y-1 text-gray-700">
                    <li>
                      • 检查 parallelProcessConfig.aiAnalysisResult 是否正确传递
                    </li>
                    <li>• 确认 orientationAdjustedUri 是否保存到 state</li>
                    <li>
                      • 查看 backgroundRemoval.js 的 actualImageUri 选择逻辑
                    </li>
                  </ul>
                </div>

                <div className="bg-white p-4 rounded shadow">
                  <p className="font-bold text-purple-900 mb-2">
                    🔴 情况D: 出现"setImageUri 参数未传递"警告
                  </p>
                  <p className="text-gray-700 mb-2">
                    <strong>根因:</strong> parallelFlow.js 调用 processImage
                    时缺少参数
                  </p>
                  <p className="text-gray-700 mb-2">
                    <strong>解决方案:</strong>
                  </p>
                  <ul className="ml-6 space-y-1 text-gray-700">
                    <li>• 修改 parallelFlow.js 的 smartProcess 函数</li>
                    <li>• 添加 setImageUri 到 processImage 调用参数</li>
                    <li>• 确保调用者传递了正确的 state setter</li>
                  </ul>
                </div>

                <div className="bg-white p-4 rounded shadow">
                  <p className="font-bold text-purple-900 mb-2">
                    🔴 情况E: 没有任何 Alert 弹出
                  </p>
                  <p className="text-gray-700 mb-2">
                    <strong>根因:</strong> processImage
                    函数根本没被调用，或者调用失败了
                  </p>
                  <p className="text-gray-700 mb-2">
                    <strong>解决方案:</strong>
                  </p>
                  <ul className="ml-6 space-y-1 text-gray-700">
                    <li>
                      • 检查 parallelFlow.js 的 smartProcess 是否被正确调用
                    </li>
                    <li>• 查看是否有 try-catch 吞掉了错误</li>
                    <li>• 检查网络请求是否失败（/api/clothing/analyze）</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* 下一步行动 */}
          <section className="mb-12">
            <h2 className="text-2xl font-semibold text-indigo-600 mb-4 flex items-center">
              <span className="text-3xl mr-3">🎯</span>
              下一步行动建议
            </h2>
            <div className="bg-indigo-50 border-l-4 border-indigo-500 p-6 rounded-r-lg">
              <div className="space-y-4">
                <div className="bg-white p-4 rounded shadow">
                  <h3 className="font-bold text-indigo-900 mb-2">
                    步骤1: 立即测试
                  </h3>
                  <p className="text-gray-700 text-sm">
                    按照上述测试步骤，拍摄横向照片并点击"一键智能处理"
                  </p>
                </div>

                <div className="bg-white p-4 rounded shadow">
                  <h3 className="font-bold text-indigo-900 mb-2">
                    步骤2: 记录所有弹窗
                  </h3>
                  <p className="text-gray-700 text-sm">
                    截图或文字记录每个 Alert 的完整内容，特别是：
                  </p>
                  <ul className="ml-6 mt-2 space-y-1 text-sm text-gray-700">
                    <li>• 是否需要旋转</li>
                    <li>• 建议旋转角度</li>
                    <li>• 置信度</li>
                    <li>• 判断原因</li>
                    <li>• 原始URI vs 调整后URI</li>
                  </ul>
                </div>

                <div className="bg-white p-4 rounded shadow">
                  <h3 className="font-bold text-indigo-900 mb-2">
                    步骤3: 对照诊断表
                  </h3>
                  <p className="text-gray-700 text-sm">
                    根据弹窗内容，对照上面的"问题诊断决策树"，找到对应的情况
                  </p>
                </div>

                <div className="bg-white p-4 rounded shadow">
                  <h3 className="font-bold text-indigo-900 mb-2">
                    步骤4: 反馈详细信息
                  </h3>
                  <p className="text-gray-700 text-sm">
                    提供完整的测试结果，包括：
                  </p>
                  <ul className="ml-6 mt-2 space-y-1 text-sm text-gray-700">
                    <li>• 所有弹窗的内容（完整文字）</li>
                    <li>• 最终抠图结果的方向（横向还是竖向）</li>
                    <li>• 对应的诊断情况（A/B/C/D/E）</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* 技术架构流程 */}
          <section className="mb-12">
            <h2 className="text-2xl font-semibold text-gray-700 mb-4 flex items-center">
              <span className="text-3xl mr-3">🏗️</span>
              完整技术流程图
            </h2>
            <div className="bg-gray-50 border-l-4 border-gray-400 p-6 rounded-r-lg">
              <div className="bg-white p-6 rounded-lg shadow-inner">
                <div className="space-y-4 text-sm font-mono">
                  <div className="flex items-center">
                    <span className="bg-blue-500 text-white px-3 py-1 rounded">
                      1. 拍照/选图
                    </span>
                    <span className="mx-2">→</span>
                    <span className="text-gray-600">imageUri (原始图片)</span>
                  </div>

                  <div className="flex items-center ml-8">
                    <span className="bg-blue-500 text-white px-3 py-1 rounded">
                      2. 点击"一键智能处理"
                    </span>
                    <span className="mx-2">→</span>
                    <span className="text-gray-600">smartProcess()</span>
                  </div>

                  <div className="flex items-center ml-16">
                    <span className="bg-green-500 text-white px-3 py-1 rounded">
                      3. 调用 processImage()
                    </span>
                  </div>

                  <div className="flex items-center ml-24">
                    <span className="bg-yellow-500 text-white px-3 py-1 rounded">
                      4. 压缩图片
                    </span>
                    <span className="mx-2">→</span>
                    <span className="text-gray-600">
                      ImageManipulator.resize
                    </span>
                  </div>

                  <div className="flex items-center ml-24">
                    <span className="bg-yellow-500 text-white px-3 py-1 rounded">
                      5. 上传到 Supabase
                    </span>
                    <span className="mx-2">→</span>
                    <span className="text-gray-600">获取 HTTP URL</span>
                  </div>

                  <div className="flex items-center ml-24">
                    <span className="bg-purple-500 text-white px-3 py-1 rounded">
                      6. 调用 GPT-4o-mini
                    </span>
                    <span className="mx-2">→</span>
                    <span className="text-gray-600">/api/clothing/analyze</span>
                  </div>

                  <div className="flex items-center ml-32">
                    <span className="bg-red-500 text-white px-3 py-1 rounded">
                      ⚠️ Alert 1
                    </span>
                    <span className="mx-2">→</span>
                    <span className="text-gray-600">显示 orientation 数据</span>
                  </div>

                  <div className="flex items-center ml-24">
                    <span className="bg-purple-500 text-white px-3 py-1 rounded">
                      7. 调用 autoAdjustOrientation()
                    </span>
                  </div>

                  <div className="flex items-center ml-32">
                    <span className="bg-green-500 text-white px-3 py-1 rounded">
                      8. ImageManipulator.rotate
                    </span>
                    <span className="mx-2">→</span>
                    <span className="text-gray-600">生成新 URI</span>
                  </div>

                  <div className="flex items-center ml-32">
                    <span className="bg-red-500 text-white px-3 py-1 rounded">
                      ⚠️ Alert 2
                    </span>
                    <span className="mx-2">→</span>
                    <span className="text-gray-600">显示旋转结果</span>
                  </div>

                  <div className="flex items-center ml-24">
                    <span className="bg-blue-500 text-white px-3 py-1 rounded">
                      9. 保存到 aiAnalysisResult
                    </span>
                  </div>

                  <div className="flex items-center ml-32">
                    <span className="bg-orange-500 text-white px-3 py-1 rounded">
                      orientationAdjustedUri
                    </span>
                    <span className="mx-2">📍</span>
                    <span className="text-gray-600 font-bold">关键数据！</span>
                  </div>

                  <div className="flex items-center ml-16">
                    <span className="bg-green-500 text-white px-3 py-1 rounded">
                      10. 调用 removeBackground()
                    </span>
                  </div>

                  <div className="flex items-center ml-24">
                    <span className="bg-indigo-500 text-white px-3 py-1 rounded">
                      11. 选择正确的 imageUri
                    </span>
                  </div>

                  <div className="flex items-center ml-32">
                    <span className="bg-orange-500 text-white px-3 py-1 rounded">
                      actualImageUri
                    </span>
                    <span className="mx-2">=</span>
                    <span className="text-gray-600">
                      orientationAdjustedUri || imageUri
                    </span>
                  </div>

                  <div className="flex items-center ml-24">
                    <span className="bg-indigo-500 text-white px-3 py-1 rounded">
                      12. 压缩 actualImageUri
                    </span>
                    <span className="mx-2">→</span>
                    <span className="text-gray-600">compressImage()</span>
                  </div>

                  <div className="flex items-center ml-24">
                    <span className="bg-indigo-500 text-white px-3 py-1 rounded">
                      13. 转 base64
                    </span>
                  </div>

                  <div className="flex items-center ml-24">
                    <span className="bg-indigo-500 text-white px-3 py-1 rounded">
                      14. Replicate 抠图
                    </span>
                    <span className="mx-2">→</span>
                    <span className="text-gray-600">基于 base64</span>
                  </div>

                  <div className="flex items-center ml-24">
                    <span className="bg-pink-500 text-white px-3 py-1 rounded">
                      15. Skia 添加背景
                    </span>
                  </div>

                  <div className="flex items-center ml-24">
                    <span className="bg-pink-500 text-white px-3 py-1 rounded">
                      16. 保存到数据库
                    </span>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-yellow-50 border border-yellow-300 rounded">
                  <p className="font-bold text-yellow-900 mb-2">
                    🎯 关键检查点：
                  </p>
                  <ul className="space-y-1 text-sm text-gray-700">
                    <li>
                      • <strong>步骤6→Alert 1</strong>: GPT是否正确判断方向？
                    </li>
                    <li>
                      • <strong>步骤8→Alert 2</strong>:
                      ImageManipulator是否成功旋转？
                    </li>
                    <li>
                      • <strong>步骤9</strong>:
                      orientationAdjustedUri是否正确保存？
                    </li>
                    <li>
                      • <strong>步骤11</strong>:
                      actualImageUri是否选择了调整后的URI？
                    </li>
                    <li>
                      • <strong>步骤14</strong>:
                      Replicate收到的base64是否来自正确的图片？
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* 快速参考 */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-700 mb-4 flex items-center">
              <span className="text-3xl mr-3">📚</span>
              快速参考
            </h2>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg shadow">
                <h3 className="font-bold text-blue-900 mb-2">核心文件</h3>
                <ul className="text-xs text-gray-700 space-y-1">
                  <li>• aiAnalysis.js</li>
                  <li>• imageProcessing.js</li>
                  <li>• backgroundRemoval.js</li>
                  <li>• parallelFlow.js</li>
                  <li>• /api/clothing/analyze</li>
                </ul>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg shadow">
                <h3 className="font-bold text-green-900 mb-2">关键变量</h3>
                <ul className="text-xs text-gray-700 space-y-1">
                  <li>• imageUri</li>
                  <li>• orientationAdjustedUri</li>
                  <li>• actualImageUri</li>
                  <li>• aiAnalysisResult</li>
                  <li>• orientationResult</li>
                </ul>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg shadow">
                <h3 className="font-bold text-purple-900 mb-2">调试工具</h3>
                <ul className="text-xs text-gray-700 space-y-1">
                  <li>• Alert 弹窗</li>
                  <li>• console.log</li>
                  <li>• Web控制台</li>
                  <li>• 这个调试页面</li>
                </ul>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
