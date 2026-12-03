export function Header() {
  return (
    <header className="site-header">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <polygon points="12 3 21 19 3 19" strokeLinejoin="round" />
          </svg>
        </div>
        <div>
          <h1 className="brand-title">WhatIsTheArea</h1>
          <p className="brand-subtitle">Interactive geometry area &amp; theorem solver</p>
        </div>
      </div>

      <nav className="shape-nav" aria-label="Shape selector">
        <span className="shape-tab active">Triangle</span>
        <span className="shape-tab upcoming" title="Coming soon">
          Circle <span className="soon-badge">Soon</span>
        </span>
        <span className="shape-tab upcoming" title="Coming soon">
          Trapezoid <span className="soon-badge">Soon</span>
        </span>
      </nav>
    </header>
  );
}
