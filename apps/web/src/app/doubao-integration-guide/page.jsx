export default function DoubaoIntegrationGuide() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">
            Doubao-Seedance-1.0-Pro 集成指南
          </h1>

          {/* 概述 */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">概述</h2>
            <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-4">
              <p className="text-blue-800">
                <strong>doubao-seedance-1.0-pro</strong>{" "}
                是火山引擎推出的AI视频生成模型，能够基于图片和文本生成高质量的视频内容。
                本项目已成功集成此模型，为虚拟试衣功能提供动态视频展示能力。
              </p>
            </div>
          </section>

          {/* 功能特点 */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              功能特点
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-green-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-green-800 mb-2">
                  🎬 视频生成能力
                </h3>
                <ul className="text-green-700 space-y-1">
                  <li>• 文生视频 (Text-to-Video)</li>
                  <li>• 图生视频 - 首帧控制</li>
                  <li>• 图生视频 - 首尾帧控制</li>
                  <li>• 多参考图生成</li>
                </ul>
              </div>
              <div className="bg-purple-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-purple-800 mb-2">
                  ⚙️ 技术规格
                </h3>
                <ul className="text-purple-700 space-y-1">
                  <li>• 分辨率：480p/720p/1080p</li>
                  <li>• 帧率：24 fps</li>
                  <li>• 时长：2-12秒</li>
                  <li>• 格式：MP4</li>
                </ul>
              </div>
            </div>
          </section>

          {/* 环境配置 */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              环境配置
            </h2>
            <div className="bg-gray-100 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-3">1. 获取API Key</h3>
              <p className="mb-3">
                访问{" "}
                <a
                  href="https://console.volcengine.com/ark/region:ark+cn-beijing/apikey"
                  className="text-blue-600 hover:underline"
                >
                  火山引擎控制台
                </a>{" "}
                获取API密钥
              </p>

              <h3 className="text-lg font-semibold mb-3">2. 环境变量配置</h3>
              <div className="bg-black text-green-400 p-4 rounded text-sm font-mono">
                <div># 在 .env 文件中添加</div>
                <div>DOUBAO_API_KEY=your_api_key_here</div>
              </div>
            </div>
          </section>

          {/* API使用说明 */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              API使用说明
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">创建视频生成任务</h3>
                <div className="bg-gray-100 p-4 rounded">
                  <code className="text-sm">POST /api/video-generation</code>
                  <div className="mt-2 bg-black text-green-400 p-3 rounded text-sm">
                    {`{
  "userPhotoUrl": "用户照片URL",
  "clothingItems": ["服装ID数组"],
  "prompt": "生成提示词",
  "options": {
    "ratio": "9:16",
    "resolution": "720p", 
    "duration": 6,
    "framerate": 24,
    "watermark": false
  }
}`}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">查询任务状态</h3>
                <div className="bg-gray-100 p-4 rounded">
                  <code className="text-sm">
                    GET /api/video-generation?taskId=xxx
                  </code>
                  <div className="mt-2 text-sm text-gray-600">
                    返回任务状态：queued, running, succeeded, failed
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 虚拟试衣应用场景 */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              虚拟试衣应用场景
            </h2>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-yellow-50 p-4 rounded-lg border-l-4 border-yellow-400">
                <h3 className="font-semibold text-yellow-800 mb-2">
                  👗 服装试穿
                </h3>
                <p className="text-yellow-700 text-sm">
                  基于用户照片和选择的服装，生成试穿动态视频
                </p>
              </div>
              <div className="bg-pink-50 p-4 rounded-lg border-l-4 border-pink-400">
                <h3 className="font-semibold text-pink-800 mb-2">
                  💃 动态展示
                </h3>
                <p className="text-pink-700 text-sm">
                  模特自然的姿态和表情变化，展示服装效果
                </p>
              </div>
              <div className="bg-indigo-50 p-4 rounded-lg border-l-4 border-indigo-400">
                <h3 className="font-semibold text-indigo-800 mb-2">
                  🎥 专业呈现
                </h3>
                <p className="text-indigo-700 text-sm">
                  专业时装摄影风格，高质量视频输出
                </p>
              </div>
            </div>
          </section>

          {/* 最佳实践 */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              最佳实践
            </h2>
            <div className="bg-amber-50 border-l-4 border-amber-400 p-6">
              <h3 className="text-lg font-semibold text-amber-800 mb-3">
                提示词优化建议
              </h3>
              <ul className="text-amber-700 space-y-2">
                <li>• 使用简洁准确的自然语言描述期望效果</li>
                <li>• 将重要内容前置，删除不重要的描述</li>
                <li>• 将抽象描述换成具象描述</li>
                <li>
                  •
                  对于虚拟试衣，推荐："时尚模特穿着[服装描述]，自然优雅的姿态，专业的时装摄影风格"
                </li>
              </ul>
            </div>
          </section>

          {/* 技术限制 */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              技术限制
            </h2>
            <div className="bg-red-50 border-l-4 border-red-400 p-6">
              <h3 className="text-lg font-semibold text-red-800 mb-3">
                注意事项
              </h3>
              <ul className="text-red-700 space-y-2">
                <li>
                  • <strong>RPM限流</strong>：每分钟最多600个任务
                </li>
                <li>
                  • <strong>并发限制</strong>：同时最多10个任务在处理
                </li>
                <li>
                  • <strong>数据保存</strong>：任务数据仅保留24小时
                </li>
                <li>
                  • <strong>生成时间</strong>：通常需要30-60秒
                </li>
                <li>
                  • <strong>图片质量</strong>：建议使用高清高质量图片作为输入
                </li>
              </ul>
            </div>
          </section>

          {/* 费用说明 */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              费用说明
            </h2>
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white border border-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      分辨率
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      时长
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      大约费用
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      720p
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      6秒
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      约0.5-1元
                    </td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      1080p
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      6秒
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      约1-2元
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* 故障排除 */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              故障排除
            </h2>
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded">
                <h3 className="font-semibold mb-2">Q: 视频生成失败怎么办？</h3>
                <p className="text-gray-700">
                  A: 检查API Key配置、网络连接，确认输入图片质量和格式符合要求。
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded">
                <h3 className="font-semibold mb-2">Q: 生成速度很慢？</h3>
                <p className="text-gray-700">
                  A:
                  这是正常现象，视频生成通常需要30-60秒。可以降低分辨率或缩短时长来提高速度。
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded">
                <h3 className="font-semibold mb-2">Q: 如何优化生成效果？</h3>
                <p className="text-gray-700">
                  A: 使用高质量输入图片，优化提示词描述，选择合适的参数配置。
                </p>
              </div>
            </div>
          </section>

          {/* 相关链接 */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              相关链接
            </h2>
            <div className="flex flex-wrap gap-4">
              <a
                href="https://www.volcengine.com/docs/82379/1587798"
                className="text-blue-600 hover:underline"
              >
                官方文档
              </a>
              <a
                href="https://www.volcengine.com/docs/82379/1366799"
                className="text-blue-600 hover:underline"
              >
                视频生成教程
              </a>
              <a
                href="https://www.volcengine.com/docs/82379/1587797"
                className="text-blue-600 hover:underline"
              >
                提示词指南
              </a>
              <a
                href="https://console.volcengine.com/ark"
                className="text-blue-600 hover:underline"
              >
                控制台
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
