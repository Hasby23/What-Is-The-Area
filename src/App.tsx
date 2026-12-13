import { useEffect, useMemo, useState } from 'react';
import { CircleCanvas } from './components/CircleCanvas';
import { CircleSolutionPanel } from './components/CircleSolutionPanel';
import { Header, type ShapeKind, type ThemeMode } from './components/Header';
import { PresetBar, type PresetItem } from './components/PresetBar';
import { RectangleCanvas } from './components/RectangleCanvas';
import { RectangleSolutionPanel } from './components/RectangleSolutionPanel';
import { SolutionPanel } from './components/SolutionPanel';
import { TrapezoidCanvas } from './components/TrapezoidCanvas';
import { TrapezoidSolutionPanel } from './components/TrapezoidSolutionPanel';
import { TriangleCanvas } from './components/TriangleCanvas';
import { ValidationBanner } from './components/ValidationBanner';
import { solveCircle } from './geometry/circle/solver';
import type { CircleFieldKey, CircleInputStrings } from './geometry/circle/types';
import { solveRectangle } from './geometry/rectangle/solver';
import type { RectangleFieldKey, RectangleInputStrings } from './geometry/rectangle/types';
import { solveTrapezoid } from './geometry/trapezoid/solver';
import type { TrapezoidFieldKey, TrapezoidInputStrings } from './geometry/trapezoid/types';
import { solveTriangle } from './geometry/triangle/solver';
import type { FieldKey, TriangleInputStrings } from './geometry/triangle/types';

const EMPTY_TRIANGLE: TriangleInputStrings = {
  a: '',
  b: '',
  c: '',
  A: '',
  B: '',
  C: '',
  h: '',
  area: '',
};

const EMPTY_CIRCLE: CircleInputStrings = { r: '', d: '', C: '', area: '' };
const EMPTY_RECTANGLE: RectangleInputStrings = { w: '', h: '', d: '', P: '', area: '' };
const EMPTY_TRAPEZOID: TrapezoidInputStrings = { a: '', b: '', h: '', c: '', d: '', area: '' };

const TRIANGLE_PRESETS: PresetItem<TriangleInputStrings>[] = [
  {
    label: '3-4-5 Right (SSS)',
    values: { a: '3', b: '4', c: '5', A: '', B: '', C: '', h: '', area: '' },
  },
  {
    label: 'Base + Height (c=10, h=6)',
    values: { a: '', b: '', c: '10', A: '', B: '', C: '', h: '6', area: '' },
  },
  {
    label: 'Reverse: Area=30, c=10',
    values: { a: '', b: '', c: '10', A: '', B: '', C: '', h: '', area: '30' },
  },
  {
    label: 'Reverse: Area=12, a=5, b=6',
    values: { a: '5', b: '6', c: '', A: '', B: '', C: '', h: '', area: '12' },
  },
  {
    label: 'Scalene (5, 7, 9)',
    values: { a: '5', b: '7', c: '9', A: '', B: '', C: '', h: '', area: '' },
  },
  {
    label: 'SAS (6, 8, 60°)',
    values: { a: '6', b: '8', c: '', A: '', B: '', C: '60', h: '', area: '' },
  },
  {
    label: 'SSA Ambiguous',
    values: { a: '7', b: '10', c: '', A: '30', B: '', C: '', h: '', area: '' },
  },
  {
    label: 'Invalid Sides (1, 2, 5)',
    values: { a: '1', b: '2', c: '5', A: '', B: '', C: '', h: '', area: '' },
  },
  {
    label: 'Angles ≠ 180°',
    values: { a: '', b: '', c: '', A: '60', B: '60', C: '70', h: '', area: '' },
  },
];

const CIRCLE_PRESETS: PresetItem<CircleInputStrings>[] = [
  { label: 'Radius (r = 5)', values: { r: '5', d: '', C: '', area: '' } },
  { label: 'Reverse: Area = 100', values: { r: '', d: '', C: '', area: '100' } },
  { label: 'Diameter (d = 12)', values: { r: '', d: '12', C: '', area: '' } },
  { label: 'Circumference (C = 31.4159)', values: { r: '', d: '', C: '31.4159', area: '' } },
  { label: 'Conflict (r = 5, d = 11)', values: { r: '5', d: '11', C: '', area: '' } },
];

const RECTANGLE_PRESETS: PresetItem<RectangleInputStrings>[] = [
  { label: 'Rectangle (w=8, h=5)', values: { w: '8', h: '5', d: '', P: '', area: '' } },
  { label: 'Reverse: Area=48, w=6', values: { w: '6', h: '', d: '', P: '', area: '48' } },
  { label: 'Reverse: Area=24, P=20', values: { w: '', h: '', d: '', P: '20', area: '24' } },
  { label: 'Square (w=6, h=6)', values: { w: '6', h: '6', d: '', P: '', area: '' } },
  { label: 'Width + Diagonal (w=3, d=5)', values: { w: '3', h: '', d: '5', P: '', area: '' } },
  { label: 'Invalid Diagonal (w=6, d=5)', values: { w: '6', h: '', d: '5', P: '', area: '' } },
];

const TRAPEZOID_PRESETS: PresetItem<TrapezoidInputStrings>[] = [
  { label: 'Bases + Height (a=6, b=10, h=4)', values: { a: '6', b: '10', h: '4', c: '', d: '', area: '' } },
  { label: 'Reverse: Area=32, a=6, b=10', values: { a: '6', b: '10', h: '', c: '', d: '', area: '32' } },
  { label: 'Reverse: Area=32, a=6, h=4', values: { a: '6', b: '', h: '4', c: '', d: '', area: '32' } },
  { label: 'Right Trapezoid (a=6, b=10, h=3, c=3)', values: { a: '6', b: '10', h: '3', c: '3', d: '', area: '' } },
  { label: '4 Sides Isosceles (6, 12, 5, 5)', values: { a: '6', b: '12', h: '', c: '5', d: '5', area: '' } },
  { label: 'Invalid Sides (2, 12, 3, 4)', values: { a: '2', b: '12', h: '', c: '3', d: '4', area: '' } },
];

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  const saved = window.localStorage.getItem('whatisthearea-theme');
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [activeShape, setActiveShape] = useState<ShapeKind>('triangle');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem('whatisthearea-theme', theme);
  }, [theme]);
  const [triInputs, setTriInputs] = useState<TriangleInputStrings>(EMPTY_TRIANGLE);
  const [selectedSolutionIdx, setSelectedSolutionIdx] = useState(0);
  const [circleInputs, setCircleInputs] = useState<CircleInputStrings>(EMPTY_CIRCLE);
  const [rectInputs, setRectInputs] = useState<RectangleInputStrings>(EMPTY_RECTANGLE);
  const [trapInputs, setTrapInputs] = useState<TrapezoidInputStrings>(EMPTY_TRAPEZOID);

  const triResult = useMemo(() => solveTriangle(triInputs), [triInputs]);
  const activeIndex =
    selectedSolutionIdx < triResult.solutions.length ? selectedSolutionIdx : 0;
  const activeTriSolution = triResult.solutions[activeIndex];

  const circleResult = useMemo(() => solveCircle(circleInputs), [circleInputs]);
  const rectResult = useMemo(() => solveRectangle(rectInputs), [rectInputs]);
  const trapResult = useMemo(() => solveTrapezoid(trapInputs), [trapInputs]);

  const handleTriFieldChange = (field: FieldKey, value: string) => {
    setTriInputs((prev) => ({ ...prev, [field]: value }));
    setSelectedSolutionIdx(0);
  };

  const handleCircleFieldChange = (field: CircleFieldKey, value: string) => {
    setCircleInputs((prev) => ({ ...prev, [field]: value }));
  };

  const handleRectFieldChange = (field: RectangleFieldKey, value: string) => {
    setRectInputs((prev) => ({ ...prev, [field]: value }));
  };

  const handleTrapFieldChange = (field: TrapezoidFieldKey, value: string) => {
    setTrapInputs((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="app-shell">
      <Header
        activeShape={activeShape}
        onSelectShape={setActiveShape}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      />

      {activeShape === 'triangle' ? (
        <>
          <PresetBar
            presets={TRIANGLE_PRESETS}
            onSelectPreset={(values) => {
              setTriInputs(values);
              setSelectedSolutionIdx(0);
            }}
            onClear={() => {
              setTriInputs(EMPTY_TRIANGLE);
              setSelectedSolutionIdx(0);
            }}
          />

          <main className="workspace-grid">
            <TriangleCanvas
              inputs={triInputs}
              solution={activeTriSolution}
              error={triResult.error}
              onChangeField={handleTriFieldChange}
            />

            <div className="results-column">
              <ValidationBanner
                error={triResult.error}
                hint={triResult.hint}
                isEmpty={triResult.status === 'empty'}
                emptyText="Type directly into the triangle pills on the left—for example, all 3 sides (SSS), base c + height h, 2 sides and an angle (SAS / SSA), or 1 side and 2 angles (ASA / AAS)—or pick a preset above."
              />

              {triResult.status === 'solved' ? (
                <SolutionPanel
                  solutions={triResult.solutions}
                  selectedIndex={activeIndex}
                  onSelectSolution={setSelectedSolutionIdx}
                  isAmbiguousSsa={triResult.isAmbiguousSsa}
                  inputs={triInputs}
                />
              ) : null}
            </div>
          </main>
        </>
      ) : activeShape === 'circle' ? (
        <>
          <PresetBar
            presets={CIRCLE_PRESETS}
            onSelectPreset={setCircleInputs}
            onClear={() => setCircleInputs(EMPTY_CIRCLE)}
          />

          <main className="workspace-grid">
            <CircleCanvas
              inputs={circleInputs}
              solution={circleResult.solution}
              error={circleResult.error}
              onChangeField={handleCircleFieldChange}
            />

            <div className="results-column">
              <ValidationBanner
                error={circleResult.error}
                isEmpty={circleResult.status === 'empty'}
                emptyText="Type any one of radius (r), diameter (d), or circumference (C) into the circle pills on the left—or pick a preset above."
              />

              {circleResult.status === 'solved' && circleResult.solution ? (
                <CircleSolutionPanel
                  solution={circleResult.solution}
                  inputs={circleInputs}
                />
              ) : null}
            </div>
          </main>
        </>
      ) : activeShape === 'rectangle' ? (
        <>
          <PresetBar
            presets={RECTANGLE_PRESETS}
            onSelectPreset={setRectInputs}
            onClear={() => setRectInputs(EMPTY_RECTANGLE)}
          />

          <main className="workspace-grid">
            <RectangleCanvas
              inputs={rectInputs}
              solution={rectResult.solution}
              error={rectResult.error}
              onChangeField={handleRectFieldChange}
            />

            <div className="results-column">
              <ValidationBanner
                error={rectResult.error}
                hint={rectResult.hint}
                isEmpty={rectResult.status === 'empty'}
                emptyText="Type any two of width (w), height (h), diagonal (d), or perimeter (P) into the rectangle pills on the left—or pick a preset above."
              />

              {rectResult.status === 'solved' && rectResult.solution ? (
                <RectangleSolutionPanel
                  solution={rectResult.solution}
                  inputs={rectInputs}
                />
              ) : null}
            </div>
          </main>
        </>
      ) : (
        <>
          <PresetBar
            presets={TRAPEZOID_PRESETS}
            onSelectPreset={setTrapInputs}
            onClear={() => setTrapInputs(EMPTY_TRAPEZOID)}
          />

          <main className="workspace-grid">
            <TrapezoidCanvas
              inputs={trapInputs}
              solution={trapResult.solution}
              error={trapResult.error}
              onChangeField={handleTrapFieldChange}
            />

            <div className="results-column">
              <ValidationBanner
                error={trapResult.error}
                hint={trapResult.hint}
                isEmpty={trapResult.status === 'empty'}
                emptyText="Enter parallel bases (a, b) and height (h), or all four sides (a, b, c, d) into the trapezoid pills on the left—or pick a preset above."
              />

              {trapResult.status === 'solved' && trapResult.solution ? (
                <TrapezoidSolutionPanel
                  solution={trapResult.solution}
                  inputs={trapInputs}
                />
              ) : null}
            </div>
          </main>
        </>
      )}
    </div>
  );
}

export default App;
