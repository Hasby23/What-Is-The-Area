import { useMemo, useState } from 'react';
import { Header } from './components/Header';
import { PresetBar } from './components/PresetBar';
import { SolutionPanel } from './components/SolutionPanel';
import { TriangleCanvas } from './components/TriangleCanvas';
import { ValidationBanner } from './components/ValidationBanner';
import { solveTriangle } from './geometry/triangle/solver';
import type { FieldKey, TriangleInputStrings } from './geometry/triangle/types';

const EMPTY_INPUTS: TriangleInputStrings = {
  a: '',
  b: '',
  c: '',
  A: '',
  B: '',
  C: '',
  h: '',
};

export function App() {
  const [inputs, setInputs] = useState<TriangleInputStrings>(EMPTY_INPUTS);
  const [selectedSolutionIdx, setSelectedSolutionIdx] = useState(0);

  const result = useMemo(() => solveTriangle(inputs), [inputs]);
  const activeIndex =
    selectedSolutionIdx < result.solutions.length ? selectedSolutionIdx : 0;
  const activeSolution = result.solutions[activeIndex];

  const handleFieldChange = (field: FieldKey, value: string) => {
    setInputs((prev) => ({ ...prev, [field]: value }));
    setSelectedSolutionIdx(0);
  };

  const handleSelectPreset = (values: TriangleInputStrings) => {
    setInputs(values);
    setSelectedSolutionIdx(0);
  };

  const handleClear = () => {
    setInputs(EMPTY_INPUTS);
    setSelectedSolutionIdx(0);
  };

  return (
    <div className="app-shell">
      <Header />
      <PresetBar onSelectPreset={handleSelectPreset} onClear={handleClear} />

      <main className="workspace-grid">
        <TriangleCanvas
          inputs={inputs}
          solution={activeSolution}
          error={result.error}
          onChangeField={handleFieldChange}
        />

        <div className="results-column">
          <ValidationBanner
            error={result.error}
            hint={result.hint}
            isEmpty={result.status === 'empty'}
          />

          {result.status === 'solved' ? (
            <SolutionPanel
              solutions={result.solutions}
              selectedIndex={activeIndex}
              onSelectSolution={setSelectedSolutionIdx}
              isAmbiguousSsa={result.isAmbiguousSsa}
              inputs={inputs}
            />
          ) : null}
        </div>
      </main>
    </div>
  );
}

export default App;
