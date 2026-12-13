export type ShapeKind = 'triangle' | 'circle' | 'rectangle' | 'trapezoid';
export type ThemeMode = 'light' | 'dark';

interface HeaderProps {
  activeShape: ShapeKind;
  onSelectShape: (shape: ShapeKind) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function Header({ activeShape, onSelectShape, theme, onToggleTheme }: HeaderProps) {
  const isDark = theme === 'dark';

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
          ) : activeShape === 'trapezoid' ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <polygon points="7 6 17 6 21 18 3 18" strokeLinejoin="round" />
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

      <div className="header-actions">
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
          <button
            type="button"
            className={`shape-tab ${activeShape === 'trapezoid' ? 'active' : ''}`}
            aria-pressed={activeShape === 'trapezoid'}
            onClick={() => onSelectShape('trapezoid')}
          >
            Trapezoid
          </button>
        </nav>

        <button
          type="button"
          className="theme-toggle"
          onClick={onToggleTheme}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-pressed={isDark}
        >
          {isDark ? (
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" strokeLinejoin="round" />
            </svg>
          )}
        </button>
      </div>
    </header>
  );
}
