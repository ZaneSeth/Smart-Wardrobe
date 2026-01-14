export function ResultComparison({ backgroundModels }) {
  return (
    <div className="border rounded-lg p-4 mt-4">
      <h3 className="font-semibold mb-3">🆚 尺寸对比结果（SVG专用）</h3>
      <div className="space-y-3">
        {backgroundModels.svg && (
          <div className="border rounded p-2">
            <p className="text-sm font-medium text-green-600">🎨 SVG结果</p>
            <img
              src={backgroundModels.svg}
              alt="SVG结果"
              className="max-w-full h-auto rounded mt-1"
              style={{ maxHeight: "150px" }}
            />
          </div>
        )}

        {backgroundModels.api && (
          <div className="border rounded p-2">
            <p className="text-sm font-medium text-orange-600">🔌 API结果</p>
            <img
              src={backgroundModels.api}
              alt="API结果"
              className="max-w-full h-auto rounded mt-1"
              style={{ maxHeight: "150px" }}
            />
          </div>
        )}

        {!backgroundModels.svg && !backgroundModels.api && (
          <div className="text-center py-4 text-gray-500 text-sm">
            暂无处理结果
            <div className="text-xs mt-1 text-green-600">
              ✅ 已专注于SVG处理，移除Canvas功能
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
