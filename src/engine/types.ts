import type { PolicyYear, RegionIndex, ResolvedPolicy } from '../policies';

export type CalcMode = 'gross' | 'net';
export type TaxRegime = 'long' | 'short' | 'foreign';
export type InsuranceBaseMode = 'salary' | 'custom' | 'none';

export type SolveStatus =
  | 'EXACT'
  | 'APPROXIMATE'
  | 'MULTIPLE_SOLUTIONS'
  | 'UNREACHABLE'
  | 'INVALID_INPUT'
  | 'OUT_OF_RANGE';

export interface InsuranceRates {
  esi: number;
  ehi: number;
  eui: number;
  rsi: number;
  rhi: number;
  rui: number;
  racc: number;
  runion: number;
}

export interface SalaryInput extends InsuranceRates {
  mode: CalcMode;
  amount: number;
  year: PolicyYear;
  month: number;
  regime: TaxRegime;
  region: RegionIndex;
  deps: number;
  bonus: number;
  allow: number;
  regAllow: number;
  mealAllowance: number; // Tiền ăn giữa ca (tự động tách miễn thuế 730k / 1,2tr theo chính sách)
  exempt: number;
  benefit: number;
  housing: number;
  benefitExtra: number;
  pension: number;
  professional: number;
  voluntary: number;
  charity: number;
  deduct: number;
  unionfee: number;
  othercut: number;
  self: boolean;
  commit: boolean;
  request10: boolean;
  baseMode: InsuranceBaseMode;
  base: number;
  si: boolean;
  hi: boolean;
  ui: boolean;
  union: boolean;
  acc: boolean;
  customRef: number;
  customMin: number;
  customRacc?: boolean;
}

export interface ProgressiveBandResult {
  index: number;
  lo: number;
  hi: number;
  rate: number;
  portion: number;
  tax: number;
}

export interface InsuranceResult {
  ref: number;
  minWage: number;
  autoBase: number;
  base: number;
  cappedSiHi: number;
  cappedUi: number;
  esi: number;
  ehi: number;
  eui: number;
  empTotal: number;
  rsi: number;
  rhi: number;
  rui: number;
  racc: number;
  effectiveRaccRate: number;
  runion: number;
  erTotal: number;
}

export interface AuditStep {
  step: number;
  title: string;
  formula: string;
  value: string;
  detail: string;
  legalRef: string;
}

export interface SalaryResult {
  policy: ResolvedPolicy;
  insurance: InsuranceResult;
  gross: number;
  regAllow: number;
  mealAllowance: number;
  mealExempt: number;
  mealTaxable: number;
  cash: number;
  houseTax: number;
  taxable: number;
  family: number;
  pen: number;
  extraIns: number;
  otherDeduct: number;
  taxableBase: number;
  bands: ProgressiveBandResult[];
  tax: number;
  cut: number;
  net: number;
  cost: number;
  solveStatus: SolveStatus;
  solveMessage: string;
  targetNet: number;
  actualNet: number;
  warnings: string[];
  auditTrail: AuditStep[];
  calculationId: string;
}

export interface ScenarioItem {
  id: string;
  name: string;
  createdAt: string;
  input: SalaryInput;
}

export interface SalaryHistoryEntry {
  id: string;
  label: string;
  year: PolicyYear;
  month: number;
  gross: number;
  net: number;
  tax: number;
  empInsurance: number;
  employerCost: number;
  savedAt: string;
  input: SalaryInput;
}

export interface AnnualConfig {
  ayear: PolicyYear;
  aself: number;
  adeps: number;
  aother: number;
  amed: number;
  aedu: number;
  acredit: number;
  apaid: number;
  delegated: boolean;
}

export type AnnualMonthRow = [number, number, number, number]; // [taxable, insurance, pension, taxPaid]

export interface AnnualSource {
  id: string;
  name: string;
  months: number;
  taxable: number;
  insurance: number;
  tax: number;
  treatment: 'settle' | 'separate';
}

export interface AnnualResult {
  policy: ResolvedPolicy;
  sums: [number, number, number, number];
  includedSources: { taxable: number; insurance: number; tax: number; months: number };
  excludedSources: { taxable: number; insurance: number; tax: number; months: number };
  pen: number;
  family: number;
  med: number;
  edu: number;
  taxableIncome: number;
  insurance: number;
  taxableBase: number;
  bands: ProgressiveBandResult[];
  taxBeforeCredit: number;
  credit: number;
  tax: number;
  paid: number;
  diff: number; // > 0 nộp thêm, < 0 nộp thừa / hoàn thuế
  status: 'pay_more' | 'refund_eligible' | 'balanced';
  warnings: string[];
  refundChecklist: { item: string; required: boolean; reason: string }[];
}

export interface PayslipMetadata {
  companyName: string;
  companyTaxId: string;
  companyAddress: string;
  employeeName: string;
  employeeCode: string;
  department: string;
  position: string;
  bankAccount: string;
  payPeriod: string;
  payDate: string;
  note: string;
}
