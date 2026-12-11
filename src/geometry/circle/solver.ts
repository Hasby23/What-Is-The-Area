import { formatNumber, parseOptionalNumber } from '../../utils/format';
import type {
  CircleFieldKey,
  CircleInputStrings,
  CircleSolution,
  CircleSolveResult,
  CircleWorkedFormula,
} from './types';

const FIELD_KEYS: CircleFieldKey[] = ['r', 'd', 'C', 'area'];
const STRICT_TOLERANCE = 1e-3;

const FIELD_LABELS: Record<CircleFieldKey, string> = {
  r: 'Radius (r)',
  d: 'Diameter (d)',
  C: 'Circumference (C)',
  area: 'Target Area',
};

export function solveCircle(inputs: CircleInputStrings): CircleSolveResult {
  const parsed: Partial<Record<CircleFieldKey, number>> = {};
  const invalidFields: CircleFieldKey[] = [];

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

  let radius: number;
  let sourceKey: CircleFieldKey;
  const derivationSteps: string[] = [];

  if (parsed.r !== undefined) {
    radius = parsed.r;
    sourceKey = 'r';
  } else if (parsed.d !== undefined) {
    radius = parsed.d / 2;
    sourceKey = 'd';
    derivationSteps.push(`Radius r = d / 2 = ${formatNumber(parsed.d)} / 2 = ${formatNumber(radius)}`);
  } else if (parsed.C !== undefined) {
    radius = parsed.C / (2 * Math.PI);
    sourceKey = 'C';
    derivationSteps.push(
      `Radius r = C / (2π) = ${formatNumber(parsed.C)} / (2 × π) = ${formatNumber(radius)}`,
    );
  } else {
    radius = Math.sqrt(parsed.area! / Math.PI);
    sourceKey = 'area';
    derivationSteps.push(
      `Radius r = √(Area / π) = √(${formatNumber(parsed.area!)} / π) = ${formatNumber(radius)}`,
    );
  }

  const diameter = 2 * radius;
  const circumference = 2 * Math.PI * radius;
  const area = sourceKey === 'area' ? parsed.area! : Math.PI * radius * radius;

  if (enteredKeys.length > 1) {
    const expectedMap: Record<CircleFieldKey, number> = {
      r: radius,
      d: diameter,
      C: circumference,
      area,
    };

    for (const key of enteredKeys) {
      if (key === sourceKey) continue;
      const entered = parsed[key]!;
      const expected = expectedMap[key];
      const tol = STRICT_TOLERANCE * Math.max(1, expected);
      if (Math.abs(entered - expected) > tol) {
        const keyName = key === 'area' ? 'Area' : key;
        return {
          status: 'invalid',
          error: {
            code: 'INCONSISTENT_INPUTS',
            title: 'Conflicting circle measurements',
            details: `Entered ${keyName} = ${formatNumber(entered)}, but ${sourceKey} = ${formatNumber(parsed[sourceKey]!)} requires ${keyName} = ${formatNumber(expected)} (tolerance ±${STRICT_TOLERANCE}).`,
            fields: [key],
          },
        };
      }
    }
  }

  const areaFormula: CircleWorkedFormula =
    sourceKey === 'area'
      ? {
          id: 'circle-reverse-area',
          title: 'Reverse Solve from Area',
          badge: 'From Target Area',
          expression: 'r = √(Area / π)',
          steps: [
            ...derivationSteps,
            `Diameter d = 2 × ${formatNumber(radius)} = ${formatNumber(diameter)}`,
            `Circumference C = 2 × π × ${formatNumber(radius)} = ${formatNumber(circumference)}`,
          ],
          result: radius,
        }
      : {
          id: 'circle-area',
          title: 'Circle Area Formula',
          badge: `From ${FIELD_LABELS[sourceKey]}`,
          expression: 'Area = π × r²',
          steps: [
            ...derivationSteps,
            `Area = π × ${formatNumber(radius)}² = π × ${formatNumber(radius * radius)}`,
            `Area = ${formatNumber(area)}  (${formatNumber(radius * radius)}π)`,
          ],
          result: area,
        };

  const relationsFormula: CircleWorkedFormula = {
    id: 'circle-relations',
    title: 'Diameter & Circumference',
    badge: 'Derived Properties',
    expression: 'd = 2r,  C = 2πr',
    steps: [
      `Diameter d = 2 × ${formatNumber(radius)} = ${formatNumber(diameter)}`,
      `Circumference C = 2 × π × ${formatNumber(radius)} = ${formatNumber(circumference)}`,
    ],
  };

  const solution: CircleSolution = {
    radius,
    diameter,
    circumference,
    area,
    formulas: sourceKey === 'area' ? [areaFormula] : [areaFormula, relationsFormula],
  };

  return { status: 'solved', solution };
}
