import { SVG_HEIGHT, SVG_WIDTH } from '../geometry/triangle/layout';
import type {
  TrapezoidFieldKey,
  TrapezoidInputStrings,
  TrapezoidSolution,
  TrapezoidValidationError,
} from '../geometry/trapezoid/types';
import { formatNumber } from '../utils/format';
import { TargetAreaBar } from './TargetAreaBar';

interface TrapezoidCanvasProps {
  inputs: TrapezoidInputStrings;
  solution?: TrapezoidSolution;
  error?: TrapezoidValidationError;
  onChangeField: (field: TrapezoidFieldKey, value: string) => void;
}

type TrapezoidDiagramFieldKey = Exclude<TrapezoidFieldKey, 'area'>;

const FIELD_ORDER: TrapezoidDiagramFieldKey[] = ['a', 'b', 'c', 'd', 'h'];

export function TrapezoidCanvas({
  inputs,
  solution,
  error,
  onChangeField,
}: TrapezoidCanvasProps) {
  const isPlaceholder = !solution;
  const errorFields = new Set<TrapezoidFieldKey>(error?.fields ?? []);

  const rawA = solution?.topBase ?? 6;
  const rawB = solution?.bottomBase ?? 10;
  const rawH = solution?.height ?? 4;
  const rawOff = solution?.topOffsetX ?? 2;

  const minRawX = Math.min(0, rawOff);
  const maxRawX = Math.max(rawB, rawOff + rawA);
  const rawW = Math.max(1e-6, maxRawX - minRawX);
  const rawHeight = Math.max(1e-6, rawH);

  const availW = SVG_WIDTH - 240;
  const availH = SVG_HEIGHT - 190;
  const scale = Math.min(availW / rawW, availH / rawHeight);

  const scaledW = rawW * scale;
  const scaledH = rawHeight * scale;
  const ox = (SVG_WIDTH - scaledW) / 2 - minRawX * scale;
  const bottomY = (SVG_HEIGHT + scaledH) / 2;
  const topY = bottomY - rawH * scale;

  const bl = { x: ox, y: bottomY };
  const br = { x: ox + rawB * scale, y: bottomY };
  const tl = { x: ox + rawOff * scale, y: topY };
  const tr = { x: ox + (rawOff + rawA) * scale, y: topY };

  const foot = { x: tl.x, y: bottomY };
  const polygonPoints = `${bl.x.toFixed(1)},${bl.y.toFixed(1)} ${br.x.toFixed(1)},${br.y.toFixed(1)} ${tr.x.toFixed(1)},${tr.y.toFixed(1)} ${tl.x.toFixed(1)},${tl.y.toFixed(1)}`;

  const pillCoords: Record<TrapezoidDiagramFieldKey, { x: number; y: number }> = {
    a: { x: (tl.x + tr.x) / 2, y: Math.max(28, topY - 28) },
    b: { x: (bl.x + br.x) / 2, y: Math.min(SVG_HEIGHT - 28, bottomY + 30) },
    c: { x: Math.max(58, (bl.x + tl.x) / 2 - 52), y: (bl.y + tl.y) / 2 },
    d: { x: Math.min(SVG_WIDTH - 58, (br.x + tr.x) / 2 + 52), y: (br.y + tr.y) / 2 },
    h: { x: Math.max(58, Math.min(SVG_WIDTH - 58, tl.x + 42)), y: (tl.y + foot.y) / 2 },
  };

  return (
    <section className="card canvas-card" aria-label="Interactive trapezoid diagram">
      <div className="canvas-header">
        <h2 className="canvas-title">Interactive Trapezoid</h2>
        <div className="legend">
          <span className="legend-item">
            <span className="dot dot-side" /> Bases (a, b)
          </span>
          <span className="legend-item">
            <span className="dot dot-angle" /> Legs (c, d)
          </span>
          <span className="legend-item">
            <span className="dot dot-height" /> Height (h)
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
          aria-label="Dynamic geometric trapezoid diagram"
        >
          <polygon
            className="tri-polygon"
            points={polygonPoints}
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
            strokeLinejoin="round"
          />

          {/* Base extension if top-left overhangs */}
          {foot.x < bl.x - 1 ? (
            <line
              x1={bl.x}
              y1={bl.y}
              x2={foot.x}
              y2={foot.y}
              stroke="#94a3b8"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
          ) : foot.x > br.x + 1 ? (
            <line
              x1={br.x}
              y1={br.y}
              x2={foot.x}
              y2={foot.y}
              stroke="#94a3b8"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
          ) : null}

          {/* Height (h) dashed line */}
          <line
            x1={tl.x}
            y1={tl.y}
            x2={foot.x}
            y2={foot.y}
            stroke="#0d9488"
            strokeWidth="1.8"
            strokeDasharray="5 4"
            opacity={isPlaceholder && inputs.h.trim() === '' ? 0.55 : 0.9}
          />

          {/* Perpendicular foot marker */}
          {Math.abs(tl.y - foot.y) > 16 ? (
            <path
              d={`M ${foot.x} ${foot.y - 10} L ${foot.x + 10} ${foot.y - 10} L ${foot.x + 10} ${foot.y}`}
              fill="none"
              stroke="#0d9488"
              strokeWidth="1.5"
              opacity="0.8"
            />
          ) : null}

          {/* Corner dots */}
          {[bl, br, tr, tl].map((pt, idx) => (
            <circle
              key={idx}
              cx={pt.x}
              cy={pt.y}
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

          let derivedValue: number | undefined;
          if (solution) {
            if (field === 'a') derivedValue = solution.topBase;
            else if (field === 'b') derivedValue = solution.bottomBase;
            else if (field === 'h') derivedValue = solution.height;
            else if (solution.hasUniqueShape) {
              derivedValue = field === 'c' ? solution.leftLeg : solution.rightLeg;
            }
          }

          const isDerived = !isEntered && derivedValue !== undefined;
          const hasError = errorFields.has(field);

          const pos = pillCoords[field];
          const leftPct = (pos.x / SVG_WIDTH) * 100;
          const topPct = (pos.y / SVG_HEIGHT) * 100;

          const pillKindClass =
            field === 'h'
              ? 'height-pill'
              : field === 'c' || field === 'd'
                ? 'angle-pill'
                : 'side-pill';
          const ariaLabel =
            field === 'a'
              ? 'Trapezoid top base a'
              : field === 'b'
                ? 'Trapezoid bottom base b'
                : field === 'h'
                  ? 'Trapezoid height h'
                  : field === 'c'
                    ? 'Trapezoid left leg c'
                    : 'Trapezoid right leg d';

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
          Enter parallel bases <strong>a, b</strong> + height <strong>h</strong>, or all four sides{' '}
          <strong>a, b, c, d</strong>.
        </span>
        <span>Parallel bases a ∥ b</span>
      </div>
    </section>
  );
}
