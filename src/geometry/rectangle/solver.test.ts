import { describe, expect, it } from 'vitest';
import { solveRectangle } from './solver';
import type { RectangleInputStrings } from './types';

function emptyRect(overrides: Partial<RectangleInputStrings> = {}): RectangleInputStrings {
  return { w: '', h: '', d: '', P: '', area: '', ...overrides };
}

describe('solveRectangle', () => {
  it('returns empty and underdetermined appropriately', () => {
    expect(solveRectangle(emptyRect()).status).toBe('empty');
    expect(solveRectangle(emptyRect({ w: '5' })).status).toBe('underdetermined');
  });

  it('solves from width and height (w=8, h=5)', () => {
    const res = solveRectangle(emptyRect({ w: '8', h: '5' }));
    expect(res.status).toBe('solved');
    expect(res.solution?.area).toBeCloseTo(40, 6);
    expect(res.solution?.perimeter).toBeCloseTo(26, 6);
    expect(res.solution?.diagonal).toBeCloseTo(Math.hypot(8, 5), 6);
    expect(res.solution?.isSquare).toBe(false);
  });

  it('detects square when w === h', () => {
    const res = solveRectangle(emptyRect({ w: '6', h: '6' }));
    expect(res.status).toBe('solved');
    expect(res.solution?.isSquare).toBe(true);
    expect(res.solution?.area).toBeCloseTo(36, 6);
  });

  it('solves from width and diagonal (w=3, d=5)', () => {
    const res = solveRectangle(emptyRect({ w: '3', d: '5' }));
    expect(res.status).toBe('solved');
    expect(res.solution?.height).toBeCloseTo(4, 6);
    expect(res.solution?.area).toBeCloseTo(12, 6);
  });

  it('rejects diagonal <= width', () => {
    const res = solveRectangle(emptyRect({ w: '6', d: '5' }));
    expect(res.status).toBe('invalid');
    expect(res.error?.code).toBe('DIAGONAL_TOO_SHORT');
  });

  it('solves from diagonal and perimeter and rejects impossible pairs', () => {
    const res = solveRectangle(emptyRect({ d: '5', P: '14' }));
    expect(res.status).toBe('solved');
    expect(res.solution?.area).toBeCloseTo(12, 6);

    const bad = solveRectangle(emptyRect({ d: '8', P: '14' }));
    expect(bad.status).toBe('invalid');
    expect(bad.error?.code).toBe('INVALID_RECTANGLE_GEOMETRY');
  });

  it('enforces strict ±0.001 consistency when 3+ fields are entered', () => {
    const ok = solveRectangle(emptyRect({ w: '3', h: '4', d: '5' }));
    expect(ok.status).toBe('solved');

    const conflict = solveRectangle(emptyRect({ w: '3', h: '4', d: '5.1' }));
    expect(conflict.status).toBe('invalid');
    expect(conflict.error?.code).toBe('INCONSISTENT_INPUTS');
  });

  it('reverse solves from Area + w, Area + P, Area + d, and rejects AREA_EXCEEDS_MAX', () => {
    const aw = solveRectangle(emptyRect({ area: '48', w: '6' }));
    expect(aw.status).toBe('solved');
    expect(aw.solution?.height).toBeCloseTo(8, 6);

    const aP = solveRectangle(emptyRect({ area: '24', P: '20' }));
    expect(aP.status).toBe('solved');
    expect(aP.solution?.width).toBeCloseTo(6, 6);
    expect(aP.solution?.height).toBeCloseTo(4, 6);

    const ad = solveRectangle(emptyRect({ area: '12', d: '5' }));
    expect(ad.status).toBe('solved');
    expect(ad.solution?.width).toBeCloseTo(4, 6);
    expect(ad.solution?.height).toBeCloseTo(3, 6);

    const tooBig = solveRectangle(emptyRect({ area: '30', P: '20' }));
    expect(tooBig.status).toBe('invalid');
    expect(tooBig.error?.code).toBe('AREA_EXCEEDS_MAX');
  });
});
