export type PolicyYear = 2025 | 2026 | 2027;
export type RegionIndex = 0 | 1 | 2 | 3;

export interface TaxBand {
  limit: number;
  rate: number;
}

export interface HouseholdProfitBracket {
  maxRevenue: number;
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
  refNote?: string;
  thresholdEarly: number;
  thresholdLate: number;
  pensionCap: number;
  minimumWage: [number, number, number, number];
  medicalCap: number;
  educationCap: number;
  otherIncomeThresholdEarly: number;
  otherIncomeThresholdLate: number;
  // Business household & rental policy (NĐ 141/2026 & NQ 43/2026/QH16 / NĐ 398/2026)
  businessRevenueThreshold: number;
  businessExcessOnlyPit: boolean;
  businessPitReductionRate: number;
  businessPitReductionRevenueCap: number;
  householdRevenueMethodCap: number;
  householdProfitBrackets: HouseholdProfitBracket[];
  // Meal allowance exempt cap (NĐ 253/2026)
  mealAllowanceExemptEarly: number;
  mealAllowanceExemptLate: number;
  // Overtime & labor rules
  monthlyOtCapStandard: number;
  monthlyOtCapSpecial: number;
  fullOtExemptInLimit: boolean;
  publicHolidayDays: number;
  // Employer occupational accident insurance rate (%) — NĐ 424/2026 reduces to 0.3% from 01/02/2027
  employerAccidentRateJan: number;
  employerAccidentRateFebDec: number;
  // Other income rates & thresholds
  stockRate: number;
  propertyRate: number;
  capitalRate: number;
  fundRateEarly: number;
  fundRateLate: number;
  capitalGainRate: number;
  capitalGainUnknownRate: number;
  prizeRate: number;
  giftRate: number;
  royaltyRate: number;
  franchiseRate: number;
  digitalAssetRate: number;
  specialAssetRate: number;
  // Tax brackets
  bands: TaxBand[];
  legalSummary: string;
  references: PolicyLegalRef[];
}

export interface ResolvedPolicy extends YearPolicyRecord {
  month: number;
  region: RegionIndex;
  late: boolean; // true from 01/07/2026 onwards (H2/2026 & all of 2027)
  period: string;
  ref: number;
  threshold: number;
  minWage: number;
  otherIncomeThreshold: number;
  mealAllowanceExempt: number;
  employerAccidentRate: number;
  fundRate: number;
  newAssetTaxActive: boolean;
  secondChildMaternityActive: boolean;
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
