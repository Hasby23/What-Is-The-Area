import { describe, expect, it } from 'vitest';
import { solveCircle } from './solver';
import type { CircleInputStrings } from './types';

function emptyCircle(overrides: Partial<CircleInputStrings> = {}): CircleInputStrings {
  return { r: '', d: '', C: '', area: '', ...overrides };
}

describe('solveCircle', () => {
  it('returns empty when no inputs are provided', () => {
    expect(solveCircle(emptyCircle()).status).toBe('empty');
  });

  it('solves from radius r = 5', () => {
    const res = solveCircle(emptyCircle({ r: '5' }));
    expect(res.status).toBe('solved');
    expect(res.solution?.diameter).toBeCloseTo(10, 6);
    expect(res.solution?.circumference).toBeCloseTo(10 * Math.PI, 6);
    expect(res.solution?.area).toBeCloseTo(25 * Math.PI, 6);
  });

  it('solves from diameter d = 12', () => {
    const res = solveCircle(emptyCircle({ d: '12' }));
    expect(res.status).toBe('solved');
    expect(res.solution?.radius).toBeCloseTo(6, 6);
    expect(res.solution?.area).toBeCloseTo(36 * Math.PI, 6);
  });

  it('solves from circumference C = 2π * 4', () => {
    const res = solveCircle(emptyCircle({ C: String(8 * Math.PI) }));
    expect(res.status).toBe('solved');
    expect(res.solution?.radius).toBeCloseTo(4, 5);
    expect(res.solution?.area).toBeCloseTo(16 * Math.PI, 5);
  });

  it('rejects non-positive values', () => {
    const res = solveCircle(emptyCircle({ r: '-3' }));
    expect(res.status).toBe('invalid');
    expect(res.error?.code).toBe('NON_POSITIVE_VALUE');
  });

  it('enforces strict ±0.001 consistency when multiple fields are entered', () => {
    const match = solveCircle(emptyCircle({ r: '5', d: '10' }));
    expect(match.status).toBe('solved');

    const conflict = solveCircle(emptyCircle({ r: '5', d: '10.1' }));
    expect(conflict.status).toBe('invalid');
    expect(conflict.error?.code).toBe('INCONSISTENT_INPUTS');
    expect(conflict.error?.fields).toEqual(['d']);
  });

  it('reverse solves from Target Area alone and detects Area conflict', () => {
    const res = solveCircle(emptyCircle({ area: String(25 * Math.PI) }));
    expect(res.status).toBe('solved');
    expect(res.solution?.radius).toBeCloseTo(5, 5);
    expect(res.solution?.diameter).toBeCloseTo(10, 5);

    const conflict = solveCircle(emptyCircle({ r: '5', area: '80' }));
    expect(conflict.status).toBe('invalid');
    expect(conflict.error?.code).toBe('INCONSISTENT_INPUTS');
    expect(conflict.error?.fields).toEqual(['area']);
  });
});
