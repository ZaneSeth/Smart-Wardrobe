function getStatusIcon(status) {
  switch (status) {
    case "success":
      return "✅";
    case "error":
      return "❌";
    case "warning":
      return "⚠️";
    default:
      return "ℹ️";
  }
}

function getStatusColor(status) {
  switch (status) {
    case "success":
      return "text-green-600 bg-green-50 border-green-200";
    case "error":
      return "text-red-600 bg-red-50 border-red-200";
    case "warning":
      return "text-yellow-600 bg-yellow-50 border-yellow-200";
    default:
      return "text-blue-600 bg-blue-50 border-blue-200";
  }
}

export function TestLog({ testResults, onClear }) {
  return (
    <div className="border rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">📊 测试日志</h3>
        <button
          onClick={onClear}
          className="text-xs text-gray-500 hover:text-gray-700"
        >
          🗑️ 清除
        </button>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {testResults.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">暂无测试日志</p>
        ) : (
          testResults.map((result) => (
            <div
              key={result.id}
              className={`p-3 rounded border text-sm ${getStatusColor(result.status)}`}
            >
              <div className="flex items-start gap-2">
                <span className="flex-shrink-0">
                  {getStatusIcon(result.status)}
                </span>
                <div className="flex-1">
                  <div className="font-medium">{result.step}</div>
                  <div className="mt-1">{result.message}</div>
                  {result.details && (
                    <details className="mt-2">
                      <summary className="cursor-pointer text-xs">
                        📋 详细信息
                      </summary>
                      <pre className="text-xs bg-gray-100 p-2 rounded mt-1 overflow-auto">
                        {typeof result.details === "string"
                          ? result.details
                          : JSON.stringify(result.details, null, 2)}
                      </pre>
                    </details>
                  )}
                  <div className="text-xs opacity-75 mt-1">
                    {result.timestamp}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
