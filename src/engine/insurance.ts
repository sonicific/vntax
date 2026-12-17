import type { ResolvedPolicy } from '../policies';
import { clamp, roundVnd } from './format';
import type { InsuranceRates, InsuranceResult, SalaryInput } from './types';

export const DEFAULT_INSURANCE_RATES: InsuranceRates = {
  esi: 8,
  ehi: 1.5,
  eui: 1,
  rsi: 17,
  rhi: 3,
  rui: 1,
  racc: 0.5,
  runion: 2,
};

export const INSURANCE_RATE_FIELDS: Array<{ key: keyof InsuranceRates; label: string; defaultVal: number }> = [
  { key: 'esi', label: 'BHXH NLĐ', defaultVal: 8 },
  { key: 'ehi', label: 'BHYT NLĐ', defaultVal: 1.5 },
  { key: 'eui', label: 'BHTN NLĐ', defaultVal: 1 },
  { key: 'rsi', label: 'BHXH DN', defaultVal: 17 },
  { key: 'rhi', label: 'BHYT DN', defaultVal: 3 },
  { key: 'rui', label: 'BHTN DN', defaultVal: 1 },
  { key: 'racc', label: 'TNLĐ-BNN DN', defaultVal: 0.5 },
  { key: 'runion', label: 'Kinh phí CĐ DN', defaultVal: 2 },
];

export function resolveEffectiveRaccRate(s: SalaryInput, policy: ResolvedPolicy): number {
  if (s.customRacc) {
    return clamp(Number(s.racc) || 0, 0, 100);
  }
  if (Number(s.racc) !== DEFAULT_INSURANCE_RATES.racc) {
    return clamp(Number(s.racc) || 0, 0, 100);
  }
  return policy.employerAccidentRate;
}

export function calcInsurance(
  s: SalaryInput,
  gross: number,
  policy: ResolvedPolicy,
  round = true
): InsuranceResult {
  const rnd = round ? roundVnd : (v: number) => v;
  const pos = (v: number) => Math.max(0, Number(v) || 0);
  const rate = (k: keyof InsuranceRates) => clamp(Number(s[k]) || 0, 0, 100) / 100;

  const ref = pos(s.customRef) || policy.ref;
  const minWage = pos(s.customMin) || policy.minWage;
  const autoBase = pos(gross) + pos(s.regAllow);
  const base =
    s.baseMode === 'none'
      ? 0
      : s.baseMode === 'custom'
        ? pos(s.base)
        : autoBase;

  const cappedSiHi = Math.min(base, ref * 20);
  const cappedUi = Math.min(base, minWage * 20);

  const esi = s.si ? rnd(cappedSiHi * rate('esi')) : 0;
  const ehi = s.hi ? rnd(cappedSiHi * rate('ehi')) : 0;
  const eui = s.ui ? rnd(cappedUi * rate('eui')) : 0;
  const empTotal = esi + ehi + eui;

  const effectiveRaccRate = resolveEffectiveRaccRate(s, policy);
  const rsi = s.si ? rnd(cappedSiHi * rate('rsi')) : 0;
  const rhi = s.hi ? rnd(cappedSiHi * rate('rhi')) : 0;
  const rui = s.ui ? rnd(cappedUi * rate('rui')) : 0;
  const racc = s.acc ? rnd(cappedSiHi * (effectiveRaccRate / 100)) : 0;
  const runion = s.union ? rnd(cappedSiHi * rate('runion')) : 0;
  const erTotal = rsi + rhi + rui + racc + runion;

  return {
    ref,
    minWage,
    autoBase,
    base,
    cappedSiHi,
    cappedUi,
    esi,
    ehi,
    eui,
    empTotal,
    rsi,
    rhi,
    rui,
    racc,
    effectiveRaccRate,
    runion,
    erTotal,
  };
}
