export type CircleFieldKey = 'r' | 'd' | 'C' | 'area';

export interface CircleInputStrings {
  r: string;
  d: string;
  C: string;
  area: string;
}

export interface CircleWorkedFormula {
  id: string;
  title: string;
  badge?: string;
  expression: string;
  steps: string[];
  result?: number;
}

export interface CircleSolution {
  radius: number;
  diameter: number;
  circumference: number;
  area: number;
  formulas: CircleWorkedFormula[];
}

export type CircleValidationErrorCode =
  | 'INVALID_NUMBER'
  | 'NON_POSITIVE_VALUE'
  | 'INCONSISTENT_INPUTS';

export interface CircleValidationError {
  code: CircleValidationErrorCode;
  title: string;
  details: string;
  fields: CircleFieldKey[];
}

export interface CircleSolveResult {
  status: 'empty' | 'invalid' | 'solved';
  error?: CircleValidationError;
  solution?: CircleSolution;
}
