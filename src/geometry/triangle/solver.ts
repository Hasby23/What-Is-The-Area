import { formatNumber, parseOptionalNumber } from '../../utils/format';
import type {
  AngleKey,
  FieldKey,
  SideKey,
  TriangleAngles,
  TriangleClassification,
  TriangleInputStrings,
  TriangleSides,
  TriangleSolution,
  TriangleSolveResult,
  WorkedFormula,
} from './types';

const SIDE_KEYS: SideKey[] = ['a', 'b', 'c'];
const ANGLE_KEYS: AngleKey[] = ['A', 'B', 'C'];
const STRICT_TOLERANCE = 1e-3;
const RIGHT_ANGLE_REL_TOL = 1e-6;

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

function clampUnit(x: number): number {
  return Math.max(-1, Math.min(1, x));
}

function oppositeAngleKey(side: SideKey): AngleKey {
  if (side === 'a') return 'A';
  if (side === 'b') return 'B';
  return 'C';
}

function oppositeSideKey(angle: AngleKey): SideKey {
  if (angle === 'A') return 'a';
  if (angle === 'B') return 'b';
  return 'c';
}

function thirdSideKey(s1: SideKey, s2: SideKey): SideKey {
  return SIDE_KEYS.find((k) => k !== s1 && k !== s2)!;
}

function thirdAngleKey(a1: AngleKey, a2: AngleKey): AngleKey {
  return ANGLE_KEYS.find((k) => k !== a1 && k !== a2)!;
}

function lawOfCosinesAngle(opp: number, adj1: number, adj2: number): number {
  const cosVal = clampUnit((adj1 * adj1 + adj2 * adj2 - opp * opp) / (2 * adj1 * adj2));
  return radToDeg(Math.acos(cosVal));
}

function detectRightTriangle(
  sides: TriangleSides,
  angles: TriangleAngles,
): { isRightTriangle: boolean; rightAngleVertex?: AngleKey; legs?: [SideKey, SideKey] } {
  const entries: Array<{ side: SideKey; angle: AngleKey; len: number }> = [
    { side: 'a', angle: 'A', len: sides.a },
    { side: 'b', angle: 'B', len: sides.b },
    { side: 'c', angle: 'C', len: sides.c },
  ];
  entries.sort((x, y) => x.len - y.len);
  const [leg1, leg2, hyp] = entries;

  const pythagorasDiff = Math.abs(leg1.len * leg1.len + leg2.len * leg2.len - hyp.len * hyp.len);
  const angleDiff = Math.abs(angles[hyp.angle] - 90);

  if (pythagorasDiff <= RIGHT_ANGLE_REL_TOL * hyp.len * hyp.len || angleDiff <= STRICT_TOLERANCE) {
    return {
      isRightTriangle: true,
      rightAngleVertex: hyp.angle,
      legs: [leg1.side, leg2.side],
    };
  }
  return { isRightTriangle: false };
}

function classifyTriangle(
  sides: TriangleSides,
  angles: TriangleAngles,
  isRight: boolean,
): TriangleClassification {
  const sortedSides = [sides.a, sides.b, sides.c].sort((x, y) => x - y);
  const tol = 1e-4 * sortedSides[2];

  let bySides: TriangleClassification['bySides'] = 'Scalene';
  if (
    Math.abs(sortedSides[0] - sortedSides[1]) <= tol &&
    Math.abs(sortedSides[1] - sortedSides[2]) <= tol
  ) {
    bySides = 'Equilateral';
  } else if (
    Math.abs(sortedSides[0] - sortedSides[1]) <= tol ||
    Math.abs(sortedSides[1] - sortedSides[2]) <= tol
  ) {
    bySides = 'Isosceles';
  }

  let byAngles: TriangleClassification['byAngles'] = 'Acute';
  if (isRight) {
    byAngles = 'Right';
  } else if (
    angles.A > 90 + STRICT_TOLERANCE ||
    angles.B > 90 + STRICT_TOLERANCE ||
    angles.C > 90 + STRICT_TOLERANCE
  ) {
    byAngles = 'Obtuse';
  }

  return { bySides, byAngles };
}

function buildRightTriangleFormula(
  sides: TriangleSides,
  rightAngleVertex: AngleKey,
  legs: [SideKey, SideKey],
): WorkedFormula {
  const [leg1Key, leg2Key] = legs;
  const leg1 = sides[leg1Key];
  const leg2 = sides[leg2Key];
  const area = 0.5 * leg1 * leg2;
  const hypKey = thirdSideKey(leg1Key, leg2Key);
  const hyp = sides[hypKey];

  return {
    id: 'standard-right',
    method: 'standard-right',
    title: 'Standard Right-Triangle Formula',
    badge: `Right Angle at ${rightAngleVertex} (90°)`,
    expression: 'Area = ½ × base × height',
    steps: [
      `Pythagorean check: ${leg1Key}² + ${leg2Key}² = ${formatNumber(leg1)}² + ${formatNumber(leg2)}² = ${formatNumber(leg1 * leg1 + leg2 * leg2)} ≈ ${hypKey}² (${formatNumber(hyp)}²)`,
      `Legs forming the 90° angle: base (${leg1Key}) = ${formatNumber(leg1)}, height (${leg2Key}) = ${formatNumber(leg2)}`,
      `Area = ½ × ${formatNumber(leg1)} × ${formatNumber(leg2)} = ${formatNumber(area)}`,
    ],
    result: area,
  };
}

function buildBaseHeightFormula(base: number, height: number): WorkedFormula {
  const area = 0.5 * base * height;
  return {
    id: 'base-height',
    method: 'base-height',
    title: 'Standard Base × Height Formula',
    badge: 'Base (c) + Height (h)',
    expression: 'Area = ½ × c × h',
    steps: [
      `Base c = ${formatNumber(base)},  Height h = ${formatNumber(height)}`,
      `Area = ½ × ${formatNumber(base)} × ${formatNumber(height)} = ${formatNumber(area)}`,
    ],
    result: area,
  };
}

function buildSolution(
  id: string,
  sides: TriangleSides,
  angles: TriangleAngles,
  primaryFormula: WorkedFormula,
  options?: { label?: string; hasUniqueShape?: boolean; extraFormula?: WorkedFormula },
): TriangleSolution {
  const perimeter = sides.a + sides.b + sides.c;
  const height = (2 * primaryFormula.result) / sides.c;
  const hasUniqueShape = options?.hasUniqueShape ?? true;
  const rightInfo = hasUniqueShape
    ? detectRightTriangle(sides, angles)
    : { isRightTriangle: false };
  const classification = classifyTriangle(sides, angles, rightInfo.isRightTriangle);

  const formulas: WorkedFormula[] = [primaryFormula];
  if (options?.extraFormula) {
    formulas.push(options.extraFormula);
  }
  if (rightInfo.isRightTriangle && rightInfo.rightAngleVertex && rightInfo.legs) {
    formulas.push(buildRightTriangleFormula(sides, rightInfo.rightAngleVertex, rightInfo.legs));
  }

  return {
    id,
    label: options?.label,
    sides,
    angles,
    height,
    hasUniqueShape,
    area: primaryFormula.result,
    perimeter,
    isRightTriangle: rightInfo.isRightTriangle,
    rightAngleVertex: rightInfo.rightAngleVertex,
    classification,
    formulas,
  };
}

function buildReverseAreaFormula(
  badge: string,
  expression: string,
  steps: string[],
  result: number,
): WorkedFormula {
  return {
    id: `reverse-area-${badge}`,
    method: 'reverse-area',
    title: 'Reverse Solve from Area',
    badge,
    expression,
    steps,
    result,
  };
}

function solveBaseAndHeightOnly(
  c: number,
  h: number,
  reverseNote?: { badge: string; expression: string; step: string },
): TriangleSolution {
  const leg = Math.hypot(c / 2, h);
  const baseAngle = radToDeg(Math.atan2(h, c / 2));
  const sides: TriangleSides = { a: leg, b: leg, c };
  const angles: TriangleAngles = { A: baseAngle, B: baseAngle, C: 180 - 2 * baseAngle };
  const primary = reverseNote
    ? buildReverseAreaFormula(
        reverseNote.badge,
        reverseNote.expression,
        [reverseNote.step, `Verify: ½ × ${formatNumber(c)} × ${formatNumber(h)} = ${formatNumber(0.5 * c * h)}`],
        0.5 * c * h,
      )
    : buildBaseHeightFormula(c, h);

  return buildSolution('base-height-only', sides, angles, primary, {
    hasUniqueShape: false,
  });
}

function solveSSS(sides: TriangleSides): TriangleSolution {
  const { a, b, c } = sides;
  const s = (a + b + c) / 2;
  const area = Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c)));

  const A = lawOfCosinesAngle(a, b, c);
  const B = lawOfCosinesAngle(b, a, c);
  const C = 180 - A - B;

  const primary: WorkedFormula = {
    id: 'heron',
    method: 'heron',
    title: "Heron's Formula",
    badge: 'SSS (All 3 Sides)',
    expression: 'Area = √[ s(s − a)(s − b)(s − c) ]',
    steps: [
      `Semi-perimeter s = (${formatNumber(a)} + ${formatNumber(b)} + ${formatNumber(c)}) / 2 = ${formatNumber(s)}`,
      `s − a = ${formatNumber(s - a)},  s − b = ${formatNumber(s - b)},  s − c = ${formatNumber(s - c)}`,
      `Area = √(${formatNumber(s)} × ${formatNumber(s - a)} × ${formatNumber(s - b)} × ${formatNumber(s - c)}) = ${formatNumber(area)}`,
    ],
    result: area,
  };

  return buildSolution('sss', sides, { A, B, C }, primary);
}

function solveSAS(
  s1Key: SideKey,
  s1Val: number,
  s2Key: SideKey,
  s2Val: number,
  incAngleKey: AngleKey,
  incAngleVal: number,
  options?: { id?: string; label?: string; extraFormula?: WorkedFormula },
): TriangleSolution {
  const s3Key = thirdSideKey(s1Key, s2Key);
  const s3Val = Math.sqrt(
    Math.max(
      0,
      s1Val * s1Val + s2Val * s2Val - 2 * s1Val * s2Val * Math.cos(degToRad(incAngleVal)),
    ),
  );

  const sides: TriangleSides = { a: 0, b: 0, c: 0 };
  sides[s1Key] = s1Val;
  sides[s2Key] = s2Val;
  sides[s3Key] = s3Val;

  const a1Key = oppositeAngleKey(s1Key);
  const a2Key = oppositeAngleKey(s2Key);
  const a1Val = lawOfCosinesAngle(s1Val, s2Val, s3Val);
  const a2Val = 180 - incAngleVal - a1Val;

  const angles: TriangleAngles = { A: 0, B: 0, C: 0 };
  angles[incAngleKey] = incAngleVal;
  angles[a1Key] = a1Val;
  angles[a2Key] = a2Val;

  const area = 0.5 * s1Val * s2Val * Math.sin(degToRad(incAngleVal));

  const primary: WorkedFormula = {
    id: `sas-trig-${options?.id ?? 'main'}`,
    method: 'sas-trig',
    title: 'SAS Trigonometric Formula',
    badge: options?.label ?? '2 Sides + Included Angle',
    expression: `Area = ½ × ${s1Key} × ${s2Key} × sin(${incAngleKey})`,
    steps: [
      `Area = ½ × ${formatNumber(s1Val)} × ${formatNumber(s2Val)} × sin(${formatNumber(incAngleVal)}°)`,
      `Area = ${formatNumber(0.5 * s1Val * s2Val)} × ${formatNumber(Math.sin(degToRad(incAngleVal)))} = ${formatNumber(area)}`,
    ],
    result: area,
  };

  return buildSolution(options?.id ?? 'sas', sides, angles, primary, {
    label: options?.label,
    extraFormula: options?.extraFormula,
  });
}

function solveAASorASA(
  sideKey: SideKey,
  sideVal: number,
  knownAngles: Partial<Record<AngleKey, number>>,
  options?: { id?: string; extraFormula?: WorkedFormula },
): TriangleSolution {
  const presentKeys = ANGLE_KEYS.filter((k) => knownAngles[k] !== undefined);
  const angles: TriangleAngles = { A: 0, B: 0, C: 0 };

  if (presentKeys.length === 2) {
    const [k1, k2] = presentKeys;
    const k3 = thirdAngleKey(k1, k2);
    angles[k1] = knownAngles[k1]!;
    angles[k2] = knownAngles[k2]!;
    angles[k3] = 180 - angles[k1] - angles[k2];
  } else {
    angles.A = knownAngles.A!;
    angles.B = knownAngles.B!;
    angles.C = knownAngles.C!;
  }

  const oppAngleKey = oppositeAngleKey(sideKey);
  const ratio = sideVal / Math.sin(degToRad(angles[oppAngleKey]));
  const sides: TriangleSides = {
    a: sideKey === 'a' ? sideVal : ratio * Math.sin(degToRad(angles.A)),
    b: sideKey === 'b' ? sideVal : ratio * Math.sin(degToRad(angles.B)),
    c: sideKey === 'c' ? sideVal : ratio * Math.sin(degToRad(angles.C)),
  };

  const [other1, other2] = SIDE_KEYS.filter((k) => k !== sideKey);
  const oAngle1 = oppositeAngleKey(other1);
  const oAngle2 = oppositeAngleKey(other2);
  const area =
    (sideVal * sideVal * Math.sin(degToRad(angles[oAngle1])) * Math.sin(degToRad(angles[oAngle2]))) /
    (2 * Math.sin(degToRad(angles[oppAngleKey])));

  const primary: WorkedFormula = {
    id: 'aas-asa-trig',
    method: 'aas-asa-trig',
    title: 'Law of Sines Area Formula',
    badge: '1 Side + Angles',
    expression: `Area = (${sideKey}² × sin(${oAngle1}) × sin(${oAngle2})) / (2 × sin(${oppAngleKey}))`,
    steps: [
      `Angles: A = ${formatNumber(angles.A)}°, B = ${formatNumber(angles.B)}°, C = ${formatNumber(angles.C)}°`,
      `Missing sides via Law of Sines: ${other1} = ${formatNumber(sides[other1])}, ${other2} = ${formatNumber(sides[other2])}`,
      `Area = (${formatNumber(sideVal)}² × sin(${formatNumber(angles[oAngle1])}°) × sin(${formatNumber(angles[oAngle2])}°)) / (2 × sin(${formatNumber(angles[oppAngleKey])}°)) = ${formatNumber(area)}`,
    ],
    result: area,
  };

  return buildSolution(options?.id ?? 'asa-aas', sides, angles, primary, {
    extraFormula: options?.extraFormula,
  });
}

function solveSSA(
  oppSideKey: SideKey,
  oppSideVal: number,
  adjSideKey: SideKey,
  adjSideVal: number,
  givenAngleKey: AngleKey,
  givenAngleVal: number,
): { solutions: TriangleSolution[]; errorMessage?: string } {
  const adjAngleKey = oppositeAngleKey(adjSideKey);
  const thirdSKey = thirdSideKey(oppSideKey, adjSideKey);
  const thirdAKey = oppositeAngleKey(thirdSKey);

  const sinGiven = Math.sin(degToRad(givenAngleVal));
  const altitude = adjSideVal * sinGiven;
  const sinAdj = altitude / oppSideVal;

  if (givenAngleVal >= 90 - STRICT_TOLERANCE && oppSideVal <= adjSideVal + 1e-9) {
    return {
      solutions: [],
      errorMessage: `With ${givenAngleKey} = ${formatNumber(givenAngleVal)}° (≥ 90°), opposite side ${oppSideKey} (${formatNumber(oppSideVal)}) must be strictly greater than side ${adjSideKey} (${formatNumber(adjSideVal)}).`,
    };
  }

  if (sinAdj > 1 + 1e-6) {
    return {
      solutions: [],
      errorMessage: `Side ${oppSideKey} (${formatNumber(oppSideVal)}) is shorter than the minimum required height ${adjSideKey}·sin(${givenAngleKey}) = ${formatNumber(altitude)}, so the triangle cannot close.`,
    };
  }

  const clampedSin = Math.min(1, sinAdj);
  const acuteAdjAngle = radToDeg(Math.asin(clampedSin));

  const candidateAdjAngles: Array<{ angle: number; label?: string }> = [{ angle: acuteAdjAngle }];
  const obtuseAdjAngle = 180 - acuteAdjAngle;

  if (
    Math.abs(obtuseAdjAngle - acuteAdjAngle) > 0.01 &&
    givenAngleVal + obtuseAdjAngle < 180 - STRICT_TOLERANCE
  ) {
    candidateAdjAngles[0].label = `Triangle 1 (Acute ${adjAngleKey})`;
    candidateAdjAngles.push({
      angle: obtuseAdjAngle,
      label: `Triangle 2 (Obtuse ${adjAngleKey})`,
    });
  }

  const solutions: TriangleSolution[] = candidateAdjAngles
    .filter((cand) => givenAngleVal + cand.angle < 180 - 1e-6)
    .map((cand, idx) => {
      const thirdAngleVal = 180 - givenAngleVal - cand.angle;
      const thirdSideVal =
        (oppSideVal * Math.sin(degToRad(thirdAngleVal))) / Math.sin(degToRad(givenAngleVal));

      const sides: TriangleSides = { a: 0, b: 0, c: 0 };
      sides[oppSideKey] = oppSideVal;
      sides[adjSideKey] = adjSideVal;
      sides[thirdSKey] = thirdSideVal;

      const angles: TriangleAngles = { A: 0, B: 0, C: 0 };
      angles[givenAngleKey] = givenAngleVal;
      angles[adjAngleKey] = cand.angle;
      angles[thirdAKey] = thirdAngleVal;

      const area = 0.5 * oppSideVal * adjSideVal * Math.sin(degToRad(thirdAngleVal));

      const primary: WorkedFormula = {
        id: `ssa-trig-${idx}`,
        method: 'ssa-trig',
        title: 'Law of Sines + SAS Area (SSA)',
        badge: cand.label ?? 'Unique SSA Solution',
        expression: `Area = ½ × ${oppSideKey} × ${adjSideKey} × sin(${thirdAKey})`,
        steps: [
          `sin(${adjAngleKey}) = (${adjSideKey} × sin(${givenAngleKey})) / ${oppSideKey} = ${formatNumber(clampedSin)} → ${adjAngleKey} = ${formatNumber(cand.angle)}°`,
          `Third angle ${thirdAKey} = 180° − ${formatNumber(givenAngleVal)}° − ${formatNumber(cand.angle)}° = ${formatNumber(thirdAngleVal)}°`,
          `Area = ½ × ${formatNumber(oppSideVal)} × ${formatNumber(adjSideVal)} × sin(${formatNumber(thirdAngleVal)}°) = ${formatNumber(area)}`,
        ],
        result: area,
      };

      return buildSolution(`ssa-${idx + 1}`, sides, angles, primary, { label: cand.label });
    });

  return { solutions };
}

function solveWithBaseAndHeight(
  c: number,
  h: number,
  otherSideKey?: 'a' | 'b',
  otherSideVal?: number,
  otherAngleKey?: AngleKey,
  otherAngleVal?: number,
): { solutions: TriangleSolution[]; error?: { title: string; details: string; fields: FieldKey[] } } {
  const bhFormula = buildBaseHeightFormula(c, h);

  if (otherAngleKey === 'A' && otherAngleVal !== undefined) {
    const b = h / Math.sin(degToRad(otherAngleVal));
    return {
      solutions: [
        solveSAS('b', b, 'c', c, 'A', otherAngleVal, {
          id: 'chA',
          extraFormula: bhFormula,
        }),
      ],
    };
  }

  if (otherAngleKey === 'B' && otherAngleVal !== undefined) {
    const a = h / Math.sin(degToRad(otherAngleVal));
    return {
      solutions: [
        solveSAS('a', a, 'c', c, 'B', otherAngleVal, {
          id: 'chB',
          extraFormula: bhFormula,
        }),
      ],
    };
  }

  if (otherAngleKey === 'C' && otherAngleVal !== undefined) {
    const halfC = degToRad(otherAngleVal / 2);
    const hMax = c / (2 * Math.tan(halfC));
    if (h > hMax + 1e-6 * Math.max(1, hMax)) {
      return {
        solutions: [],
        error: {
          title: 'Height exceeds geometric maximum',
          details: `With base c = ${formatNumber(c)} and apex angle C = ${formatNumber(otherAngleVal)}°, the maximum possible height is ${formatNumber(hMax)}, which is less than h = ${formatNumber(h)}.`,
          fields: ['c', 'h', 'C'],
        },
      };
    }
    const radC = degToRad(otherAngleVal);
    const term = 2 * c * h;
    const sumSq = c * c + term / Math.tan(radC) + term / Math.sin(radC);
    const diffSq = Math.max(0, c * c + term / Math.tan(radC) - term / Math.sin(radC));
    const aVal = (Math.sqrt(sumSq) + Math.sqrt(diffSq)) / 2;
    const bVal = (Math.sqrt(sumSq) - Math.sqrt(diffSq)) / 2;

    if (Math.abs(aVal - bVal) <= 1e-5 * Math.max(1, aVal)) {
      return {
        solutions: [
          solveSAS('a', aVal, 'b', bVal, 'C', otherAngleVal, {
            id: 'chC-iso',
            extraFormula: bhFormula,
          }),
        ],
      };
    }
    return {
      solutions: [
        solveSAS('a', aVal, 'b', bVal, 'C', otherAngleVal, {
          id: 'chC-1',
          label: 'Triangle 1 (a ≥ b)',
          extraFormula: bhFormula,
        }),
        solveSAS('a', bVal, 'b', aVal, 'C', otherAngleVal, {
          id: 'chC-2',
          label: 'Triangle 2 (b ≥ a)',
          extraFormula: bhFormula,
        }),
      ],
    };
  }

  if (otherSideKey && otherSideVal !== undefined) {
    if (otherSideVal < h - 1e-6 * Math.max(1, h)) {
      return {
        solutions: [],
        error: {
          title: 'Side shorter than height',
          details: `Side ${otherSideKey} (${formatNumber(otherSideVal)}) cannot be shorter than the perpendicular height h (${formatNumber(h)}).`,
          fields: [otherSideKey, 'h'],
        },
      };
    }

    const ratio = Math.min(1, h / otherSideVal);
    const acuteAngle = radToDeg(Math.asin(ratio));
    const adjSideKey = otherSideKey;
    const incAngleKey: AngleKey = adjSideKey === 'b' ? 'A' : 'B';

    if (Math.abs(otherSideVal - h) <= 1e-6 * Math.max(1, h)) {
      return {
        solutions: [
          solveSAS(adjSideKey, otherSideVal, 'c', c, incAngleKey, 90, {
            id: `ch-${adjSideKey}-right`,
            extraFormula: bhFormula,
          }),
        ],
      };
    }

    const obtuseAngle = 180 - acuteAngle;
    return {
      solutions: [
        solveSAS(adjSideKey, otherSideVal, 'c', c, incAngleKey, acuteAngle, {
          id: `ch-${adjSideKey}-1`,
          label: `Triangle 1 (Acute ${incAngleKey})`,
          extraFormula: bhFormula,
        }),
        solveSAS(adjSideKey, otherSideVal, 'c', c, incAngleKey, obtuseAngle, {
          id: `ch-${adjSideKey}-2`,
          label: `Triangle 2 (Obtuse ${incAngleKey})`,
          extraFormula: bhFormula,
        }),
      ],
    };
  }

  return { solutions: [solveBaseAndHeightOnly(c, h)] };
}

function findConflict(
  solution: TriangleSolution,
  enteredSides: Partial<Record<SideKey, number>>,
  enteredAngles: Partial<Record<AngleKey, number>>,
  enteredHeight?: number,
  enteredArea?: number,
): { field: FieldKey; entered: number; expected: number; unit: string } | null {
  for (const sKey of SIDE_KEYS) {
    const val = enteredSides[sKey];
    if (val !== undefined) {
      const expected = solution.sides[sKey];
      const tol = STRICT_TOLERANCE * Math.max(1, expected);
      if (Math.abs(val - expected) > tol) {
        return { field: sKey, entered: val, expected, unit: '' };
      }
    }
  }
  for (const aKey of ANGLE_KEYS) {
    const val = enteredAngles[aKey];
    if (val !== undefined) {
      const expected = solution.angles[aKey];
      if (Math.abs(val - expected) > STRICT_TOLERANCE) {
        return { field: aKey, entered: val, expected, unit: '°' };
      }
    }
  }
  if (enteredHeight !== undefined) {
    const expected = solution.height;
    const tol = STRICT_TOLERANCE * Math.max(1, expected);
    if (Math.abs(enteredHeight - expected) > tol) {
      return { field: 'h', entered: enteredHeight, expected, unit: '' };
    }
  }
  if (enteredArea !== undefined) {
    const expected = solution.area;
    const tol = STRICT_TOLERANCE * Math.max(1, expected);
    if (Math.abs(enteredArea - expected) > tol) {
      return { field: 'area', entered: enteredArea, expected, unit: '' };
    }
  }
  return null;
}

export function solveTriangle(inputs: TriangleInputStrings): TriangleSolveResult {
  const parsedSides: Partial<Record<SideKey, number>> = {};
  const parsedAngles: Partial<Record<AngleKey, number>> = {};
  let parsedHeight: number | undefined;
  let parsedArea: number | undefined;
  const invalidNumberFields: FieldKey[] = [];

  for (const key of SIDE_KEYS) {
    const val = parseOptionalNumber(inputs[key]);
    if (val !== null) {
      if (Number.isNaN(val)) invalidNumberFields.push(key);
      else parsedSides[key] = val;
    }
  }
  for (const key of ANGLE_KEYS) {
    const val = parseOptionalNumber(inputs[key]);
    if (val !== null) {
      if (Number.isNaN(val)) invalidNumberFields.push(key);
      else parsedAngles[key] = val;
    }
  }
  const rawHeight = parseOptionalNumber(inputs.h);
  if (rawHeight !== null) {
    if (Number.isNaN(rawHeight)) invalidNumberFields.push('h');
    else parsedHeight = rawHeight;
  }
  const rawArea = parseOptionalNumber(inputs.area);
  if (rawArea !== null) {
    if (Number.isNaN(rawArea)) invalidNumberFields.push('area');
    else parsedArea = rawArea;
  }

  if (invalidNumberFields.length > 0) {
    return {
      status: 'invalid',
      error: {
        code: 'INVALID_NUMBER',
        title: 'Invalid numeric input',
        details: `Please enter valid numbers for: ${invalidNumberFields.join(', ')}.`,
        fields: invalidNumberFields,
      },
      solutions: [],
      isAmbiguousSsa: false,
    };
  }

  const nonPositiveSides = SIDE_KEYS.filter((k) => parsedSides[k] !== undefined && parsedSides[k]! <= 0);
  if (nonPositiveSides.length > 0) {
    return {
      status: 'invalid',
      error: {
        code: 'NON_POSITIVE_SIDE',
        title: 'Side lengths must be positive',
        details: `Side ${nonPositiveSides.join(', ')} must be greater than 0.`,
        fields: nonPositiveSides,
      },
      solutions: [],
      isAmbiguousSsa: false,
    };
  }

  if (parsedHeight !== undefined && parsedHeight <= 0) {
    return {
      status: 'invalid',
      error: {
        code: 'NON_POSITIVE_HEIGHT',
        title: 'Height must be positive',
        details: 'Triangle height h must be greater than 0.',
        fields: ['h'],
      },
      solutions: [],
      isAmbiguousSsa: false,
    };
  }

  if (parsedArea !== undefined && parsedArea <= 0) {
    return {
      status: 'invalid',
      error: {
        code: 'NON_POSITIVE_AREA',
        title: 'Target Area must be positive',
        details: 'Triangle Area must be greater than 0.',
        fields: ['area'],
      },
      solutions: [],
      isAmbiguousSsa: false,
    };
  }

  const badAngles = ANGLE_KEYS.filter(
    (k) => parsedAngles[k] !== undefined && (parsedAngles[k]! <= 0 || parsedAngles[k]! >= 180),
  );
  if (badAngles.length > 0) {
    return {
      status: 'invalid',
      error: {
        code: 'INVALID_ANGLE_RANGE',
        title: 'Angles must be between 0° and 180°',
        details: `Angle ${badAngles.join(', ')} must be strictly greater than 0° and less than 180°.`,
        fields: badAngles,
      },
      solutions: [],
      isAmbiguousSsa: false,
    };
  }

  const enteredSideKeys = SIDE_KEYS.filter((k) => parsedSides[k] !== undefined);
  const enteredAngleKeys = ANGLE_KEYS.filter((k) => parsedAngles[k] !== undefined);
  const hasHeight = parsedHeight !== undefined;
  const hasArea = parsedArea !== undefined;

  if (enteredAngleKeys.length === 2) {
    const [k1, k2] = enteredAngleKeys;
    const sum = parsedAngles[k1]! + parsedAngles[k2]!;
    if (sum >= 180 - 1e-6) {
      return {
        status: 'invalid',
        error: {
          code: 'ANGLE_SUM_EXCEEDED',
          title: 'Angles exceed 180°',
          details: `${k1} + ${k2} = ${formatNumber(sum)}°, which leaves no positive angle for the third vertex (angles must sum to 180°).`,
          fields: enteredAngleKeys,
        },
        solutions: [],
        isAmbiguousSsa: false,
      };
    }
  }

  if (enteredAngleKeys.length === 3) {
    const sum = parsedAngles.A! + parsedAngles.B! + parsedAngles.C!;
    if (Math.abs(sum - 180) > STRICT_TOLERANCE) {
      return {
        status: 'invalid',
        error: {
          code: 'ANGLE_SUM_NOT_180',
          title: 'Angles do not add up to 180°',
          details: `A + B + C = ${formatNumber(sum)}°, but the interior angles of a triangle must sum to 180°.`,
          fields: ['A', 'B', 'C'],
        },
        solutions: [],
        isAmbiguousSsa: false,
      };
    }
  }

  if (enteredSideKeys.length === 3) {
    const a = parsedSides.a!;
    const b = parsedSides.b!;
    const c = parsedSides.c!;
    const checks: Array<{ pair: [SideKey, SideKey]; third: SideKey; sum: number; target: number }> = [
      { pair: ['a', 'b'], third: 'c', sum: a + b, target: c },
      { pair: ['a', 'c'], third: 'b', sum: a + c, target: b },
      { pair: ['b', 'c'], third: 'a', sum: b + c, target: a },
    ];
    const failed = checks.find((chk) => chk.sum <= chk.target);
    if (failed) {
      const [p1, p2] = failed.pair;
      return {
        status: 'invalid',
        error: {
          code: 'TRIANGLE_INEQUALITY',
          title: 'Violates Triangle Inequality Theorem',
          details: `${p1} + ${p2} = ${formatNumber(parsedSides[p1]!)} + ${formatNumber(parsedSides[p2]!)} = ${formatNumber(failed.sum)} ≤ ${failed.third} (${formatNumber(failed.target)}). The sum of any two sides must be strictly greater than the third side.`,
          fields: ['a', 'b', 'c'],
        },
        solutions: [],
        isAmbiguousSsa: false,
      };
    }
  }

  const baseCount = enteredSideKeys.length + enteredAngleKeys.length;
  const totalCount = baseCount + (hasHeight ? 1 : 0) + (hasArea ? 1 : 0);

  if (totalCount === 0) {
    return { status: 'empty', solutions: [], isAmbiguousSsa: false };
  }

  // Special case: Base c + Height h alone is enough to compute Area = 1/2 * c * h!
  if (hasHeight && parsedSides.c !== undefined && baseCount === 1 && !hasArea) {
    return {
      status: 'solved',
      solutions: [solveBaseAndHeightOnly(parsedSides.c, parsedHeight!)],
      isAmbiguousSsa: false,
    };
  }

  // Reverse special cases: Area + c alone, or Area + h alone
  if (hasArea && !hasHeight && parsedSides.c !== undefined && baseCount === 1) {
    const hVal = (2 * parsedArea!) / parsedSides.c;
    return {
      status: 'solved',
      solutions: [
        solveBaseAndHeightOnly(parsedSides.c, hVal, {
          badge: 'Area + Base (c)',
          expression: 'h = (2 × Area) / c',
          step: `Height h = (2 × ${formatNumber(parsedArea!)}) / ${formatNumber(parsedSides.c)} = ${formatNumber(hVal)}`,
        }),
      ],
      isAmbiguousSsa: false,
    };
  }

  if (hasArea && hasHeight && baseCount === 0) {
    const cVal = (2 * parsedArea!) / parsedHeight!;
    return {
      status: 'solved',
      solutions: [
        solveBaseAndHeightOnly(cVal, parsedHeight!, {
          badge: 'Area + Height (h)',
          expression: 'c = (2 × Area) / h',
          step: `Base c = (2 × ${formatNumber(parsedArea!)}) / ${formatNumber(parsedHeight!)} = ${formatNumber(cVal)}`,
        }),
      ],
      isAmbiguousSsa: false,
    };
  }

  if (hasArea && baseCount === 0 && !hasHeight) {
    return {
      status: 'underdetermined',
      hint: 'Target Area alone leaves the triangle’s shape flexible — enter base c, height h, 2 sides, 1 side + 1 angle, or 2 angles to solve.',
      solutions: [],
      isAmbiguousSsa: false,
    };
  }

  if (enteredSideKeys.length === 0 && !hasHeight && !hasArea) {
    return {
      status: 'underdetermined',
      hint: 'Angles alone define the triangle’s shape, not its size — enter at least one side length, height h, or Target Area to calculate.',
      solutions: [],
      isAmbiguousSsa: false,
    };
  }

  if (enteredSideKeys.length === 0 && hasHeight && !hasArea && enteredAngleKeys.length < 2) {
    return {
      status: 'underdetermined',
      hint: 'Enter base side c, Target Area, or at least 2 angles along with height h to solve the triangle.',
      solutions: [],
      isAmbiguousSsa: false,
    };
  }

  if (totalCount < 3) {
    return {
      status: 'underdetermined',
      hint: `Enter ${3 - totalCount} more ${3 - totalCount === 1 ? 'value' : 'values'} (or enter base c + height h, Area + c, or Area + h) to solve the triangle.`,
      solutions: [],
      isAmbiguousSsa: false,
    };
  }

  let candidates: TriangleSolution[] = [];

  if (baseCount >= 3) {
    // Standard 3+ side/angle solve, then validate height (and any extra inputs) below
    if (enteredSideKeys.length === 3) {
      candidates = [solveSSS({ a: parsedSides.a!, b: parsedSides.b!, c: parsedSides.c! })];
    } else if (enteredSideKeys.length === 2) {
      const [s1, s2] = enteredSideKeys;
      const missingSide = thirdSideKey(s1, s2);
      const includedAngleKey = oppositeAngleKey(missingSide);

      if (parsedAngles[includedAngleKey] !== undefined) {
        candidates = [
          solveSAS(
            s1,
            parsedSides[s1]!,
            s2,
            parsedSides[s2]!,
            includedAngleKey,
            parsedAngles[includedAngleKey]!,
          ),
        ];
      } else {
        const givenAngleKey = enteredAngleKeys[0];
        const oppSideKey = oppositeSideKey(givenAngleKey);
        const adjSideKey = oppSideKey === s1 ? s2 : s1;
        const ssa = solveSSA(
          oppSideKey,
          parsedSides[oppSideKey]!,
          adjSideKey,
          parsedSides[adjSideKey]!,
          givenAngleKey,
          parsedAngles[givenAngleKey]!,
        );
        if (ssa.solutions.length === 0) {
          return {
            status: 'invalid',
            error: {
              code: 'SSA_NO_SOLUTION',
              title: 'No valid triangle exists',
              details:
                ssa.errorMessage ??
                'The given two sides and non-included angle cannot form a closed triangle.',
              fields: [...enteredSideKeys, givenAngleKey],
            },
            solutions: [],
            isAmbiguousSsa: false,
          };
        }
        candidates = ssa.solutions;
      }
    } else {
      const sKey = enteredSideKeys[0];
      candidates = [solveAASorASA(sKey, parsedSides[sKey]!, parsedAngles)];
    }
  } else if (hasHeight && parsedSides.c !== undefined) {
    // c + h + 1 other side/angle
    const otherSide = enteredSideKeys.find((k): k is 'a' | 'b' => k !== 'c');
    const otherAngle = enteredAngleKeys[0];
    const bhRes = solveWithBaseAndHeight(
      parsedSides.c,
      parsedHeight!,
      otherSide,
      otherSide ? parsedSides[otherSide] : undefined,
      otherAngle,
      otherAngle ? parsedAngles[otherAngle] : undefined,
    );
    if (bhRes.error) {
      return {
        status: 'invalid',
        error: {
          code: 'HEIGHT_IMPOSSIBLE',
          ...bhRes.error,
        },
        solutions: [],
        isAmbiguousSsa: false,
      };
    }
    candidates = bhRes.solutions;
  } else if (hasHeight && enteredAngleKeys.length >= 2) {
    // 2+ angles + h -> deduce all 3 angles, then b = h / sin(A)
    const [k1, k2] = enteredAngleKeys;
    const k3 = thirdAngleKey(k1, k2);
    const fullAngles: TriangleAngles = { A: 0, B: 0, C: 0 };
    fullAngles[k1] = parsedAngles[k1]!;
    fullAngles[k2] = parsedAngles[k2]!;
    fullAngles[k3] = 180 - fullAngles[k1] - fullAngles[k2];
    const bVal = parsedHeight! / Math.sin(degToRad(fullAngles.A));
    candidates = [solveAASorASA('b', bVal, fullAngles)];
  } else if (hasHeight && enteredSideKeys.length === 1 && enteredAngleKeys.length === 1) {
    // 1 side (a or b) + 1 angle + h
    const sKey = enteredSideKeys[0] as 'a' | 'b';
    const sVal = parsedSides[sKey]!;
    const aKey = enteredAngleKeys[0];
    const aVal = parsedAngles[aKey]!;

    // Check if sKey and aKey already determine h (b & A, or a & B)
    if ((sKey === 'b' && aKey === 'A') || (sKey === 'a' && aKey === 'B')) {
      const expectedH = sVal * Math.sin(degToRad(aVal));
      if (Math.abs(parsedHeight! - expectedH) > STRICT_TOLERANCE * Math.max(1, expectedH)) {
        return {
          status: 'invalid',
          error: {
            code: 'INCONSISTENT_INPUTS',
            title: 'Conflicting triangle measurements',
            details: `Entered h = ${formatNumber(parsedHeight!)}, but ${sKey}·sin(${aKey}) = ${formatNumber(expectedH)} (tolerance ±${STRICT_TOLERANCE}).`,
            fields: ['h', sKey, aKey],
          },
          solutions: [],
          isAmbiguousSsa: false,
        };
      }
      return {
        status: 'underdetermined',
        hint: `Since h = ${sKey}·sin(${aKey}), those values represent the same constraint — enter 1 more side or angle to solve the triangle.`,
        solutions: [],
        isAmbiguousSsa: false,
      };
    }

    if (sVal < parsedHeight! - 1e-6 * Math.max(1, parsedHeight!)) {
      return {
        status: 'invalid',
        error: {
          code: 'HEIGHT_IMPOSSIBLE',
          title: 'Side shorter than height',
          details: `Side ${sKey} (${formatNumber(sVal)}) cannot be shorter than the perpendicular height h (${formatNumber(parsedHeight!)}).`,
          fields: [sKey, 'h'],
        },
        solutions: [],
        isAmbiguousSsa: false,
      };
    }

    const oppBaseAngleKey: AngleKey = sKey === 'b' ? 'A' : 'B';
    const acute = radToDeg(Math.asin(Math.min(1, parsedHeight! / sVal)));
    const obtuse = 180 - acute;
    const possibleAngles =
      Math.abs(sVal - parsedHeight!) <= 1e-6 * Math.max(1, parsedHeight!)
        ? [90]
        : [acute, obtuse];

    candidates = possibleAngles
      .filter((ang) => ang + aVal < 180 - STRICT_TOLERANCE)
      .map((ang, idx) =>
        solveAASorASA(sKey, sVal, { [oppBaseAngleKey]: ang, [aKey]: aVal }, { id: `sh-${idx}` }),
      );

    if (candidates.length === 0) {
      return {
        status: 'invalid',
        error: {
          code: 'HEIGHT_IMPOSSIBLE',
          title: 'No valid triangle exists',
          details: `The given ${sKey}, ${aKey}, and height h cannot form a closed triangle with angles summing to 180°.`,
          fields: [sKey, aKey, 'h'],
        },
        solutions: [],
        isAmbiguousSsa: false,
      };
    }
  } else if (hasHeight && enteredSideKeys.length === 2 && enteredAngleKeys.length === 0) {
    // a, b, h
    const aVal = parsedSides.a!;
    const bVal = parsedSides.b!;
    if (aVal < parsedHeight! - 1e-6 * Math.max(1, parsedHeight!) || bVal < parsedHeight! - 1e-6 * Math.max(1, parsedHeight!)) {
      const badField: SideKey = aVal < parsedHeight! ? 'a' : 'b';
      return {
        status: 'invalid',
        error: {
          code: 'HEIGHT_IMPOSSIBLE',
          title: 'Side shorter than height',
          details: `Side ${badField} (${formatNumber(parsedSides[badField]!)}) cannot be shorter than the perpendicular height h (${formatNumber(parsedHeight!)}).`,
          fields: [badField, 'h'],
        },
        solutions: [],
        isAmbiguousSsa: false,
      };
    }

    const A1 = radToDeg(Math.asin(Math.min(1, parsedHeight! / bVal)));
    const B1 = radToDeg(Math.asin(Math.min(1, parsedHeight! / aVal)));
    const aOpts = Math.abs(bVal - parsedHeight!) <= 1e-6 * Math.max(1, parsedHeight!) ? [90] : [A1, 180 - A1];
    const bOpts = Math.abs(aVal - parsedHeight!) <= 1e-6 * Math.max(1, parsedHeight!) ? [90] : [B1, 180 - B1];

    const rawPairs: Array<{ A: number; B: number }> = [];
    for (const A of aOpts) {
      for (const B of bOpts) {
        if (A + B < 180 - STRICT_TOLERANCE) {
          rawPairs.push({ A, B });
        }
      }
    }
    candidates = rawPairs.map((pair, idx) =>
      solveSAS('a', aVal, 'b', bVal, 'C', 180 - pair.A - pair.B, {
        id: `abh-${idx}`,
        label: rawPairs.length > 1 ? `Triangle ${idx + 1}` : undefined,
      }),
    );
  } else if (hasArea && hasHeight && parsedSides.c === undefined && baseCount === 1) {
    // Area + h + 1 other side/angle
    const cVal = (2 * parsedArea!) / parsedHeight!;
    const otherSide = enteredSideKeys[0] as 'a' | 'b' | undefined;
    const otherAngle = enteredAngleKeys[0];
    const bhRes = solveWithBaseAndHeight(
      cVal,
      parsedHeight!,
      otherSide,
      otherSide ? parsedSides[otherSide] : undefined,
      otherAngle,
      otherAngle ? parsedAngles[otherAngle] : undefined,
    );
    if (bhRes.error) {
      return {
        status: 'invalid',
        error: { code: 'HEIGHT_IMPOSSIBLE', ...bhRes.error },
        solutions: [],
        isAmbiguousSsa: false,
      };
    }
    candidates = bhRes.solutions;
  } else if (hasArea && !hasHeight && parsedSides.c !== undefined && baseCount === 2) {
    // Area + c + 1 other side/angle
    const hVal = (2 * parsedArea!) / parsedSides.c;
    const otherSide = enteredSideKeys.find((k): k is 'a' | 'b' => k !== 'c');
    const otherAngle = enteredAngleKeys[0];
    const bhRes = solveWithBaseAndHeight(
      parsedSides.c,
      hVal,
      otherSide,
      otherSide ? parsedSides[otherSide] : undefined,
      otherAngle,
      otherAngle ? parsedAngles[otherAngle] : undefined,
    );
    if (bhRes.error) {
      return {
        status: 'invalid',
        error: { code: 'HEIGHT_IMPOSSIBLE', ...bhRes.error },
        solutions: [],
        isAmbiguousSsa: false,
      };
    }
    candidates = bhRes.solutions;
  } else if (hasArea && enteredSideKeys.length === 2 && enteredAngleKeys.length === 0) {
    // Area + 2 sides (s1, s2)
    const [s1, s2] = enteredSideKeys;
    const v1 = parsedSides[s1]!;
    const v2 = parsedSides[s2]!;
    const incAngleKey = oppositeAngleKey(thirdSideKey(s1, s2));
    const sinTheta = (2 * parsedArea!) / (v1 * v2);
    const maxArea = 0.5 * v1 * v2;

    if (sinTheta > 1 + 1e-6) {
      return {
        status: 'invalid',
        error: {
          code: 'AREA_EXCEEDS_MAX',
          title: 'Area exceeds geometric maximum',
          details: `With sides ${s1} = ${formatNumber(v1)} and ${s2} = ${formatNumber(v2)}, the maximum possible area (at 90°) is ½ × ${formatNumber(v1)} × ${formatNumber(v2)} = ${formatNumber(maxArea)}, which is less than Area = ${formatNumber(parsedArea!)}.`,
          fields: ['area', s1, s2],
        },
        solutions: [],
        isAmbiguousSsa: false,
      };
    }

    const clampedSin = Math.min(1, sinTheta);
    const acute = radToDeg(Math.asin(clampedSin));
    const obtuse = 180 - acute;

    if (Math.abs(acute - 90) <= 0.01) {
      const rev = buildReverseAreaFormula(
        `Area + ${s1}, ${s2}`,
        `sin(${incAngleKey}) = (2 × Area) / (${s1} × ${s2})`,
        [`sin(${incAngleKey}) = ${formatNumber(clampedSin)} → ${incAngleKey} = 90°`],
        parsedArea!,
      );
      candidates = [solveSAS(s1, v1, s2, v2, incAngleKey, 90, { id: 'area-2s-right', extraFormula: rev })];
    } else {
      const rev1 = buildReverseAreaFormula(
        `Area + ${s1}, ${s2} (Acute)`,
        `sin(${incAngleKey}) = (2 × Area) / (${s1} × ${s2})`,
        [`sin(${incAngleKey}) = ${formatNumber(clampedSin)} → ${incAngleKey} = ${formatNumber(acute)}°`],
        parsedArea!,
      );
      const rev2 = buildReverseAreaFormula(
        `Area + ${s1}, ${s2} (Obtuse)`,
        `sin(${incAngleKey}) = (2 × Area) / (${s1} × ${s2})`,
        [`sin(${incAngleKey}) = ${formatNumber(clampedSin)} → ${incAngleKey} = 180° − ${formatNumber(acute)}° = ${formatNumber(obtuse)}°`],
        parsedArea!,
      );
      candidates = [
        solveSAS(s1, v1, s2, v2, incAngleKey, acute, {
          id: 'area-2s-1',
          label: `Triangle 1 (Acute ${incAngleKey})`,
          extraFormula: rev1,
        }),
        solveSAS(s1, v1, s2, v2, incAngleKey, obtuse, {
          id: 'area-2s-2',
          label: `Triangle 2 (Obtuse ${incAngleKey})`,
          extraFormula: rev2,
        }),
      ];
    }
  } else if (hasArea && enteredSideKeys.length === 1 && enteredAngleKeys.length === 1) {
    // Area + 1 side + 1 angle
    const sKey = enteredSideKeys[0];
    const sVal = parsedSides[sKey]!;
    const aKey = enteredAngleKeys[0];
    const aVal = parsedAngles[aKey]!;

    if (aKey !== oppositeAngleKey(sKey)) {
      // Adjacent angle: Area = 1/2 * s1 * s2 * sin(aKey)
      const [other1, other2] = SIDE_KEYS.filter((k) => k !== sKey);
      const s2Key = oppositeAngleKey(other1) === aKey ? other2 : other1;
      const s2Val = (2 * parsedArea!) / (sVal * Math.sin(degToRad(aVal)));
      const rev = buildReverseAreaFormula(
        `Area + ${sKey}, ${aKey}`,
        `${s2Key} = (2 × Area) / (${sKey} × sin(${aKey}))`,
        [`${s2Key} = (2 × ${formatNumber(parsedArea!)}) / (${formatNumber(sVal)} × sin(${formatNumber(aVal)}°)) = ${formatNumber(s2Val)}`],
        parsedArea!,
      );
      candidates = [solveSAS(sKey, sVal, s2Key, s2Val, aKey, aVal, { id: 'area-sa-adj', extraFormula: rev })];
    } else {
      // Opposite angle: aKey === oppositeAngleKey(sKey)
      const halfAng = degToRad(aVal / 2);
      const maxArea = (sVal * sVal) / (4 * Math.tan(halfAng));
      if (parsedArea! > maxArea + 1e-6 * Math.max(1, maxArea)) {
        return {
          status: 'invalid',
          error: {
            code: 'AREA_EXCEEDS_MAX',
            title: 'Area exceeds geometric maximum',
            details: `With side ${sKey} = ${formatNumber(sVal)} and opposite angle ${aKey} = ${formatNumber(aVal)}°, the maximum possible area (isosceles) is ${formatNumber(maxArea)}, which is less than Area = ${formatNumber(parsedArea!)}.`,
            fields: ['area', sKey, aKey],
          },
          solutions: [],
          isAmbiguousSsa: false,
        };
      }
      const rad = degToRad(aVal);
      const term = 4 * parsedArea!;
      const sumSq = sVal * sVal + term / Math.tan(rad) + term / Math.sin(rad);
      const diffSq = Math.max(0, sVal * sVal - term * Math.tan(halfAng));
      const legA = (Math.sqrt(sumSq) + Math.sqrt(diffSq)) / 2;
      const legB = (Math.sqrt(sumSq) - Math.sqrt(diffSq)) / 2;
      const [o1, o2] = SIDE_KEYS.filter((k) => k !== sKey);
      const rev = buildReverseAreaFormula(
        `Area + ${sKey}, ${aKey}`,
        `${o1}·${o2} = 2·Area / sin(${aKey})`,
        [`Solved adjacent sides: ${o1} = ${formatNumber(legA)}, ${o2} = ${formatNumber(legB)}`],
        parsedArea!,
      );

      if (Math.abs(legA - legB) <= 1e-5 * Math.max(1, legA)) {
        candidates = [solveSAS(o1, legA, o2, legB, aKey, aVal, { id: 'area-sa-opp-iso', extraFormula: rev })];
      } else {
        candidates = [
          solveSAS(o1, legA, o2, legB, aKey, aVal, {
            id: 'area-sa-opp-1',
            label: `Triangle 1 (${o1} ≥ ${o2})`,
            extraFormula: rev,
          }),
          solveSAS(o1, legB, o2, legA, aKey, aVal, {
            id: 'area-sa-opp-2',
            label: `Triangle 2 (${o2} ≥ ${o1})`,
            extraFormula: rev,
          }),
        ];
      }
    }
  } else if (hasArea && enteredSideKeys.length === 0 && enteredAngleKeys.length >= 2) {
    // Area + 2 or 3 angles (AAA + Area)
    const [k1, k2] = enteredAngleKeys;
    const k3 = thirdAngleKey(k1, k2);
    const fullAngles: TriangleAngles = { A: 0, B: 0, C: 0 };
    fullAngles[k1] = parsedAngles[k1]!;
    fullAngles[k2] = parsedAngles[k2]!;
    fullAngles[k3] = 180 - fullAngles[k1] - fullAngles[k2];

    const aVal = Math.sqrt(
      (2 * parsedArea! * Math.sin(degToRad(fullAngles.A))) /
        (Math.sin(degToRad(fullAngles.B)) * Math.sin(degToRad(fullAngles.C))),
    );
    const rev = buildReverseAreaFormula(
      'Area + Angles (AAA)',
      'a = √(2·Area·sin(A) / (sin(B)·sin(C)))',
      [
        `Angles: A = ${formatNumber(fullAngles.A)}°, B = ${formatNumber(fullAngles.B)}°, C = ${formatNumber(fullAngles.C)}°`,
        `Side a = ${formatNumber(aVal)}`,
      ],
      parsedArea!,
    );
    candidates = [solveAASorASA('a', aVal, fullAngles, { id: 'area-aaa', extraFormula: rev })];
  }

  // Strictly validate all entered constraints against candidates (handles overdetermined inputs)
  if (totalCount > 3 || (baseCount >= 3 && (hasHeight || hasArea))) {
    const matching = candidates.filter(
      (cand) => findConflict(cand, parsedSides, parsedAngles, parsedHeight, parsedArea) === null,
    );
    if (matching.length === 0) {
      const conflict = findConflict(candidates[0], parsedSides, parsedAngles, parsedHeight, parsedArea)!;
      const conflictName = conflict.field === 'area' ? 'Area' : conflict.field;
      return {
        status: 'invalid',
        error: {
          code: 'INCONSISTENT_INPUTS',
          title: 'Conflicting triangle measurements',
          details: `Entered ${conflictName} = ${formatNumber(conflict.entered)}${conflict.unit}, but the other constraints require ${conflictName} = ${formatNumber(conflict.expected)}${conflict.unit} (tolerance ±${STRICT_TOLERANCE}).`,
          fields: [conflict.field],
        },
        solutions: [],
        isAmbiguousSsa: false,
      };
    }
    candidates = matching;
  }

  return {
    status: 'solved',
    solutions: candidates,
    isAmbiguousSsa: candidates.length > 1,
  };
}
