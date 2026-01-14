export function ColorSelector({ bgColors, selectedBgColor, onColorSelect }) {
  return (
    <div className="border rounded-lg p-4">
      <h3 className="font-semibold mb-3">🎨 选择背景颜色</h3>
      <div className="grid grid-cols-1 gap-2">
        {bgColors.map((bg, index) => (
          <button
            key={index}
            onClick={() => onColorSelect(bg.color)}
            className={`flex items-center gap-2 p-2 rounded border text-sm ${
              selectedBgColor === bg.color
                ? "border-blue-500 bg-blue-50"
                : "border-gray-200 hover:bg-gray-50"
            }`}
          >
            <span
              className="w-4 h-4 rounded border border-gray-300"
              style={{ backgroundColor: bg.color }}
            ></span>
            <span>{bg.name}</span>
            <span className="text-xs text-gray-500">{bg.color}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
