export function SizeTracker({ sizeTracker, onClear }) {
  return (
    <div className="bg-gray-50 p-4 rounded-lg h-full">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-800">📏 尺寸变化追踪</h3>
        <button
          onClick={onClear}
          className="text-xs text-gray-600 hover:text-gray-800"
        >
          清除
        </button>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {sizeTracker.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-8">
            选择图片并开始诊断
            <br />
            将显示详细的尺寸变化记录
          </p>
        ) : (
          sizeTracker.map((record) => (
            <div key={record.id} className="bg-white p-3 rounded-lg border">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-sm text-gray-800">
                  步骤 {record.step}: {record.stepName}
                </span>
                <span className="text-xs text-gray-500">
                  {record.timestamp}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-gray-600">尺寸:</span>
                  <br />
                  <span className="font-mono font-semibold">
                    {record.width} × {record.height}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">大小:</span>
                  <br />
                  <span className="font-mono font-semibold">
                    {record.fileSize || "N/A"} KB
                  </span>
                </div>
              </div>

              {record.aspectRatio && (
                <div className="mt-2 text-xs">
                  <span className="text-gray-600">宽高比:</span>
                  <span className="font-mono ml-1">{record.aspectRatio}</span>
                </div>
              )}

              {record.notes && (
                <div className="mt-2 text-xs text-gray-600 bg-gray-50 p-2 rounded">
                  {record.notes}
                </div>
              )}

              {record.imageData && (
                <div className="mt-2">
                  <img
                    src={record.imageData}
                    alt={record.stepName}
                    className="w-full h-20 object-contain bg-gray-100 rounded border"
                  />
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {sizeTracker.length > 1 && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h4 className="font-semibold text-yellow-800 text-sm mb-2">
            📊 尺寸变化总结
          </h4>
          <div className="text-xs space-y-1">
            <div>
              原图尺寸: {sizeTracker[0]?.width} × {sizeTracker[0]?.height}
            </div>
            {sizeTracker[sizeTracker.length - 1] && (
              <div>
                最终尺寸: {sizeTracker[sizeTracker.length - 1]?.width} ×{" "}
                {sizeTracker[sizeTracker.length - 1]?.height}
              </div>
            )}
            {sizeTracker.length > 1 &&
              sizeTracker[0]?.width &&
              sizeTracker[sizeTracker.length - 1]?.width && (
                <div className="text-red-600 font-semibold">
                  尺寸变化:{" "}
                  {(
                    (sizeTracker[sizeTracker.length - 1].width /
                      sizeTracker[0].width) *
                    100
                  ).toFixed(1)}
                  %
                </div>
              )}
          </div>
        </div>
      )}
    </div>
  );
}
