import { describe, expect, it } from 'vitest';
import { solveTrapezoid } from './solver';
import type { TrapezoidInputStrings } from './types';

function emptyTrap(overrides: Partial<TrapezoidInputStrings> = {}): TrapezoidInputStrings {
  return { a: '', b: '', h: '', c: '', d: '', area: '', ...overrides };
}

describe('solveTrapezoid', () => {
  it('returns empty and underdetermined appropriately', () => {
    expect(solveTrapezoid(emptyTrap()).status).toBe('empty');
    expect(solveTrapezoid(emptyTrap({ a: '6', b: '10' })).status).toBe('underdetermined');
  });

  it('solves exact area from a, b, h alone (a=6, b=10, h=4)', () => {
    const res = solveTrapezoid(emptyTrap({ a: '6', b: '10', h: '4' }));
    expect(res.status).toBe('solved');
    expect(res.solution?.area).toBeCloseTo(32, 6);
    expect(res.solution?.hasUniqueShape).toBe(false);
  });

  it('solves right trapezoid from a, b, h, c (a=6, b=10, h=3, c=3)', () => {
    const res = solveTrapezoid(emptyTrap({ a: '6', b: '10', h: '3', c: '3' }));
    expect(res.status).toBe('solved');
    expect(res.solution?.hasUniqueShape).toBe(true);
    expect(res.solution?.classification).toBe('Right Trapezoid');
    expect(res.solution?.rightLeg).toBeCloseTo(5, 6);
    expect(res.solution?.area).toBeCloseTo(24, 6);
    expect(res.solution?.perimeter).toBeCloseTo(24, 6);
  });

  it('solves isosceles trapezoid from all 4 sides (a=6, b=12, c=5, d=5)', () => {
    const res = solveTrapezoid(emptyTrap({ a: '6', b: '12', c: '5', d: '5' }));
    expect(res.status).toBe('solved');
    expect(res.solution?.classification).toBe('Isosceles Trapezoid');
    expect(res.solution?.height).toBeCloseTo(4, 6);
    expect(res.solution?.area).toBeCloseTo(36, 6);
  });

  it('rejects impossible 4-side trapezoid and leg shorter than height', () => {
    const badSides = solveTrapezoid(emptyTrap({ a: '2', b: '12', c: '3', d: '4' }));
    expect(badSides.status).toBe('invalid');
    expect(badSides.error?.code).toBe('TRAPEZOID_INEQUALITY');

    const shortLeg = solveTrapezoid(emptyTrap({ a: '6', b: '10', h: '5', c: '4' }));
    expect(shortLeg.status).toBe('invalid');
    expect(shortLeg.error?.code).toBe('LEG_SHORTER_THAN_HEIGHT');
  });

  it('enforces strict ±0.001 consistency when all 5 fields are entered', () => {
    const ok = solveTrapezoid(emptyTrap({ a: '6', b: '10', h: '3', c: '3', d: '5' }));
    expect(ok.status).toBe('solved');

    const conflict = solveTrapezoid(emptyTrap({ a: '6', b: '10', h: '3', c: '3', d: '5.1' }));
    expect(conflict.status).toBe('invalid');
    expect(conflict.error?.code).toBe('INCONSISTENT_INPUTS');
  });

  it('reverse solves from Area + (a, b), (a, h), (b, h) and rejects AREA_TOO_SMALL', () => {
    const ab = solveTrapezoid(emptyTrap({ area: '32', a: '6', b: '10' }));
    expect(ab.status).toBe('solved');
    expect(ab.solution?.height).toBeCloseTo(4, 6);

    const ah = solveTrapezoid(emptyTrap({ area: '32', a: '6', h: '4' }));
    expect(ah.status).toBe('solved');
    expect(ah.solution?.bottomBase).toBeCloseTo(10, 6);

    const small = solveTrapezoid(emptyTrap({ area: '10', a: '6', h: '4' }));
    expect(small.status).toBe('invalid');
    expect(small.error?.code).toBe('AREA_TOO_SMALL');
  });
});
