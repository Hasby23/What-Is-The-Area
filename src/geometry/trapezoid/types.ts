export type TrapezoidFieldKey = 'a' | 'b' | 'h' | 'c' | 'd' | 'area';

export interface TrapezoidInputStrings {
  a: string;
  b: string;
  h: string;
  c: string;
  d: string;
  area: string;
}

export interface TrapezoidWorkedFormula {
  id: string;
  title: string;
  badge?: string;
  expression: string;
  steps: string[];
  result?: number;
}

export interface TrapezoidSolution {
  topBase: number;
  bottomBase: number;
  height: number;
  leftLeg: number;
  rightLeg: number;
  topOffsetX: number;
  area: number;
  perimeter: number;
  hasUniqueShape: boolean;
  classification: 'Right Trapezoid' | 'Isosceles Trapezoid' | 'Scalene Trapezoid';
  formulas: TrapezoidWorkedFormula[];
}

export type TrapezoidValidationErrorCode =
  | 'INVALID_NUMBER'
  | 'NON_POSITIVE_VALUE'
  | 'LEG_SHORTER_THAN_HEIGHT'
  | 'TRAPEZOID_INEQUALITY'
  | 'AREA_TOO_SMALL'
  | 'INCONSISTENT_INPUTS';

export interface TrapezoidValidationError {
  code: TrapezoidValidationErrorCode;
  title: string;
  details: string;
  fields: TrapezoidFieldKey[];
}

export interface TrapezoidSolveResult {
  status: 'empty' | 'underdetermined' | 'invalid' | 'solved';
  error?: TrapezoidValidationError;
  hint?: string;
  solution?: TrapezoidSolution;
}
