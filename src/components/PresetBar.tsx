import type { TriangleInputStrings } from '../geometry/triangle/types';

export interface PresetItem {
  label: string;
  values: TriangleInputStrings;
}

const PRESETS: PresetItem[] = [
  {
    label: '3-4-5 Right (SSS)',
    values: { a: '3', b: '4', c: '5', A: '', B: '', C: '', h: '' },
  },
  {
    label: 'Base + Height (c=10, h=6)',
    values: { a: '', b: '', c: '10', A: '', B: '', C: '', h: '6' },
  },
  {
    label: 'Scalene (5, 7, 9)',
    values: { a: '5', b: '7', c: '9', A: '', B: '', C: '', h: '' },
  },
  {
    label: 'SAS (6, 8, 60°)',
    values: { a: '6', b: '8', c: '', A: '', B: '', C: '60', h: '' },
  },
  {
    label: 'SSA Ambiguous',
    values: { a: '7', b: '10', c: '', A: '30', B: '', C: '', h: '' },
  },
  {
    label: 'Invalid Sides (1, 2, 5)',
    values: { a: '1', b: '2', c: '5', A: '', B: '', C: '', h: '' },
  },
  {
    label: 'Angles ≠ 180°',
    values: { a: '', b: '', c: '', A: '60', B: '60', C: '70', h: '' },
  },
];

interface PresetBarProps {
  onSelectPreset: (values: TriangleInputStrings) => void;
  onClear: () => void;
}

export function PresetBar({ onSelectPreset, onClear }: PresetBarProps) {
  return (
    <div className="preset-bar">
      <div className="preset-list">
        <span className="preset-label">Try examples:</span>
        {PRESETS.map((preset) => (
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
