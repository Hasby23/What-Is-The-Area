import { formatNumber, parseOptionalNumber } from '../../utils/format';
import type {
  TrapezoidFieldKey,
  TrapezoidInputStrings,
  TrapezoidSolution,
  TrapezoidSolveResult,
  TrapezoidWorkedFormula,
} from './types';

const FIELD_KEYS: TrapezoidFieldKey[] = ['a', 'b', 'h', 'c', 'd'];
const STRICT_TOLERANCE = 1e-3;

const FIELD_LABELS: Record<TrapezoidFieldKey, string> = {
  a: 'Top base (a)',
  b: 'Bottom base (b)',
  h: 'Height (h)',
  c: 'Left leg (c)',
  d: 'Right leg (d)',
};

function classifyTrapezoid(
  h: number,
  c: number,
  d: number,
): TrapezoidSolution['classification'] {
  const legTol = 1e-4 * Math.max(c, d, h);
  if (Math.abs(c - h) <= legTol || Math.abs(d - h) <= legTol) {
    return 'Right Trapezoid';
  }
  if (Math.abs(c - d) <= legTol) {
    return 'Isosceles Trapezoid';
  }
  return 'Scalene Trapezoid';
}

export function solveTrapezoid(inputs: TrapezoidInputStrings): TrapezoidSolveResult {
  const parsed: Partial<Record<TrapezoidFieldKey, number>> = {};
  const invalidFields: TrapezoidFieldKey[] = [];

  for (const key of FIELD_KEYS) {
    const val = parseOptionalNumber(inputs[key]);
    if (val !== null) {
      if (Number.isNaN(val)) invalidFields.push(key);
      else parsed[key] = val;
    }
  }

  if (invalidFields.length > 0) {
    return {
      status: 'invalid',
      error: {
        code: 'INVALID_NUMBER',
        title: 'Invalid numeric input',
        details: `Please enter valid numbers for: ${invalidFields.join(', ')}.`,
        fields: invalidFields,
      },
    };
  }

  const nonPositive = FIELD_KEYS.filter((k) => parsed[k] !== undefined && parsed[k]! <= 0);
  if (nonPositive.length > 0) {
    return {
      status: 'invalid',
      error: {
        code: 'NON_POSITIVE_VALUE',
        title: 'Measurements must be positive',
        details: `${nonPositive.map((k) => FIELD_LABELS[k]).join(', ')} must be greater than 0.`,
        fields: nonPositive,
      },
    };
  }

  const enteredKeys = FIELD_KEYS.filter((k) => parsed[k] !== undefined);
  if (enteredKeys.length === 0) {
    return { status: 'empty' };
  }

  const hasABH = parsed.a !== undefined && parsed.b !== undefined && parsed.h !== undefined;
  const has4Sides =
    parsed.a !== undefined &&
    parsed.b !== undefined &&
    parsed.c !== undefined &&
    parsed.d !== undefined;

  if (!hasABH && !has4Sides) {
    return {
      status: 'underdetermined',
      hint: 'Enter top base a, bottom base b, and height h (or all 4 sides a, b, c, d) to calculate the area.',
    };
  }

  let a: number;
  let b: number;
  let h: number;
  let c: number;
  let d: number;
  let topOffsetX: number;
  let hasUniqueShape = true;
  const formulas: TrapezoidWorkedFormula[] = [];

  if (hasABH) {
    a = parsed.a!;
    b = parsed.b!;
    h = parsed.h!;

    if (parsed.c !== undefined) {
      if (parsed.c < h - 1e-6 * Math.max(1, h)) {
        return {
          status: 'invalid',
          error: {
            code: 'LEG_SHORTER_THAN_HEIGHT',
            title: 'Leg shorter than height',
            details: `Left leg c (${formatNumber(parsed.c)}) cannot be shorter than height h (${formatNumber(h)}).`,
            fields: ['c', 'h'],
          },
        };
      }
      c = parsed.c;
      topOffsetX = Math.sqrt(Math.max(0, c * c - h * h));
      const rightDx = b - (topOffsetX + a);
      d = Math.hypot(rightDx, h);
    } else if (parsed.d !== undefined) {
      if (parsed.d < h - 1e-6 * Math.max(1, h)) {
        return {
          status: 'invalid',
          error: {
            code: 'LEG_SHORTER_THAN_HEIGHT',
            title: 'Leg shorter than height',
            details: `Right leg d (${formatNumber(parsed.d)}) cannot be shorter than height h (${formatNumber(h)}).`,
            fields: ['d', 'h'],
          },
        };
      }
      d = parsed.d;
      const rightDx = Math.sqrt(Math.max(0, d * d - h * h));
      topOffsetX = b - a - rightDx;
      c = Math.hypot(topOffsetX, h);
    } else {
      // Only a, b, h: Area is exact; render symmetric representative shape
      hasUniqueShape = false;
      topOffsetX = (b - a) / 2;
      const leg = Math.hypot(topOffsetX, h);
      c = leg;
      d = leg;
    }

    const area = ((a + b) / 2) * h;
    formulas.push({
      id: 'trap-area',
      title: 'Trapezoid Area Formula',
      badge: 'Bases (a, b) + Height (h)',
      expression: 'Area = ½ × (a + b) × h',
      steps: [
        `Average base = (${formatNumber(a)} + ${formatNumber(b)}) / 2 = ${formatNumber((a + b) / 2)}`,
        `Area = ${formatNumber((a + b) / 2)} × ${formatNumber(h)} = ${formatNumber(area)}`,
      ],
      result: area,
    });
  } else {
    // 4 sides: a, b, c, d
    a = parsed.a!;
    b = parsed.b!;
    c = parsed.c!;
    d = parsed.d!;
    const diff = Math.abs(b - a);

    if (diff <= 1e-9 * Math.max(a, b)) {
      return {
        status: 'underdetermined',
        hint: 'When bases a and b are equal, the shape is a parallelogram — enter height h to calculate the area.',
      };
    }

    if (c + d <= diff || c + diff <= d || d + diff <= c) {
      return {
        status: 'invalid',
        error: {
          code: 'TRAPEZOID_INEQUALITY',
          title: 'Invalid trapezoid side lengths',
          details: `Legs c (${formatNumber(c)}), d (${formatNumber(d)}), and base difference |b − a| (${formatNumber(diff)}) cannot form a closed trapezoid (must satisfy triangle inequality).`,
          fields: ['a', 'b', 'c', 'd'],
        },
      };
    }

    const s = (c + d + diff) / 2;
    const triArea = Math.sqrt(Math.max(0, s * (s - c) * (s - d) * (s - diff)));
    h = (2 * triArea) / diff;
    const area = ((a + b) / 2) * h;

    const dxLeft = (diff * diff + c * c - d * d) / (2 * diff);
    topOffsetX = b > a ? dxLeft : -dxLeft;

    formulas.push({
      id: 'trap-4-sides',
      title: 'Trapezoid Area from 4 Sides',
      badge: "Heron's Residual Triangle",
      expression: 'Area = ½ × (a + b) × h',
      steps: [
        `Base difference k = |b − a| = ${formatNumber(diff)}`,
        `Residual triangle (c, d, k) semi-perimeter s = ${formatNumber(s)},  triangle area = ${formatNumber(triArea)}`,
        `Height h = (2 × ${formatNumber(triArea)}) / ${formatNumber(diff)} = ${formatNumber(h)}`,
        `Area = ½ × (${formatNumber(a)} + ${formatNumber(b)}) × ${formatNumber(h)} = ${formatNumber(area)}`,
      ],
      result: area,
    });
  }

  const area = ((a + b) / 2) * h;
  const perimeter = a + b + c + d;

  // Strict ±0.001 consistency check when all 5 fields are entered
  if (enteredKeys.length > 4 || (hasABH && parsed.c !== undefined && parsed.d !== undefined)) {
    const expectedMap: Record<TrapezoidFieldKey, number> = { a, b, h, c, d };
    for (const key of enteredKeys) {
      const entered = parsed[key]!;
      const expected = expectedMap[key];
      const tol = STRICT_TOLERANCE * Math.max(1, expected);
      if (Math.abs(entered - expected) > tol) {
        return {
          status: 'invalid',
          error: {
            code: 'INCONSISTENT_INPUTS',
            title: 'Conflicting trapezoid measurements',
            details: `Entered ${key} = ${formatNumber(entered)}, but the other constraints require ${key} = ${formatNumber(expected)} (tolerance ±${STRICT_TOLERANCE}).`,
            fields: [key],
          },
        };
      }
    }
  }

  const solution: TrapezoidSolution = {
    topBase: a,
    bottomBase: b,
    height: h,
    leftLeg: c,
    rightLeg: d,
    topOffsetX,
    area,
    perimeter,
    hasUniqueShape,
    classification: classifyTrapezoid(h, c, d),
    formulas,
  };

  return { status: 'solved', solution };
}
