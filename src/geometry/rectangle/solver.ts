import { formatNumber, parseOptionalNumber } from '../../utils/format';
import type {
  RectangleFieldKey,
  RectangleInputStrings,
  RectangleSolution,
  RectangleSolveResult,
  RectangleWorkedFormula,
} from './types';

const FIELD_KEYS: RectangleFieldKey[] = ['w', 'h', 'd', 'P'];
const STRICT_TOLERANCE = 1e-3;

const FIELD_LABELS: Record<RectangleFieldKey, string> = {
  w: 'Width (w)',
  h: 'Height (h)',
  d: 'Diagonal (d)',
  P: 'Perimeter (P)',
};

export function solveRectangle(inputs: RectangleInputStrings): RectangleSolveResult {
  const parsed: Partial<Record<RectangleFieldKey, number>> = {};
  const invalidFields: RectangleFieldKey[] = [];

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

  if (enteredKeys.length < 2) {
    return {
      status: 'underdetermined',
      hint: 'Enter at least 2 values (for example, width w and height h, or width w and diagonal d) to solve the rectangle.',
    };
  }

  let width: number;
  let height: number;
  const derivationSteps: string[] = [];
  let badge = 'Width × Height';

  if (parsed.w !== undefined && parsed.h !== undefined) {
    width = parsed.w;
    height = parsed.h;
  } else if (parsed.w !== undefined && parsed.d !== undefined) {
    if (parsed.d <= parsed.w) {
      return {
        status: 'invalid',
        error: {
          code: 'DIAGONAL_TOO_SHORT',
          title: 'Diagonal must be longer than width',
          details: `Diagonal d (${formatNumber(parsed.d)}) must be strictly greater than width w (${formatNumber(parsed.w)}).`,
          fields: ['w', 'd'],
        },
      };
    }
    width = parsed.w;
    height = Math.sqrt(parsed.d * parsed.d - width * width);
    badge = 'Width + Diagonal';
    derivationSteps.push(
      `Height h = √(d² − w²) = √(${formatNumber(parsed.d)}² − ${formatNumber(width)}²) = ${formatNumber(height)}`,
    );
  } else if (parsed.h !== undefined && parsed.d !== undefined) {
    if (parsed.d <= parsed.h) {
      return {
        status: 'invalid',
        error: {
          code: 'DIAGONAL_TOO_SHORT',
          title: 'Diagonal must be longer than height',
          details: `Diagonal d (${formatNumber(parsed.d)}) must be strictly greater than height h (${formatNumber(parsed.h)}).`,
          fields: ['h', 'd'],
        },
      };
    }
    height = parsed.h;
    width = Math.sqrt(parsed.d * parsed.d - height * height);
    badge = 'Height + Diagonal';
    derivationSteps.push(
      `Width w = √(d² − h²) = √(${formatNumber(parsed.d)}² − ${formatNumber(height)}²) = ${formatNumber(width)}`,
    );
  } else if (parsed.w !== undefined && parsed.P !== undefined) {
    if (parsed.P <= 2 * parsed.w) {
      return {
        status: 'invalid',
        error: {
          code: 'PERIMETER_TOO_SMALL',
          title: 'Perimeter too small for width',
          details: `Perimeter P (${formatNumber(parsed.P)}) must be strictly greater than 2w (${formatNumber(2 * parsed.w)}).`,
          fields: ['w', 'P'],
        },
      };
    }
    width = parsed.w;
    height = parsed.P / 2 - width;
    badge = 'Width + Perimeter';
    derivationSteps.push(
      `Height h = (P / 2) − w = (${formatNumber(parsed.P)} / 2) − ${formatNumber(width)} = ${formatNumber(height)}`,
    );
  } else if (parsed.h !== undefined && parsed.P !== undefined) {
    if (parsed.P <= 2 * parsed.h) {
      return {
        status: 'invalid',
        error: {
          code: 'PERIMETER_TOO_SMALL',
          title: 'Perimeter too small for height',
          details: `Perimeter P (${formatNumber(parsed.P)}) must be strictly greater than 2h (${formatNumber(2 * parsed.h)}).`,
          fields: ['h', 'P'],
        },
      };
    }
    height = parsed.h;
    width = parsed.P / 2 - height;
    badge = 'Height + Perimeter';
    derivationSteps.push(
      `Width w = (P / 2) − h = (${formatNumber(parsed.P)} / 2) − ${formatNumber(height)} = ${formatNumber(width)}`,
    );
  } else {
    // d and P
    const d = parsed.d!;
    const P = parsed.P!;
    const semi = P / 2;
    const minDiag = semi / Math.SQRT2;
    if (d >= semi - 1e-9 || d < minDiag - 1e-6 * Math.max(1, minDiag)) {
      return {
        status: 'invalid',
        error: {
          code: 'INVALID_RECTANGLE_GEOMETRY',
          title: 'Impossible diagonal and perimeter',
          details: `For perimeter P = ${formatNumber(P)}, diagonal d must be in [${formatNumber(minDiag)}, ${formatNumber(semi)}), but d = ${formatNumber(d)}.`,
          fields: ['d', 'P'],
        },
      };
    }
    const diff = Math.sqrt(Math.max(0, 2 * d * d - semi * semi));
    width = (semi + diff) / 2;
    height = (semi - diff) / 2;
    badge = 'Diagonal + Perimeter';
    derivationSteps.push(
      `w + h = P / 2 = ${formatNumber(semi)},  w = ${formatNumber(width)},  h = ${formatNumber(height)}`,
    );
  }

  const diagonal = Math.hypot(width, height);
  const perimeter = 2 * (width + height);
  const area = width * height;
  const isSquare = Math.abs(width - height) <= 1e-4 * Math.max(width, height);

  if (enteredKeys.length > 2) {
    const expectedMap: Record<RectangleFieldKey, number> = {
      w: width,
      h: height,
      d: diagonal,
      P: perimeter,
    };
    for (const key of enteredKeys) {
      const entered = parsed[key]!;
      const expected = expectedMap[key];
      const tol = STRICT_TOLERANCE * Math.max(1, expected);
      if (Math.abs(entered - expected) > tol) {
        return {
          status: 'invalid',
          error: {
            code: 'INCONSISTENT_INPUTS',
            title: 'Conflicting rectangle measurements',
            details: `Entered ${key} = ${formatNumber(entered)}, but the other constraints require ${key} = ${formatNumber(expected)} (tolerance ±${STRICT_TOLERANCE}).`,
            fields: [key],
          },
        };
      }
    }
  }

  const areaFormula: RectangleWorkedFormula = {
    id: 'rect-area',
    title: isSquare ? 'Square / Rectangle Area Formula' : 'Rectangle Area Formula',
    badge,
    expression: 'Area = w × h',
    steps: [
      ...derivationSteps,
      `Area = ${formatNumber(width)} × ${formatNumber(height)} = ${formatNumber(area)}`,
    ],
    result: area,
  };

  const relationsFormula: RectangleWorkedFormula = {
    id: 'rect-relations',
    title: 'Diagonal & Perimeter',
    badge: 'Derived Properties',
    expression: 'd = √(w² + h²),  P = 2(w + h)',
    steps: [
      `Diagonal d = √(${formatNumber(width)}² + ${formatNumber(height)}²) = ${formatNumber(diagonal)}`,
      `Perimeter P = 2 × (${formatNumber(width)} + ${formatNumber(height)}) = ${formatNumber(perimeter)}`,
    ],
  };

  const solution: RectangleSolution = {
    width,
    height,
    diagonal,
    perimeter,
    area,
    isSquare,
    formulas: [areaFormula, relationsFormula],
  };

  return { status: 'solved', solution };
}
