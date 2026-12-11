import { describe, expect, it } from 'vitest';
import { formatNumber } from '../../utils/format';
import { solveTriangle } from './solver';
import type { TriangleInputStrings } from './types';

function emptyInputs(overrides: Partial<TriangleInputStrings> = {}): TriangleInputStrings {
  return { a: '', b: '', c: '', A: '', B: '', C: '', h: '', area: '', ...overrides };
}

describe('formatNumber', () => {
  it('trims trailing zeros and handles up to 4 decimals', () => {
    expect(formatNumber(6)).toBe('6');
    expect(formatNumber(6.5)).toBe('6.5');
    expect(formatNumber(17.320508)).toBe('17.3205');
    expect(formatNumber(-0)).toBe('0');
  });
});

describe('solveTriangle', () => {
  it('returns empty status when no inputs are provided', () => {
    const res = solveTriangle(emptyInputs());
    expect(res.status).toBe('empty');
    expect(res.solutions).toHaveLength(0);
  });

  it('solves SSS using Heron formula for scalene triangle (5, 7, 9)', () => {
    const res = solveTriangle(emptyInputs({ a: '5', b: '7', c: '9' }));
    expect(res.status).toBe('solved');
    expect(res.solutions).toHaveLength(1);
    const sol = res.solutions[0];
    expect(sol.isRightTriangle).toBe(false);
    expect(sol.formulas[0].method).toBe('heron');
    expect(sol.area).toBeCloseTo(17.41228, 4);
    expect(sol.angles.A + sol.angles.B + sol.angles.C).toBeCloseTo(180, 6);
  });

  it('detects 3-4-5 right triangle from SSS and includes both Heron and standard formula', () => {
    const res = solveTriangle(emptyInputs({ a: '3', b: '4', c: '5' }));
    expect(res.status).toBe('solved');
    const sol = res.solutions[0];
    expect(sol.isRightTriangle).toBe(true);
    expect(sol.rightAngleVertex).toBe('C');
    expect(sol.area).toBeCloseTo(6, 6);
    expect(sol.formulas.map((f) => f.method)).toEqual(['heron', 'standard-right']);
    expect(sol.formulas[1].result).toBeCloseTo(6, 6);
  });

  it('detects 5-12-13 and 1-1-sqrt(2) right triangles from SSS', () => {
    const res1 = solveTriangle(emptyInputs({ a: '5', b: '12', c: '13' }));
    expect(res1.solutions[0].isRightTriangle).toBe(true);
    expect(res1.solutions[0].area).toBeCloseTo(30, 6);

    const res2 = solveTriangle(emptyInputs({ a: '1', b: '1', c: String(Math.SQRT2) }));
    expect(res2.solutions[0].isRightTriangle).toBe(true);
    expect(res2.solutions[0].area).toBeCloseTo(0.5, 5);
  });

  it('solves SAS (a=6, b=8, C=60)', () => {
    const res = solveTriangle(emptyInputs({ a: '6', b: '8', C: '60' }));
    expect(res.status).toBe('solved');
    const sol = res.solutions[0];
    expect(sol.area).toBeCloseTo(24 * Math.sin(Math.PI / 3), 5);
    expect(sol.formulas[0].method).toBe('sas-trig');
  });

  it('solves ASA / AAS (c=10, A=30, B=60) and detects right triangle at C', () => {
    const res = solveTriangle(emptyInputs({ c: '10', A: '30', B: '60' }));
    expect(res.status).toBe('solved');
    const sol = res.solutions[0];
    expect(sol.angles.C).toBeCloseTo(90, 6);
    expect(sol.isRightTriangle).toBe(true);
    expect(sol.sides.a).toBeCloseTo(5, 5);
    expect(sol.sides.b).toBeCloseTo(5 * Math.sqrt(3), 5);
    expect(sol.formulas.map((f) => f.method)).toEqual(['aas-asa-trig', 'standard-right']);
  });

  it('solves SSA ambiguous case returning 2 valid triangles (a=7, b=10, A=30)', () => {
    const res = solveTriangle(emptyInputs({ a: '7', b: '10', A: '30' }));
    expect(res.status).toBe('solved');
    expect(res.isAmbiguousSsa).toBe(true);
    expect(res.solutions).toHaveLength(2);
    expect(res.solutions[0].angles.B).toBeCloseTo(45.5847, 3);
    expect(res.solutions[1].angles.B).toBeCloseTo(134.4153, 3);
    expect(res.solutions[0].area).toBeGreaterThan(res.solutions[1].area);
  });

  it('reports SSA_NO_SOLUTION when opposite side is too short', () => {
    const res = solveTriangle(emptyInputs({ a: '3', b: '10', A: '30' }));
    expect(res.status).toBe('invalid');
    expect(res.error?.code).toBe('SSA_NO_SOLUTION');
  });

  it('rejects Triangle Inequality violations (both degenerate 1-2-3 and strict 1-2-5)', () => {
    const deg = solveTriangle(emptyInputs({ a: '1', b: '2', c: '3' }));
    expect(deg.status).toBe('invalid');
    expect(deg.error?.code).toBe('TRIANGLE_INEQUALITY');

    const strict = solveTriangle(emptyInputs({ a: '1', b: '2', c: '5' }));
    expect(strict.status).toBe('invalid');
    expect(strict.error?.code).toBe('TRIANGLE_INEQUALITY');
  });

  it('rejects angles not summing to 180 or 2 angles >= 180', () => {
    const not180 = solveTriangle(emptyInputs({ A: '60', B: '60', C: '70' }));
    expect(not180.status).toBe('invalid');
    expect(not180.error?.code).toBe('ANGLE_SUM_NOT_180');

    const twoGe180 = solveTriangle(emptyInputs({ A: '100', B: '90', c: '5' }));
    expect(twoGe180.status).toBe('invalid');
    expect(twoGe180.error?.code).toBe('ANGLE_SUM_EXCEEDED');
  });

  it('returns underdetermined hint for AAA', () => {
    const aaa = solveTriangle(emptyInputs({ A: '60', B: '60', C: '60' }));
    expect(aaa.status).toBe('underdetermined');
    expect(aaa.hint).toMatch(/at least one side length/i);
  });

  it('enforces strict 0.001 consistency tolerance for 4-6 inputs', () => {
    const exact = solveTriangle(emptyInputs({ a: '3', b: '4', c: '5', C: '90' }));
    expect(exact.status).toBe('solved');

    // Rounded A=36.9° conflicts with exact 36.8699° under strict 0.001 tolerance
    const roundedConflict = solveTriangle(emptyInputs({ a: '3', b: '4', c: '5', A: '36.9' }));
    expect(roundedConflict.status).toBe('invalid');
    expect(roundedConflict.error?.code).toBe('INCONSISTENT_INPUTS');

    // Height on 3-4-5 with base c=5 is 2.4; entering h=2.5 must conflict
    const heightMatch = solveTriangle(emptyInputs({ a: '3', b: '4', c: '5', h: '2.4' }));
    expect(heightMatch.status).toBe('solved');
    expect(heightMatch.solutions[0].height).toBeCloseTo(2.4, 6);

    const heightConflict = solveTriangle(emptyInputs({ a: '3', b: '4', c: '5', h: '2.5' }));
    expect(heightConflict.status).toBe('invalid');
    expect(heightConflict.error?.code).toBe('INCONSISTENT_INPUTS');
  });

  it('solves Area immediately from base c and height h alone', () => {
    const res = solveTriangle(emptyInputs({ c: '10', h: '6' }));
    expect(res.status).toBe('solved');
    expect(res.solutions).toHaveLength(1);
    const sol = res.solutions[0];
    expect(sol.area).toBeCloseTo(30, 6);
    expect(sol.hasUniqueShape).toBe(false);
    expect(sol.formulas[0].method).toBe('base-height');
  });

  it('solves c + h + A uniquely and c + h + b with 2 solutions or error if b < h', () => {
    const unique = solveTriangle(emptyInputs({ c: '10', h: '5', A: '30' }));
    expect(unique.status).toBe('solved');
    expect(unique.solutions).toHaveLength(1);
    expect(unique.solutions[0].hasUniqueShape).toBe(true);
    expect(unique.solutions[0].sides.b).toBeCloseTo(10, 5);
    expect(unique.solutions[0].area).toBeCloseTo(25, 5);

    const twoSols = solveTriangle(emptyInputs({ c: '10', h: '4', b: '5' }));
    expect(twoSols.status).toBe('solved');
    expect(twoSols.isAmbiguousSsa).toBe(true);
    expect(twoSols.solutions).toHaveLength(2);
    expect(twoSols.solutions[0].area).toBeCloseTo(20, 5);
    expect(twoSols.solutions[1].area).toBeCloseTo(20, 5);

    const impossible = solveTriangle(emptyInputs({ c: '10', h: '6', b: '5' }));
    expect(impossible.status).toBe('invalid');
    expect(impossible.error?.code).toBe('HEIGHT_IMPOSSIBLE');
  });

  it('solves 2 angles + height h (A=30, B=60, h=5)', () => {
    const res = solveTriangle(emptyInputs({ A: '30', B: '60', h: '5' }));
    expect(res.status).toBe('solved');
    const sol = res.solutions[0];
    expect(sol.sides.b).toBeCloseTo(10, 5);
    expect(sol.isRightTriangle).toBe(true);
    expect(sol.height).toBeCloseTo(5, 5);
  });

  it('reverse solves from Area + c, Area + 2 sides (2 solutions & max error), Area + angles, and checks Area conflict', () => {
    const ac = solveTriangle(emptyInputs({ area: '30', c: '10' }));
    expect(ac.status).toBe('solved');
    expect(ac.solutions[0].height).toBeCloseTo(6, 6);
    expect(ac.solutions[0].hasUniqueShape).toBe(false);

    const a2s = solveTriangle(emptyInputs({ area: '12', a: '5', b: '6' }));
    expect(a2s.status).toBe('solved');
    expect(a2s.isAmbiguousSsa).toBe(true);
    expect(a2s.solutions).toHaveLength(2);
    expect(a2s.solutions[0].area).toBeCloseTo(12, 5);
    expect(a2s.solutions[1].area).toBeCloseTo(12, 5);

    const tooBig = solveTriangle(emptyInputs({ area: '20', a: '5', b: '6' }));
    expect(tooBig.status).toBe('invalid');
    expect(tooBig.error?.code).toBe('AREA_EXCEEDS_MAX');

    const aaa = solveTriangle(emptyInputs({ area: String(9 * Math.sqrt(3)), A: '60', B: '60' }));
    expect(aaa.status).toBe('solved');
    expect(aaa.solutions[0].sides.a).toBeCloseTo(6, 4);

    const conflict = solveTriangle(emptyInputs({ a: '3', b: '4', c: '5', area: '7' }));
    expect(conflict.status).toBe('invalid');
    expect(conflict.error?.code).toBe('INCONSISTENT_INPUTS');
    expect(conflict.error?.fields).toEqual(['area']);
  });
});
