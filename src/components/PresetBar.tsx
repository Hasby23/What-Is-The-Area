export interface PresetItem<T> {
  label: string;
  values: T;
}

interface PresetBarProps<T> {
  presets: PresetItem<T>[];
  onSelectPreset: (values: T) => void;
  onClear: () => void;
}

export function PresetBar<T>({ presets, onSelectPreset, onClear }: PresetBarProps<T>) {
  return (
    <div className="preset-bar">
      <div className="preset-list">
        <span className="preset-label">Try examples:</span>
        {presets.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className="preset-btn"
            onClick={() => onSelectPreset(preset.values)}
          >
            {preset.label}
          </button>
        ))}
      </div>
      <button type="button" className="clear-btn" onClick={onClear}>
        Clear All
      </button>
    </div>
  );
}
