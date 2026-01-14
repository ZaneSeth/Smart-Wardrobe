export function ErrorDisplay({ error }) {
  if (!error) return null;

  return (
    <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
      <h3 className="text-lg font-semibold text-red-800 mb-2">❌ 错误信息</h3>
      <p className="text-red-700">{error}</p>
    </div>
  );
}
