"use client";

import { useState } from "react";

export default function ParallelFlowValidationGuide() {
  const [expandedSection, setExpandedSection] = useState("overview");

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="max-w-5xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🔬 并行流程技术验证指南
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            完整的技术验证方案，确保新流程的可行性和性能提升
          </p>
        </div>

        {/* Overview */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8 border-2 border-indigo-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">📋 验证目标</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
              <div className="text-3xl mb-3">✅</div>
              <h3 className="font-semibold text-gray-900 mb-2">
                验证1: Replicate返回格式
              </h3>
              <p className="text-sm text-gray-600">
                确认Replicate是否返回HTTP URL（而非data
                URI），这是使用Skia直接加载的前提
              </p>
            </div>

            <div className="bg-green-50 p-6 rounded-lg border border-green-200">
              <div className="text-3xl mb-3">⚡</div>
              <h3 className="font-semibold text-gray-900 mb-2">
                验证2: Skia加载性能
              </h3>
              <p className="text-sm text-gray-600">
                测试Skia从HTTP URL加载透明图的性能，对比data URI方案的差异
              </p>
            </div>

            <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
              <div className="text-3xl mb-3">🔗</div>
              <h3 className="font-semibold text-gray-900 mb-2">
                验证3: GPT并行调用
              </h3>
              <p className="text-sm text-gray-600">
                验证GPT-4o-mini并行调用的效率，确认多任务同时执行的性能提升
              </p>
            </div>

            <div className="bg-orange-50 p-6 rounded-lg border border-orange-200">
              <div className="text-3xl mb-3">📊</div>
              <h3 className="font-semibold text-gray-900 mb-2">
                验证4: 完整流程对比
              </h3>
              <p className="text-sm text-gray-600">
                对比新旧两种流程的总体表现，量化性能提升和用户体验改进
              </p>
            </div>
          </div>
        </div>

        {/* API Documentation */}
        <section className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <button
            onClick={() => toggleSection("api")}
            className="w-full flex items-center justify-between mb-4"
          >
            <h2 className="text-2xl font-bold text-gray-900">🔌 后端验证API</h2>
            <span className="text-2xl">
              {expandedSection === "api" ? "−" : "+"}
            </span>
          </button>

          {expandedSection === "api" && (
            <div className="space-y-6">
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-3">API端点</h3>
                <code className="block bg-gray-900 text-green-400 p-4 rounded font-mono text-sm">
                  POST /api/parallel-flow-validation
                </code>
              </div>

              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-3">请求参数</h3>
                <pre className="bg-gray-900 text-green-400 p-4 rounded font-mono text-sm overflow-x-auto">
                  {`{
  "image_url": "data:image/jpeg;base64,..." 或 "http://...",
  "test_type": "full" // 可选: full, replicate_format, gpt_parallel, 
                      // combined_parallel, flow_comparison
}`}
                </pre>
              </div>

              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-3">
                  测试类型说明
                </h3>
                <table className="w-full text-sm">
                  <thead className="bg-gray-200">
                    <tr>
                      <th className="text-left p-3">类型</th>
                      <th className="text-left p-3">说明</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    <tr>
                      <td className="p-3 font-mono">full</td>
                      <td className="p-3">运行所有4项验证测试（推荐）</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono">replicate_format</td>
                      <td className="p-3">仅测试Replicate返回格式</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono">gpt_parallel</td>
                      <td className="p-3">仅测试GPT并行调用性能</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono">combined_parallel</td>
                      <td className="p-3">仅测试Replicate+GPT组合并行</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono">flow_comparison</td>
                      <td className="p-3">仅对比新旧流程</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-3">
                  返回结果示例
                </h3>
                <pre className="bg-gray-900 text-green-400 p-4 rounded font-mono text-xs overflow-x-auto">
                  {`{
  "success": true,
  "validation_results": {
    "test_type": "full",
    "timestamp": "2025-12-04T...",
    "tests": {
      "replicate_format": {
        "success": true,
        "conclusion": "✅ Replicate返回HTTP URL - 符合预期！",
        "details": { ... }
      },
      "gpt_parallel": {
        "success": true,
        "conclusion": "✅ 并行优于串行 - 节省45.2%时间",
        "details": { ... }
      },
      ...
    }
  },
  "summary": {
    "tests_passed": 4,
    "tests_failed": 0,
    "key_findings": [...],
    "recommendations": [...]
  }
}`}
                </pre>
              </div>
            </div>
          )}
        </section>

        {/* Mobile Testing */}
        <section className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <button
            onClick={() => toggleSection("mobile")}
            className="w-full flex items-center justify-between mb-4"
          >
            <h2 className="text-2xl font-bold text-gray-900">
              📱 移动端测试页面
            </h2>
            <span className="text-2xl">
              {expandedSection === "mobile" ? "−" : "+"}
            </span>
          </button>

          {expandedSection === "mobile" && (
            <div className="space-y-6">
              <div className="bg-indigo-50 p-6 rounded-lg border border-indigo-200">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                  <span className="text-2xl mr-2">🔬</span>
                  并行流程验证页面
                </h3>
                <p className="text-sm text-gray-600 mb-3">
                  路径:{" "}
                  <code className="bg-gray-900 text-green-400 px-2 py-1 rounded">
                    /parallel-flow-test
                  </code>
                </p>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex items-start">
                    <span className="mr-2">✓</span>
                    <span>完整的4项技术验证测试</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span>
                    <span>可单独运行每项测试</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span>
                    <span>实时日志查看</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span>
                    <span>详细的结果统计和建议</span>
                  </li>
                </ul>
              </div>

              <div className="bg-green-50 p-6 rounded-lg border border-green-200">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                  <span className="text-2xl mr-2">📊</span>
                  流程对比测试页面
                </h3>
                <p className="text-sm text-gray-600 mb-3">
                  路径:{" "}
                  <code className="bg-gray-900 text-green-400 px-2 py-1 rounded">
                    /flow-comparison-test
                  </code>
                </p>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex items-start">
                    <span className="mr-2">✓</span>
                    <span>并排对比新旧流程</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span>
                    <span>可视化性能数据</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span>
                    <span>各步骤耗时分析</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span>
                    <span>自动计算性能提升百分比</span>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </section>

        {/* Testing Procedure */}
        <section className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <button
            onClick={() => toggleSection("procedure")}
            className="w-full flex items-center justify-between mb-4"
          >
            <h2 className="text-2xl font-bold text-gray-900">📝 测试流程</h2>
            <span className="text-2xl">
              {expandedSection === "procedure" ? "−" : "+"}
            </span>
          </button>

          {expandedSection === "procedure" && (
            <div className="space-y-4">
              <div className="flex items-start gap-4 p-4 bg-blue-50 rounded-lg">
                <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
                  1
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    准备测试图片
                  </h3>
                  <p className="text-sm text-gray-600">
                    选择1-3张典型的衣物图片（建议包含简单背景和复杂背景的图片）
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-blue-50 rounded-lg">
                <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
                  2
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    运行后端验证
                  </h3>
                  <p className="text-sm text-gray-600 mb-2">
                    在移动端打开{" "}
                    <code className="bg-gray-900 text-green-400 px-2 py-1 rounded text-xs">
                      /parallel-flow-test
                    </code>
                  </p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• 选择测试图片</li>
                    <li>• 点击"完整验证"按钮</li>
                    <li>• 查看实时日志和结果</li>
                  </ul>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-blue-50 rounded-lg">
                <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
                  3
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    对比流程性能
                  </h3>
                  <p className="text-sm text-gray-600 mb-2">
                    在移动端打开{" "}
                    <code className="bg-gray-900 text-green-400 px-2 py-1 rounded text-xs">
                      /flow-comparison-test
                    </code>
                  </p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• 选择相同的测试图片</li>
                    <li>• 运行对比测试</li>
                    <li>• 查看新旧流程的性能差异</li>
                  </ul>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-blue-50 rounded-lg">
                <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
                  4
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    分析结果并决策
                  </h3>
                  <p className="text-sm text-gray-600">
                    根据验证结果，确定是否采用新的并行流程方案
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Expected Results */}
        <section className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <button
            onClick={() => toggleSection("results")}
            className="w-full flex items-center justify-between mb-4"
          >
            <h2 className="text-2xl font-bold text-gray-900">🎯 预期结果</h2>
            <span className="text-2xl">
              {expandedSection === "results" ? "−" : "+"}
            </span>
          </button>

          {expandedSection === "results" && (
            <div className="space-y-6">
              <div className="bg-green-50 p-6 rounded-lg border-2 border-green-500">
                <h3 className="font-semibold text-green-900 mb-3 flex items-center">
                  <span className="text-2xl mr-2">✅</span>
                  理想情况
                </h3>
                <ul className="space-y-2 text-sm text-green-800">
                  <li>✓ Replicate返回HTTP URL（非data URI）</li>
                  <li>✓ GPT并行调用效率提升 &gt; 40%</li>
                  <li>✓ Replicate+GPT并行执行效率提升 &gt; 30%</li>
                  <li>✓ 新流程总体性能提升 &gt; 25%</li>
                </ul>
              </div>

              <div className="bg-yellow-50 p-6 rounded-lg border-2 border-yellow-500">
                <h3 className="font-semibold text-yellow-900 mb-3 flex items-center">
                  <span className="text-2xl mr-2">⚠️</span>
                  需要调整
                </h3>
                <ul className="space-y-2 text-sm text-yellow-800">
                  <li>⚠ Replicate返回data URI → 需要下载转换</li>
                  <li>⚠ 并行效率提升 &lt; 20% → 考虑其他优化策略</li>
                  <li>⚠ 网络环境影响显著 → 增加重试和缓存机制</li>
                </ul>
              </div>

              <div className="bg-red-50 p-6 rounded-lg border-2 border-red-500">
                <h3 className="font-semibold text-red-900 mb-3 flex items-center">
                  <span className="text-2xl mr-2">❌</span>
                  不建议采用
                </h3>
                <ul className="space-y-2 text-sm text-red-800">
                  <li>✗ 新流程反而更慢</li>
                  <li>✗ 错误率显著增加</li>
                  <li>✗ 用户体验明显下降</li>
                </ul>
              </div>
            </div>
          )}
        </section>

        {/* Quick Start */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl shadow-lg p-8 text-white">
          <h2 className="text-2xl font-bold mb-4">🚀 快速开始</h2>
          <div className="space-y-3 text-sm">
            <p className="flex items-start gap-2">
              <span className="flex-shrink-0">1.</span>
              <span>
                在移动端打开{" "}
                <code className="bg-white/20 px-2 py-1 rounded">
                  /parallel-flow-test
                </code>
              </span>
            </p>
            <p className="flex items-start gap-2">
              <span className="flex-shrink-0">2.</span>
              <span>选择一张衣物图片</span>
            </p>
            <p className="flex items-start gap-2">
              <span className="flex-shrink-0">3.</span>
              <span>点击"完整验证"按钮</span>
            </p>
            <p className="flex items-start gap-2">
              <span className="flex-shrink-0">4.</span>
              <span>等待测试完成（约2-5分钟）</span>
            </p>
            <p className="flex items-start gap-2">
              <span className="flex-shrink-0">5.</span>
              <span>查看验证报告和建议</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
