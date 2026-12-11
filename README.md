# WhatIsTheArea

**WhatIsTheArea** is an interactive, bidirectional geometry area and theorem solver built with **React**, **TypeScript**, and **Vite**. Type known measurements directly onto true-proportion geometric diagrams—**Triangles**, **Circles**, **Rectangles**, and **Trapezoids**—or enter a **Target Area** to reverse-solve missing dimensions, complete with geometric validation and step-by-step worked formulas.

---

## Supported Shapes & Capabilities

### 1. Triangle
Enter any valid combination of sides (`a`, `b`, `c`), opposite interior angles (`A°`, `B°`, `C°`), perpendicular height (`h` to base `c`), and optional **Target Area**:
- **SSS (All 3 Sides)**: Calculates area using **Heron's Formula**, computes all angles via the Law of Cosines, and automatically detects right triangles to also display the **Standard Right-Triangle Formula** ($\frac{1}{2} \times \text{base} \times \text{height}$).
- **Base & Height (`c`, `h`)**: Immediately calculates $\text{Area} = \frac{1}{2} \times c \times h$ (noting when remaining sides/angles vary without a 3rd constraint).
- **SAS, ASA / AAS & SSA Ambiguous Case**: Solves missing sides/angles via Law of Cosines & Law of Sines, and lets you switch between both valid triangles when SSA has two solutions.
- **Reverse Solving from Area**: Back-solve from `Area + c`, `Area + h`, `Area + 2 sides` (including acute/obtuse dual solutions), `Area + 1 side + 1 angle`, or `Area + angles (AAA)`.
- **Geometric Validation**: Enforces the **Triangle Inequality Theorem**, checks that interior angles sum to **$180^\circ$**, and detects impossible heights or areas exceeding the geometric maximum.

### 2. Circle
Enter any **one** (or more) of Radius (`r`), Diameter (`d`), Circumference (`C`), or **Target Area**:
- Computes **Area** ($\pi r^2$) in both decimal and exact $\pi$ form (e.g., `25π`), or reverse-solves $r = \sqrt{\text{Area} / \pi}$, $d$, and $C$ from Target Area alone.

### 3. Rectangle (and Square)
Enter any **two** (or more) of Width (`w`), Height (`h`), Diagonal (`d`), Perimeter (`P`), or **Target Area**:
- Solves **Area** ($w \times h$) and missing dimensions, or reverse-solves from `Area + w`, `Area + h`, `Area + P`, or `Area + d` with maximum-area validation.
- Automatically detects **Squares** ($w = h$).

### 4. Trapezoid
Enter parallel bases (`a`, `b`), height (`h`), legs (`c`, `d`), or **Target Area**:
- Solves from `a, b, h` (plus optional leg `c` or `d`), from all 4 sides (`a, b, c, d`) via Heron's residual triangle, or reverse-solves `h`, `a`, or `b` from **Target Area**.
- Classifies **Right**, **Isosceles**, and **Scalene** trapezoids.

---

## Key Design Highlights

- **True-Proportion Interactive Diagrams**: Shapes reshape dynamically in real time on a light drafting-paper canvas, with non-overlapping inline input pills.
- **Entered vs. Auto-Calculated Separation**: Derived values appear as subtle placeholders so they never overwrite or lock your inputs.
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
