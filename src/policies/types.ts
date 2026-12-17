export type PolicyYear = 2025 | 2026;
export type RegionIndex = 0 | 1 | 2 | 3;

export interface TaxBand {
  limit: number;
  rate: number;
}

export interface PolicyLegalRef {
  code: string;
  title: string;
  url: string;
}

export interface YearPolicyRecord {
  year: PolicyYear;
  version: string;
  effectiveFrom: string;
  effectiveTo: string;
  selfDeduction: number;
  dependentDeduction: number;
  dependentIncomeLimit: number;
  refEarly: number;
  refLate: number;
  thresholdEarly: number;
  thresholdLate: number;
  pensionCap: number;
  minimumWage: [number, number, number, number];
  medicalCap: number;
  educationCap: number;
  otherIncomeThresholdEarly: number;
  otherIncomeThresholdLate: number;
  bands: TaxBand[];
  legalSummary: string;
  references: PolicyLegalRef[];
}

export interface ResolvedPolicy extends YearPolicyRecord {
  month: number;
  region: RegionIndex;
  late: boolean;
  period: string;
  ref: number;
  threshold: number;
  minWage: number;
  otherIncomeThreshold: number;
  policyVersion: string;
}

export type PolicyUpdateStatus = 'Published' | 'Reviewed' | 'Draft';

export interface PolicyUpdateItem {
  id: string;
  documentCode: string;
  title: string;
  issuedDate: string;
  effectiveDate: string;
  status: PolicyUpdateStatus;
  impactedFormulas: string[];
  summary: string;
  changesFromPrevious: string;
  sourceUrl: string;
}
