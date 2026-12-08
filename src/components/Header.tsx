export type ShapeKind = 'triangle' | 'circle' | 'rectangle';

interface HeaderProps {
  activeShape: ShapeKind;
  onSelectShape: (shape: ShapeKind) => void;
}

export function Header({ activeShape, onSelectShape }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">
          {activeShape === 'circle' ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="12" cy="12" r="8.5" />
            </svg>
          ) : activeShape === 'rectangle' ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <rect x="4" y="6" width="16" height="12" rx="1.5" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <polygon points="12 3 21 19 3 19" strokeLinejoin="round" />
            </svg>
          )}
        </div>
        <div>
          <h1 className="brand-title">WhatIsTheArea</h1>
          <p className="brand-subtitle">Interactive geometry area &amp; theorem solver</p>
        </div>
      </div>

      <nav className="shape-nav" aria-label="Shape selector">
        <button
          type="button"
          className={`shape-tab ${activeShape === 'triangle' ? 'active' : ''}`}
          aria-pressed={activeShape === 'triangle'}
          onClick={() => onSelectShape('triangle')}
        >
          Triangle
        </button>
        <button
          type="button"
          className={`shape-tab ${activeShape === 'circle' ? 'active' : ''}`}
          aria-pressed={activeShape === 'circle'}
          onClick={() => onSelectShape('circle')}
        >
          Circle
        </button>
        <button
          type="button"
          className={`shape-tab ${activeShape === 'rectangle' ? 'active' : ''}`}
          aria-pressed={activeShape === 'rectangle'}
          onClick={() => onSelectShape('rectangle')}
        >
          Rectangle
        </button>
        <span className="shape-tab upcoming" title="Coming soon">
          Trapezoid <span className="soon-badge">Soon</span>
        </span>
      </nav>
    </header>
  );
}
