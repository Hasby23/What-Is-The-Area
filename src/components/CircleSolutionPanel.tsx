import type {
  CircleFieldKey,
  CircleInputStrings,
  CircleSolution,
} from '../geometry/circle/types';
import { formatNumber } from '../utils/format';

interface CircleSolutionPanelProps {
  solution: CircleSolution;
  inputs: CircleInputStrings;
}

type CircleDimKey = Exclude<CircleFieldKey, 'area'>;

const FIELDS: Array<{ key: CircleDimKey; label: string }> = [
  { key: 'r', label: 'Radius r' },
  { key: 'd', label: 'Diameter d' },
  { key: 'C', label: 'Circumference C' },
];

export function CircleSolutionPanel({ solution, inputs }: CircleSolutionPanelProps) {
  const valMap: Record<CircleDimKey, number> = {
    r: solution.radius,
    d: solution.diameter,
    C: solution.circumference,
  };

  return (
    <section className="card solution-card" aria-label="Circle calculation results">
      <div className="area-hero">
        <div>
          <div className="area-label">Circle Area</div>
          <div className="area-value tabular">
            {formatNumber(solution.area)}
            <span className="area-unit">sq units</span>
          </div>
        </div>

        <div className="meta-badges">
          <span className="badge tabular">
            Exact: {formatNumber(solution.radius * solution.radius)}π
          </span>
        </div>
      </div>

      <div className="dimensions-grid">
        {FIELDS.map(({ key, label }) => {
          const isEntered = inputs[key].trim() !== '';
          return (
            <div key={key} className="dim-cell">
              <div className="dim-cell-label">
                <span>{label}</span>
                <span className="dim-origin">{isEntered ? 'input' : 'calc'}</span>
              </div>
              <div className="dim-cell-val tabular">{formatNumber(valMap[key])}</div>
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
