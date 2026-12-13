import { SVG_HEIGHT, SVG_WIDTH } from '../geometry/triangle/layout';
import type {
  CircleFieldKey,
  CircleInputStrings,
  CircleSolution,
  CircleValidationError,
} from '../geometry/circle/types';
import { formatNumber } from '../utils/format';
import { TargetAreaBar } from './TargetAreaBar';

interface CircleCanvasProps {
  inputs: CircleInputStrings;
  solution?: CircleSolution;
  error?: CircleValidationError;
  onChangeField: (field: CircleFieldKey, value: string) => void;
}

const CX = 320;
const CY = 242;
const R = 134;
const DIA_ANGLE = (38 * Math.PI) / 180;

type CircleDiagramFieldKey = Exclude<CircleFieldKey, 'area'>;

const PILL_COORDS: Record<CircleDiagramFieldKey, { x: number; y: number }> = {
  r: { x: CX + R * 0.52, y: CY - 24 },
  d: { x: CX - R * 0.45, y: CY + 48 },
  C: { x: CX, y: CY - R - 32 },
};

const FIELD_ORDER: CircleDiagramFieldKey[] = ['r', 'd', 'C'];

export function CircleCanvas({
  inputs,
  solution,
  error,
  onChangeField,
}: CircleCanvasProps) {
  const isPlaceholder = !solution;
  const errorFields = new Set<CircleFieldKey>(error?.fields ?? []);

  const dx = R * Math.cos(DIA_ANGLE);
  const dy = R * Math.sin(DIA_ANGLE);

  return (
    <section className="card canvas-card" aria-label="Interactive circle diagram">
      <div className="canvas-header">
        <h2 className="canvas-title">Interactive Circle</h2>
        <div className="legend">
          <span className="legend-item">
            <span className="dot dot-side" /> Radius (r)
          </span>
          <span className="legend-item">
            <span className="dot dot-angle" /> Diameter (d)
          </span>
          <span className="legend-item">
            <span className="dot dot-height" /> Circumference (C)
          </span>
          <span className="legend-item">
            <span className="dot dot-auto" /> Auto-calculated
          </span>
        </div>
      </div>

      <div className="canvas-stage">
        <svg
          className="triangle-svg"
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          role="img"
          aria-label="Interactive geometric circle diagram"
        >
          {/* Circle fill & circumference stroke */}
          <circle
            cx={CX}
            cy={CY}
            r={R}
            fill={
              error
                ? 'rgba(220, 38, 38, 0.06)'
                : isPlaceholder
                  ? 'rgba(148, 163, 184, 0.08)'
                  : 'rgba(37, 99, 235, 0.08)'
            }
            stroke={error ? '#dc2626' : isPlaceholder ? '#94a3b8' : '#0d9488'}
            strokeWidth={isPlaceholder ? '2' : '2.8'}
            strokeDasharray={isPlaceholder ? '6 5' : undefined}
          />

          {/* Diameter chord */}
          <line
            x1={CX - dx}
            y1={CY + dy}
            x2={CX + dx}
            y2={CY - dy}
            stroke="#d97706"
            strokeWidth="2"
            strokeDasharray="6 4"
            opacity={isPlaceholder && inputs.d.trim() === '' ? 0.55 : 0.9}
          />

          {/* Radius line */}
          <line
            x1={CX}
            y1={CY}
            x2={CX + R}
            y2={CY}
            stroke="#2563eb"
            strokeWidth="2.4"
            opacity={isPlaceholder && inputs.r.trim() === '' ? 0.6 : 0.95}
          />

          {/* Center & edge dots */}
          <circle cx={CX} cy={CY} r="4.5" fill="#0f172a" stroke="var(--svg-vertex-stroke)" strokeWidth="1.5" />
          <circle cx={CX + R} cy={CY} r="3.8" fill="#2563eb" stroke="var(--svg-vertex-stroke)" strokeWidth="1.5" />
        </svg>

        {FIELD_ORDER.map((field) => {
          const rawValue = inputs[field];
          const isEntered = rawValue.trim() !== '';
          const derivedValue = solution
            ? field === 'r'
              ? solution.radius
              : field === 'd'
                ? solution.diameter
                : solution.circumference
            : undefined;
          const isDerived = !isEntered && derivedValue !== undefined;
          const hasError = errorFields.has(field);

          const pos = PILL_COORDS[field];
          const leftPct = (pos.x / SVG_WIDTH) * 100;
          const topPct = (pos.y / SVG_HEIGHT) * 100;

          const pillKindClass =
            field === 'r' ? 'side-pill' : field === 'd' ? 'angle-pill' : 'height-pill';
          const ariaLabel =
            field === 'r'
              ? 'Circle radius r'
              : field === 'd'
                ? 'Circle diameter d'
                : 'Circle circumference C';

          return (
            <label
              key={field}
              className={[
                'pill',
                pillKindClass,
                isEntered ? 'entered' : isDerived ? 'derived' : '',
                hasError ? 'has-error' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              style={{ left: `${leftPct}%`, top: `${topPct}%` }}
            >
              <span className="pill-tag">{field}</span>
              <input
                className="pill-input"
                type="text"
                inputMode="decimal"
                aria-label={ariaLabel}
                value={rawValue}
                placeholder={derivedValue !== undefined ? formatNumber(derivedValue) : '—'}
                onChange={(e) => onChangeField(field, e.target.value)}
              />
            </label>
          );
        })}
      </div>

      <TargetAreaBar
        value={inputs.area}
        derivedArea={solution?.area}
        hasError={errorFields.has('area')}
        onChange={(val) => onChangeField('area', val)}
      />

      <div className="canvas-footer">
        <span>
          Enter any <strong>one</strong> of radius <strong>r</strong>, diameter <strong>d</strong>, or
          circumference <strong>C</strong>.
        </span>
        <span>π ≈ 3.1416</span>
      </div>
    </section>
  );
}
