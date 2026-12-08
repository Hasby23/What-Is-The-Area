# WhatIsTheArea

**WhatIsTheArea** is an interactive, visual geometry area and theorem solver built with **React**, **TypeScript**, and **Vite**. Instead of filling out plain text forms, you type known measurements directly onto true-proportion geometric diagrams—**Triangles**, **Circles**, and **Rectangles**—and the app solves the missing dimensions, validates geometric laws, and shows step-by-step worked formulas with your numbers substituted.

---

## Supported Shapes & Capabilities

### 1. Triangle
Enter any valid combination of sides (`a`, `b`, `c`), opposite interior angles (`A°`, `B°`, `C°`), and perpendicular height (`h` to base `c`):
- **SSS (All 3 Sides)**: Calculates area using **Heron's Formula**, computes all angles via the Law of Cosines, and automatically detects right triangles to also display the **Standard Right-Triangle Formula** ($\frac{1}{2} \times \text{base} \times \text{height}$).
- **Base & Height (`c`, `h`)**: Immediately calculates $\text{Area} = \frac{1}{2} \times c \times h$ (noting when remaining sides/angles vary without a 3rd constraint) and solves the full triangle whenever a 3rd value is added.
- **SAS & ASA / AAS**: Solves missing sides and angles using the Law of Cosines and Law of Sines.
- **SSA Ambiguous Case**: Detects when two valid triangles exist and lets you switch between both solutions (`Triangle 1` and `Triangle 2`) on the live diagram.
- **Geometric Validation**: Enforces the **Triangle Inequality Theorem**, checks that interior angles sum to **$180^\circ$**, and detects impossible heights or unreachable sides.

### 2. Circle
Enter any **one** (or more) of Radius (`r`), Diameter (`d`), or Circumference (`C`):
- Computes **Area** ($\pi r^2$) in both decimal and exact $\pi$ form (e.g., `25π`), along with all derived properties ($d = 2r$, $C = 2\pi r$).

### 3. Rectangle (and Square)
Enter any **two** (or more) of Width (`w`), Height (`h`), Diagonal (`d`), or Perimeter (`P`):
- Solves **Area** ($w \times h$) and missing dimensions using $d = \sqrt{w^2 + h^2}$ and $P = 2(w + h)$.
- Automatically detects **Squares** ($w = h$) and validates diagonal/perimeter geometry bounds.

---

## Key Design Highlights

- **True-Proportion Interactive Diagrams**: Shapes reshape dynamically in real time on a light drafting-paper canvas, with non-overlapping inline input pills.
- **Entered vs. Auto-Calculated Separation**: Derived values appear as subtle placeholders so they never overwrite or lock your inputs—typing into a calculated field adds a new constraint.
- **Strict Consistency Checking (`±0.001`)**: Entering redundant or overdetermined measurements verifies them against the solved geometry and flags any contradiction with expected vs. entered values.
- **Smart Precision**: Uses full floating-point precision internally and formats displayed values up to 4 decimal places with trailing zeros trimmed.

---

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

---

## Project Structure

```text
public/
└── favicon.svg
src/
├── geometry/
│   ├── triangle/       # Triangle solver, SVG layout + collision avoidance, tests
│   ├── circle/         # Circle solver & tests
│   └── rectangle/      # Rectangle solver & tests
├── components/
│   ├── Header.tsx
│   ├── PresetBar.tsx
│   ├── TriangleCanvas.tsx
│   ├── SolutionPanel.tsx
│   ├── CircleCanvas.tsx
│   ├── CircleSolutionPanel.tsx
│   ├── RectangleCanvas.tsx
│   ├── RectangleSolutionPanel.tsx
│   └── ValidationBanner.tsx
├── utils/
│   └── format.ts
├── App.tsx
└── index.css
```
