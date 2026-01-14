export function FileSelector({
  fileInputRef,
  onFileSelect,
  originalSize,
  onClear,
}) {
  return (
    <div className="border rounded-lg p-4">
      <h3 className="font-semibold mb-3">📷 选择测试图片</h3>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={onFileSelect}
        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 mb-3"
      />

      {originalSize && (
        <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
          <strong>原始尺寸：</strong> {originalSize.width} ×{" "}
          {originalSize.height}px
        </div>
      )}

      {fileInputRef.current?.value && (
        <button
          onClick={onClear}
          className="mt-2 text-sm text-red-600 hover:text-red-700"
        >
          🗑️ 清除文件
        </button>
      )}
    </div>
  );
}
