export function ImagePreview({ previewUrl }) {
  if (!previewUrl) return null;

  return (
    <div className="bg-gray-50 p-4 rounded-lg h-full">
      <h3 className="font-semibold text-gray-800 mb-3">👀 原图预览</h3>
      <div className="flex justify-center">
        <img
          src={previewUrl}
          alt="原图预览"
          className="max-w-full max-h-96 h-auto rounded-lg border shadow-sm"
        />
      </div>
    </div>
  );
}
