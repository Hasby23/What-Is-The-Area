import type {
  RectangleFieldKey,
  RectangleInputStrings,
  RectangleSolution,
} from '../geometry/rectangle/types';
import { formatNumber } from '../utils/format';

interface RectangleSolutionPanelProps {
  solution: RectangleSolution;
  inputs: RectangleInputStrings;
}

type RectangleDimKey = Exclude<RectangleFieldKey, 'area'>;

const FIELDS: Array<{ key: RectangleDimKey; label: string }> = [
  { key: 'w', label: 'Width w' },
  { key: 'h', label: 'Height h' },
  { key: 'd', label: 'Diagonal d' },
  { key: 'P', label: 'Perimeter P' },
];

export function RectangleSolutionPanel({ solution, inputs }: RectangleSolutionPanelProps) {
  const valMap: Record<RectangleDimKey, number> = {
    w: solution.width,
    h: solution.height,
    d: solution.diagonal,
    P: solution.perimeter,
  };

  return (
    <section className="card solution-card" aria-label="Rectangle calculation results">
      <div className="area-hero">
        <div>
          <div className="area-label">{solution.isSquare ? 'Square Area' : 'Rectangle Area'}</div>
          <div className="area-value tabular">
            {formatNumber(solution.area)}
            <span className="area-unit">sq units</span>
          </div>
        </div>

        <div className="meta-badges">
          <span className={`badge ${solution.isSquare ? 'badge-right' : ''}`}>
            {solution.isSquare ? 'Square' : 'Rectangle'}
          </span>
          <span className="badge tabular">Perimeter: {formatNumber(solution.perimeter)}</span>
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
