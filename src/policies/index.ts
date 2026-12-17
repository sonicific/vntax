import { POLICY_2025 } from './2025';
import { POLICY_2026 } from './2026';
import { POLICY_2027 } from './2027';
import type { PolicyYear, RegionIndex, ResolvedPolicy, YearPolicyRecord } from './types';

export const ENGINE_VERSION = '5.1.0';

export const SUPPORTED_POLICY_YEARS: PolicyYear[] = [2027, 2026, 2025];

export const POLICY_REGISTRY: Record<PolicyYear, YearPolicyRecord> = {
  2025: POLICY_2025,
  2026: POLICY_2026,
  2027: POLICY_2027,
};

export function normalizePolicyYear(yearInput: unknown): PolicyYear {
  const n = Number(yearInput);
  if (n === 2025) return 2025;
  if (n === 2027) return 2027;
  return 2026;
}

export function getDefaultPolicyPeriod(now: Date = new Date()): { year: PolicyYear; month: number } {
  const rawYear = now.getFullYear();
  const month = Math.max(1, Math.min(12, now.getMonth() + 1));
  if (rawYear <= 2025) return { year: 2025, month };
  if (rawYear >= 2027) return { year: 2027, month };
  return { year: 2026, month };
}

export function getPolicy(
  yearInput: number | string,
  monthInput: number | string,
  regionInput: number | string
): ResolvedPolicy {
  const year = normalizePolicyYear(yearInput);
  const month = Math.max(1, Math.min(12, Math.floor(Number(monthInput) || 12)));
  const region = Math.max(0, Math.min(3, Math.floor(Number(regionInput) || 0))) as RegionIndex;
  const rec = POLICY_REGISTRY[year];

  // "late" represents rules effective from 01/07/2026 onwards (H2/2026 and full year 2027)
  const late = year >= 2027 || (year === 2026 && month >= 7);
  const period = year === 2027 ? (month === 1 ? '2027-T1' : '2027-T2-12') : `${year}-${late ? 'H2' : 'H1'}`;
  const employerAccidentRate = month === 1 ? rec.employerAccidentRateJan : rec.employerAccidentRateFebDec;

  return {
    ...rec,
    month,
    region,
    late,
    period,
    ref: late ? rec.refLate : rec.refEarly,
    threshold: late ? rec.thresholdLate : rec.thresholdEarly,
    minWage: rec.minimumWage[region],
    otherIncomeThreshold: late ? rec.otherIncomeThresholdLate : rec.otherIncomeThresholdEarly,
    mealAllowanceExempt: late ? rec.mealAllowanceExemptLate : rec.mealAllowanceExemptEarly,
    employerAccidentRate,
    fundRate: late ? rec.fundRateLate : rec.fundRateEarly,
    newAssetTaxActive: late,
    secondChildMaternityActive: late,
    policyVersion: `${rec.version}/${period}`,
  };
}

export * from './types';
export * from './changelog';
