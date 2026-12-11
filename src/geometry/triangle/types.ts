export type SideKey = 'a' | 'b' | 'c';
export type AngleKey = 'A' | 'B' | 'C';
export type HeightKey = 'h';
export type AreaKey = 'area';
export type FieldKey = SideKey | AngleKey | HeightKey | AreaKey;

export interface TriangleInputStrings {
  a: string;
  b: string;
  c: string;
  A: string;
  B: string;
  C: string;
  h: string;
  area: string;
}

export interface TriangleSides {
  a: number;
  b: number;
  c: number;
}

export interface TriangleAngles {
  A: number;
  B: number;
  C: number;
}

export type FormulaMethod =
  | 'heron'
  | 'standard-right'
  | 'base-height'
  | 'reverse-area'
  | 'sas-trig'
  | 'aas-asa-trig'
  | 'ssa-trig';

export interface WorkedFormula {
  id: string;
  method: FormulaMethod;
  title: string;
  badge?: string;
  expression: string;
  steps: string[];
  result: number;
}

export interface TriangleClassification {
  bySides: 'Equilateral' | 'Isosceles' | 'Scalene';
  byAngles: 'Right' | 'Acute' | 'Obtuse';
}

export interface TriangleSolution {
  id: string;
  label?: string;
  sides: TriangleSides;
  angles: TriangleAngles;
  height: number;
  hasUniqueShape: boolean;
  area: number;
  perimeter: number;
  isRightTriangle: boolean;
  rightAngleVertex?: AngleKey;
  classification: TriangleClassification;
  formulas: WorkedFormula[];
}

export type ValidationErrorCode =
  | 'INVALID_NUMBER'
  | 'NON_POSITIVE_SIDE'
  | 'NON_POSITIVE_HEIGHT'
  | 'NON_POSITIVE_AREA'
  | 'INVALID_ANGLE_RANGE'
  | 'ANGLE_SUM_EXCEEDED'
  | 'ANGLE_SUM_NOT_180'
  | 'TRIANGLE_INEQUALITY'
  | 'HEIGHT_IMPOSSIBLE'
  | 'AREA_EXCEEDS_MAX'
  | 'SSA_NO_SOLUTION'
  | 'INCONSISTENT_INPUTS';

export interface ValidationError {
  code: ValidationErrorCode;
  title: string;
  details: string;
  fields: FieldKey[];
}

export type SolveStatus = 'empty' | 'underdetermined' | 'invalid' | 'solved';

export interface TriangleSolveResult {
  status: SolveStatus;
  error?: ValidationError;
  hint?: string;
  solutions: TriangleSolution[];
  isAmbiguousSsa: boolean;
}
