# WhatIsTheArea

An interactive geometry area and theorem solver built with **React**, **TypeScript**, and **Vite** — starting with **Triangles** and structured to expand to additional shapes.

## Features

- **Interactive True-Proportion SVG Triangle**: Enter known values directly on the triangle's sides (`a`, `b`, `c`), opposite angles (`A°`, `B°`, `C°`), and perpendicular height (`h`).
- **Multi-Method Area Solving**:
  - **SSS (3 sides)**: Calculates area using **Heron's Formula** and detects right triangles to also show the **Standard Right-Triangle Formula** ($\frac{1}{2} \times \text{base} \times \text{height}$).
  - **Base & Height (`c`, `h`)**: Immediately calculates $\text{Area} = \frac{1}{2} \times c \times h$, even when the remaining sides and angles are not yet fixed.
  - **SAS & ASA / AAS**: Solves missing sides and angles using the Law of Cosines and Law of Sines with step-by-step substituted calculations.
  - **SSA Ambiguous Case**: Detects when two valid triangles exist and lets you switch between both solutions on the diagram.
- **Geometric Validation**:
  - Enforces the **Triangle Inequality Theorem** ($a + b > c$, etc.).
  - Validates that interior angles sum to **$180^\circ$** and stay strictly within $(0^\circ, 180^\circ)$.
  - Performs strict `±0.001` consistency checking when 4 or more constraints are entered.
- **Smart Formatting**: Uses full floating-point precision internally and formats displayed values up to 4 decimal places with trailing zeros trimmed.

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Run unit tests (Vitest)
npm test

# Build for production
npm run build
```

## Project Structure

```text
src/
├── geometry/triangle/
│   ├── types.ts        # Domain types for inputs, solutions, formulas, and errors
│   ├── solver.ts       # Triangle validation, theorem solver, and worked steps
│   ├── layout.ts       # True-proportion SVG coordinates, altitude, and pill layout
│   └── solver.test.ts  # Vitest unit test suite
├── components/
│   ├── Header.tsx
│   ├── PresetBar.tsx
│   ├── TriangleCanvas.tsx
│   ├── SolutionPanel.tsx
│   └── ValidationBanner.tsx
├── utils/
│   └── format.ts
├── App.tsx
└── index.css
```
