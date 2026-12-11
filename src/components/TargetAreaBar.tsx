import { formatNumber } from '../utils/format';

interface TargetAreaBarProps {
  value: string;
  derivedArea?: number;
  hasError?: boolean;
  onChange: (value: string) => void;
}

export function TargetAreaBar({
  value,
  derivedArea,
  hasError,
  onChange,
}: TargetAreaBarProps) {
  const isEntered = value.trim() !== '';
  const isDerived = !isEntered && derivedArea !== undefined;

  return (
    <div
      className={[
        'target-area-bar',
        isEntered ? 'entered' : isDerived ? 'derived' : '',
        hasError ? 'has-error' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <label className="target-area-control">
        <span className="target-area-tag">Target Area</span>
        <input
          className="target-area-input"
          type="text"
          inputMode="decimal"
          aria-label="Target Area in square units"
          value={value}
          placeholder={derivedArea !== undefined ? formatNumber(derivedArea) : 'Optional'}
          onChange={(e) => onChange(e.target.value)}
        />
        <span className="target-area-unit">sq units</span>
      </label>
      <span className="target-area-hint">
        {isEntered
          ? 'Reverse-solving from Target Area'
          : 'Enter Area to back-solve missing dimensions'}
      </span>
    </div>
  );
}
