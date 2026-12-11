import type {
  TrapezoidFieldKey,
  TrapezoidInputStrings,
  TrapezoidSolution,
} from '../geometry/trapezoid/types';
import { formatNumber } from '../utils/format';

interface TrapezoidSolutionPanelProps {
  solution: TrapezoidSolution;
  inputs: TrapezoidInputStrings;
}

type TrapezoidDimKey = Exclude<TrapezoidFieldKey, 'area'>;

const FIELDS: Array<{ key: TrapezoidDimKey; label: string }> = [
  { key: 'a', label: 'Top Base a' },
  { key: 'b', label: 'Bottom Base b' },
  { key: 'h', label: 'Height h' },
  { key: 'c', label: 'Left Leg c' },
  { key: 'd', label: 'Right Leg d' },
];

export function TrapezoidSolutionPanel({ solution, inputs }: TrapezoidSolutionPanelProps) {
  const valMap: Record<TrapezoidDimKey, number> = {
    a: solution.topBase,
    b: solution.bottomBase,
    h: solution.height,
    c: solution.leftLeg,
    d: solution.rightLeg,
  };

  return (
    <section className="card solution-card" aria-label="Trapezoid calculation results">
      <div className="area-hero">
        <div>
          <div className="area-label">Trapezoid Area</div>
          <div className="area-value tabular">
            {formatNumber(solution.area)}
            <span className="area-unit">sq units</span>
          </div>
        </div>

        {solution.hasUniqueShape ? (
          <div className="meta-badges">
            <span
              className={`badge ${solution.classification === 'Right Trapezoid' ? 'badge-right' : ''}`}
            >
              {solution.classification}
            </span>
            <span className="badge tabular">Perimeter: {formatNumber(solution.perimeter)}</span>
          </div>
        ) : (
          <div className="meta-badges">
            <span className="badge">Exact Area (legs vary)</span>
          </div>
        )}
      </div>

      {!solution.hasUniqueShape ? (
        <div className="banner banner-hint" style={{ marginTop: '12px' }}>
          <p className="banner-text">
            Bases <strong>a, b</strong> and height <strong>h</strong> uniquely determine the{' '}
            <strong>Area = ½ × (a + b) × h</strong>. Enter leg <strong>c</strong> or{' '}
            <strong>d</strong> to lock the perimeter and leg lengths.
          </p>
        </div>
      ) : null}

      <div className="dimensions-grid">
        {FIELDS.map(({ key, label }) => {
          const isEntered = inputs[key].trim() !== '';
          const showVal = solution.hasUniqueShape || key === 'a' || key === 'b' || key === 'h';
          return (
            <div key={key} className="dim-cell">
              <div className="dim-cell-label">
                <span>{label}</span>
                <span className="dim-origin">
                  {isEntered ? 'input' : showVal ? 'calc' : 'varies'}
                </span>
              </div>
              <div className="dim-cell-val tabular">
                {showVal ? formatNumber(valMap[key]) : '—'}
              </div>
            </div>
          );
        })}
      </div>

      <div className="formulas-section">
        <h3 className="formulas-heading">Step-by-Step Calculation</h3>
        {solution.formulas.map((formula) => (
          <article key={formula.id} className="formula-card">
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
