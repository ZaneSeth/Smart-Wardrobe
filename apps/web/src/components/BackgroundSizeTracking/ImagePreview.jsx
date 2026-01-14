export function ImagePreview({ previewUrl, originalSize }) {
  return (
    <div className="border rounded-lg p-4">
      <h3 className="font-semibold mb-3">📷 原始图片预览</h3>
      {previewUrl ? (
        <div className="text-center">
          <img
            src={previewUrl}
            alt="原始图片"
            className="max-w-full h-auto rounded border"
            style={{ maxHeight: "300px" }}
          />
          {originalSize && (
            <p className="text-sm text-gray-600 mt-2">
              {originalSize.width} × {originalSize.height}px
            </p>
          )}
        </div>
      ) : (
        <div className="h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-500">
          请选择图片
        </div>
      )}
    </div>
  );
}
