export type RectangleFieldKey = 'w' | 'h' | 'd' | 'P' | 'area';

export interface RectangleInputStrings {
  w: string;
  h: string;
  d: string;
  P: string;
  area: string;
}

export interface RectangleWorkedFormula {
  id: string;
  title: string;
  badge?: string;
  expression: string;
  steps: string[];
  result?: number;
}

export interface RectangleSolution {
  width: number;
  height: number;
  diagonal: number;
  perimeter: number;
  area: number;
  isSquare: boolean;
  formulas: RectangleWorkedFormula[];
}

export type RectangleValidationErrorCode =
  | 'INVALID_NUMBER'
  | 'NON_POSITIVE_VALUE'
  | 'DIAGONAL_TOO_SHORT'
  | 'PERIMETER_TOO_SMALL'
  | 'AREA_EXCEEDS_MAX'
  | 'INVALID_RECTANGLE_GEOMETRY'
  | 'INCONSISTENT_INPUTS';

export interface RectangleValidationError {
  code: RectangleValidationErrorCode;
  title: string;
  details: string;
  fields: RectangleFieldKey[];
}

export interface RectangleSolveResult {
  status: 'empty' | 'underdetermined' | 'invalid' | 'solved';
  error?: RectangleValidationError;
  hint?: string;
  solution?: RectangleSolution;
}
