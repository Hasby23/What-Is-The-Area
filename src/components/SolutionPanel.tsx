import type {
  AngleKey,
  SideKey,
  TriangleInputStrings,
  TriangleSolution,
} from '../geometry/triangle/types';
import { formatNumber } from '../utils/format';

interface SolutionPanelProps {
  solutions: TriangleSolution[];
  selectedIndex: number;
  onSelectSolution: (index: number) => void;
  isAmbiguousSsa: boolean;
  inputs: TriangleInputStrings;
}

const ALL_SIDES: SideKey[] = ['a', 'b', 'c'];
const ALL_ANGLES: AngleKey[] = ['A', 'B', 'C'];

export function SolutionPanel({
  solutions,
  selectedIndex,
  onSelectSolution,
  isAmbiguousSsa,
  inputs,
}: SolutionPanelProps) {
  const active = solutions[selectedIndex] ?? solutions[0];
  if (!active) return null;

  return (
    <section className="card solution-card" aria-label="Calculation results">
      {isAmbiguousSsa ? (
        <div className="ssa-switcher">
          <span className="ssa-note">
            Two valid triangles satisfy these measurements:
          </span>
          <div className="ssa-tabs">
            {solutions.map((sol, idx) => (
              <button
                key={sol.id}
                type="button"
                className={`ssa-tab ${idx === selectedIndex ? 'active' : ''}`}
                onClick={() => onSelectSolution(idx)}
              >
                {sol.label ?? `Triangle ${idx + 1}`} (Area: {formatNumber(sol.area)})
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="area-hero">
        <div>
          <div className="area-label">Triangle Area</div>
          <div className="area-value tabular">
            {formatNumber(active.area)}
            <span className="area-unit">sq units</span>
          </div>
        </div>

        {active.hasUniqueShape ? (
          <div className="meta-badges">
            <span className={`badge ${active.isRightTriangle ? 'badge-right' : ''}`}>
              {active.classification.byAngles}
            </span>
            <span className="badge">{active.classification.bySides}</span>
            <span className="badge tabular">Perimeter: {formatNumber(active.perimeter)}</span>
          </div>
        ) : (
          <div className="meta-badges">
            <span className="badge">Exact Area (shape varies)</span>
          </div>
        )}
      </div>

      {!active.hasUniqueShape ? (
        <div className="banner banner-hint" style={{ marginTop: '12px' }}>
          <p className="banner-text">
            Base <strong>c</strong> and height <strong>h</strong> uniquely determine the{' '}
            <strong>Area = ½ × c × h</strong>. Enter one more side or angle to lock the remaining
            sides and angles.
          </p>
        </div>
      ) : null}

      <div className="dimensions-grid">
        {ALL_SIDES.map((key) => {
          const isEntered = inputs[key].trim() !== '';
          const showVal = active.hasUniqueShape || key === 'c';
          return (
            <div key={key} className="dim-cell">
              <div className="dim-cell-label">
                <span>Side {key}</span>
                <span className="dim-origin">
                  {isEntered ? 'input' : showVal ? 'calc' : 'varies'}
                </span>
              </div>
              <div className="dim-cell-val tabular">
                {showVal ? formatNumber(active.sides[key]) : '—'}
              </div>
            </div>
          );
        })}
        {ALL_ANGLES.map((key) => {
          const isEntered = inputs[key].trim() !== '';
          const showVal = active.hasUniqueShape;
          return (
            <div key={key} className="dim-cell">
              <div className="dim-cell-label">
                <span>Angle {key}</span>
                <span className="dim-origin">
                  {isEntered ? 'input' : showVal ? 'calc' : 'varies'}
                </span>
              </div>
              <div className="dim-cell-val tabular">
                {showVal ? `${formatNumber(active.angles[key])}°` : '—'}
              </div>
            </div>
          );
        })}
        <div className="dim-cell">
          <div className="dim-cell-label">
            <span>Height h</span>
            <span className="dim-origin">{inputs.h.trim() !== '' ? 'input' : 'calc'}</span>
          </div>
          <div className="dim-cell-val tabular">{formatNumber(active.height)}</div>
        </div>
      </div>

      <div className="formulas-section">
        <h3 className="formulas-heading">Step-by-Step Calculation</h3>
        {active.formulas.map((formula) => (
          <article
            key={formula.id}
            className={`formula-card ${
              formula.method === 'standard-right' || formula.method === 'base-height'
                ? 'right-formula'
                : ''
            }`}
          >
            <div className="formula-header">
              <h4 className="formula-title">{formula.title}</h4>
              {formula.badge ? <span className="formula-badge">{formula.badge}</span> : null}
            </div>
            <div className="formula-expr">{formula.expression}</div>
            <ol className="formula-steps">
              {formula.steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </article>
        ))}
      </div>
    </section>
  );
}
