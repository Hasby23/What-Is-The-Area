import {
  computeTriangleLayout,
  SVG_HEIGHT,
  SVG_WIDTH,
} from '../geometry/triangle/layout';
import type {
  AngleKey,
  FieldKey,
  SideKey,
  TriangleInputStrings,
  TriangleSolution,
  ValidationError,
} from '../geometry/triangle/types';
import { formatNumber } from '../utils/format';
import { TargetAreaBar } from './TargetAreaBar';

interface TriangleCanvasProps {
  inputs: TriangleInputStrings;
  solution?: TriangleSolution;
  error?: ValidationError;
  onChangeField: (field: FieldKey, value: string) => void;
}

const SIDE_FIELDS: SideKey[] = ['a', 'b', 'c'];
const ANGLE_FIELDS: AngleKey[] = ['A', 'B', 'C'];
const ALL_FIELDS: FieldKey[] = [...SIDE_FIELDS, ...ANGLE_FIELDS, 'h'];

export function TriangleCanvas({
  inputs,
  solution,
  error,
  onChangeField,
}: TriangleCanvasProps) {
  const layout = computeTriangleLayout(
    solution?.sides,
    solution?.angles,
    solution?.rightAngleVertex,
  );
  const { A, B, C } = layout.vertices;
  const polygonPoints = `${A.x.toFixed(1)},${A.y.toFixed(1)} ${B.x.toFixed(1)},${B.y.toFixed(1)} ${C.x.toFixed(1)},${C.y.toFixed(1)}`;

  const isPlaceholder = !solution;
  const errorFields = new Set<FieldKey>(error?.fields ?? []);

  return (
    <section className="card canvas-card" aria-label="Interactive triangle diagram">
      <div className="canvas-header">
        <h2 className="canvas-title">Interactive Triangle</h2>
        <div className="legend">
          <span className="legend-item">
            <span className="dot dot-side" /> Sides (a, b, c)
          </span>
          <span className="legend-item">
            <span className="dot dot-angle" /> Angles (A°, B°, C°)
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
          aria-label="Dynamic geometric triangle diagram"
        >
          {/* Leader lines when extreme shapes nudge pills apart */}
          {Object.values(layout.pills).map((pill) =>
            pill.needsLeader ? (
              <line
                key={`leader-${pill.field}`}
                x1={pill.anchor.x}
                y1={pill.anchor.y}
                x2={pill.center.x}
                y2={pill.center.y}
                stroke="#94a3b8"
                strokeWidth="1.25"
                strokeDasharray="3 3"
              />
            ) : null,
          )}

          {/* Triangle fill & stroke */}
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

          {/* Base extension for obtuse triangles */}
          {layout.altitude.extensionFrom ? (
            <line
              x1={layout.altitude.extensionFrom.x}
              y1={layout.altitude.extensionFrom.y}
              x2={layout.altitude.foot.x}
              y2={layout.altitude.foot.y}
              stroke="#94a3b8"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
          ) : null}

          {/* Altitude (height h) line from C to base c */}
          <line
            x1={layout.altitude.top.x}
            y1={layout.altitude.top.y}
            x2={layout.altitude.foot.x}
            y2={layout.altitude.foot.y}
            stroke="#0d9488"
            strokeWidth="1.8"
            strokeDasharray="5 4"
            opacity={isPlaceholder && inputs.h.trim() === '' ? 0.55 : 0.9}
          />

          {/* Perpendicular foot marker */}
          {layout.altitude.footRightSquare ? (
            <path
              d={layout.altitude.footRightSquare}
              fill="none"
              stroke="#0d9488"
              strokeWidth="1.5"
              opacity="0.8"
            />
          ) : null}

          {/* Angle arcs */}
          {ANGLE_FIELDS.map((key) =>
            layout.angleArcs[key] ? (
              <path
                key={`arc-${key}`}
                d={layout.angleArcs[key]}
                fill="none"
                stroke="#d97706"
                strokeWidth="1.75"
                opacity={isPlaceholder ? 0.45 : 0.85}
              />
            ) : null,
          )}

          {/* Right-angle square symbol */}
          {layout.rightAngleSquare ? (
            <path
              d={layout.rightAngleSquare}
              fill="none"
              stroke="#059669"
              strokeWidth="2.2"
            />
          ) : null}

          {/* Vertex dots */}
          {ANGLE_FIELDS.map((key) => {
            const pt = layout.vertices[key];
            return (
              <circle
                key={`v-${key}`}
                cx={pt.x}
                cy={pt.y}
                r="4.2"
                fill={solution?.rightAngleVertex === key ? '#059669' : '#0f172a'}
                stroke="var(--svg-vertex-stroke)"
                strokeWidth="1.5"
              />
            );
          })}
        </svg>

        {/* Inline side, angle & height input pills */}
        {ALL_FIELDS.map((field) => {
          const isAngle = field === 'A' || field === 'B' || field === 'C';
          const isHeight = field === 'h';
          const pill = layout.pills[field];
          const rawValue = inputs[field];
          const isEntered = rawValue.trim() !== '';

          let derivedValue: number | undefined;
          if (solution) {
            if (isHeight) {
              derivedValue = solution.height;
            } else if (solution.hasUniqueShape) {
              derivedValue = isAngle
                ? solution.angles[field as AngleKey]
                : solution.sides[field as SideKey];
            } else if (field === 'c') {
              derivedValue = solution.sides.c;
            }
          }

          const isDerived = !isEntered && derivedValue !== undefined;
          const hasError = errorFields.has(field);

          const leftPct = (pill.center.x / SVG_WIDTH) * 100;
          const topPct = (pill.center.y / SVG_HEIGHT) * 100;

          const pillKindClass = isHeight ? 'height-pill' : isAngle ? 'angle-pill' : 'side-pill';
          const ariaLabel = isHeight
            ? 'Height h perpendicular to base c'
            : isAngle
              ? `Angle ${field} in degrees`
              : `Side ${field} length`;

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
              {isAngle ? <span className="pill-unit">°</span> : null}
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
          Side <strong>a</strong> opposite <strong>A</strong>, side <strong>b</strong> opposite{' '}
          <strong>B</strong>, base <strong>c</strong> opposite <strong>C</strong>; height{' '}
          <strong>h</strong> perpendicular to base <strong>c</strong>.
        </span>
        <span>Angles in degrees (°)</span>
      </div>
    </section>
  );
}
