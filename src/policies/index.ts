import { POLICY_2025 } from './2025';
import { POLICY_2026 } from './2026';
import type { PolicyYear, RegionIndex, ResolvedPolicy, YearPolicyRecord } from './types';

export const ENGINE_VERSION = '5.0.0';

export const POLICY_REGISTRY: Record<PolicyYear, YearPolicyRecord> = {
  2025: POLICY_2025,
  2026: POLICY_2026,
};

export function getPolicy(yearInput: number | string, monthInput: number | string, regionInput: number | string): ResolvedPolicy {
  const year: PolicyYear = Number(yearInput) === 2025 ? 2025 : 2026;
  const month = Math.max(1, Math.min(12, Math.floor(Number(monthInput) || 12)));
  const region = Math.max(0, Math.min(3, Math.floor(Number(regionInput) || 0))) as RegionIndex;
  const rec = POLICY_REGISTRY[year];
  const late = year === 2026 && month >= 7;
  const period = `${year}-${late ? 'H2' : 'H1'}`;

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
    policyVersion: `${rec.version}/${period}`,
  };
}

export * from './types';
export * from './changelog';
