import { SVG_HEIGHT, SVG_WIDTH } from '../geometry/triangle/layout';
import type {
  RectangleFieldKey,
  RectangleInputStrings,
  RectangleSolution,
  RectangleValidationError,
} from '../geometry/rectangle/types';
import { formatNumber } from '../utils/format';
import { TargetAreaBar } from './TargetAreaBar';

interface RectangleCanvasProps {
  inputs: RectangleInputStrings;
  solution?: RectangleSolution;
  error?: RectangleValidationError;
  onChangeField: (field: RectangleFieldKey, value: string) => void;
}

type RectangleDiagramFieldKey = Exclude<RectangleFieldKey, 'area'>;

const DEFAULT_W = 8;
const DEFAULT_H = 5;
const FIELD_ORDER: RectangleDiagramFieldKey[] = ['w', 'h', 'd', 'P'];

export function RectangleCanvas({
  inputs,
  solution,
  error,
  onChangeField,
}: RectangleCanvasProps) {
  const isPlaceholder = !solution;
  const errorFields = new Set<RectangleFieldKey>(error?.fields ?? []);

  const rawW = solution?.width ?? DEFAULT_W;
  const rawH = solution?.height ?? DEFAULT_H;

  const availW = SVG_WIDTH - 240;
  const availH = SVG_HEIGHT - 190;
  const scale = Math.min(availW / Math.max(1e-6, rawW), availH / Math.max(1e-6, rawH));

  const rectW = Math.max(12, rawW * scale);
  const rectH = Math.max(12, rawH * scale);
  const left = (SVG_WIDTH - rectW) / 2;
  const top = (SVG_HEIGHT - rectH) / 2;
  const right = left + rectW;
  const bottom = top + rectH;

  const pillCoords: Record<RectangleDiagramFieldKey, { x: number; y: number }> = {
    w: { x: SVG_WIDTH / 2, y: Math.min(SVG_HEIGHT - 28, bottom + 30) },
    h: { x: Math.min(SVG_WIDTH - 58, right + 54), y: SVG_HEIGHT / 2 },
    d: { x: SVG_WIDTH / 2 - 14, y: SVG_HEIGHT / 2 - 14 },
    P: { x: SVG_WIDTH / 2, y: Math.max(28, top - 30) },
  };

  return (
    <section className="card canvas-card" aria-label="Interactive rectangle diagram">
      <div className="canvas-header">
        <h2 className="canvas-title">Interactive Rectangle</h2>
        <div className="legend">
          <span className="legend-item">
            <span className="dot dot-side" /> Width (w)
          </span>
          <span className="legend-item">
            <span className="dot dot-height" /> Height (h)
          </span>
          <span className="legend-item">
            <span className="dot dot-angle" /> Diagonal (d)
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
          aria-label="Dynamic geometric rectangle diagram"
        >
          {/* Rectangle */}
          <rect
            x={left}
            y={top}
            width={rectW}
            height={rectH}
            fill={
              error
                ? 'rgba(220, 38, 38, 0.06)'
                : isPlaceholder
                  ? 'rgba(148, 163, 184, 0.08)'
                  : 'rgba(37, 99, 235, 0.08)'
            }
            stroke={error ? '#dc2626' : isPlaceholder ? '#94a3b8' : 'var(--svg-stroke)'}
            strokeWidth={isPlaceholder ? '2' : '2.6'}
            strokeDasharray={isPlaceholder ? '6 5' : undefined}
          />

          {/* Right-angle marker at bottom-left */}
          {rectW > 24 && rectH > 24 ? (
            <path
              d={`M ${left} ${bottom - 14} L ${left + 14} ${bottom - 14} L ${left + 14} ${bottom}`}
              fill="none"
              stroke="#059669"
              strokeWidth="1.8"
              opacity={isPlaceholder ? 0.45 : 0.85}
            />
          ) : null}

          {/* Diagonal line */}
          <line
            x1={left}
            y1={bottom}
            x2={right}
            y2={top}
            stroke="#d97706"
            strokeWidth="2"
            strokeDasharray="6 4"
            opacity={isPlaceholder && inputs.d.trim() === '' ? 0.55 : 0.9}
          />

          {/* Corner dots */}
          {[
            [left, top],
            [right, top],
            [left, bottom],
            [right, bottom],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r="4"
              fill="#0f172a"
              stroke="var(--svg-vertex-stroke)"
              strokeWidth="1.5"
            />
          ))}
        </svg>

        {FIELD_ORDER.map((field) => {
          const rawValue = inputs[field];
          const isEntered = rawValue.trim() !== '';
          const derivedValue = solution
            ? field === 'w'
              ? solution.width
              : field === 'h'
                ? solution.height
                : field === 'd'
                  ? solution.diagonal
                  : solution.perimeter
            : undefined;
          const isDerived = !isEntered && derivedValue !== undefined;
          const hasError = errorFields.has(field);

          const pos = pillCoords[field];
          const leftPct = (pos.x / SVG_WIDTH) * 100;
          const topPct = (pos.y / SVG_HEIGHT) * 100;

          const pillKindClass =
            field === 'w'
              ? 'side-pill'
              : field === 'h'
                ? 'height-pill'
                : field === 'd'
                  ? 'angle-pill'
                  : 'side-pill';
          const ariaLabel =
            field === 'w'
              ? 'Rectangle width w'
              : field === 'h'
                ? 'Rectangle height h'
                : field === 'd'
                  ? 'Rectangle diagonal d'
                  : 'Rectangle perimeter P';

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
          Enter any <strong>two</strong> of width <strong>w</strong>, height <strong>h</strong>,
          diagonal <strong>d</strong>, or perimeter <strong>P</strong>.
        </span>
        <span>All interior angles 90°</span>
      </div>
    </section>
  );
}
