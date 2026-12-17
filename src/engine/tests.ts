import { calcAnnual } from './annual';
import { checkDependentEligibility } from './dependent';
import { DEFAULT_INSURANCE_RATES } from './insurance';
import { calcMaternityBenefit, calcUnemploymentBenefit } from './laborTools';
import { calcOtherIncome } from './otherIncome';
import { calcSalary, solveSalary } from './salary';
import type { AnnualMonthRow, SalaryInput } from './types';

export interface EngineTestCase {
  id: string;
  group: 'Thuế TNCN' | 'Bảo hiểm' | 'Net → Gross' | 'Quyết toán' | 'Hồi quy 2025/2026' | 'Quyền lợi & NPT';
  name: string;
  expected: string;
  actual: string;
  passed: boolean;
}

function baseInput(overrides: Partial<SalaryInput> = {}): SalaryInput {
  return {
    ...DEFAULT_INSURANCE_RATES,
    mode: 'gross',
    amount: 30_000_000,
    year: 2026,
    month: 12,
    regime: 'long',
    region: 0,
    deps: 0,
    bonus: 0,
    allow: 0,
    regAllow: 0,
    exempt: 0,
    benefit: 0,
    housing: 0,
    benefitExtra: 0,
    pension: 0,
    professional: 0,
    voluntary: 0,
    charity: 0,
    deduct: 0,
    unionfee: 0,
    othercut: 0,
    self: true,
    commit: false,
    request10: false,
    baseMode: 'salary',
    base: 15_000_000,
    si: true,
    hi: true,
    ui: true,
    union: true,
    acc: true,
    customRef: 0,
    customMin: 0,
    ...overrides,
  };
}

export function runEngineTestSuite(): EngineTestCase[] {
  const results: EngineTestCase[] = [];

  // 1. Standard 2026 30M Gross, 0 NPT
  // Emp ins = 3.15M, TaxableBase = 30M - 3.15M - 15.5M = 11.35M
  // Band 1: 10M * 5% = 500k; Band 2: 1.35M * 10% = 135k -> Tax = 635k; Net = 26,215,000
  {
    const res = calcSalary(baseInput({ amount: 30_000_000, year: 2026, month: 12 }), 30_000_000);
    results.push({
      id: 'PIT-2026-STD',
      group: 'Thuế TNCN',
      name: '2026: Gross 30 triệu, 0 NPT, biểu 5 bậc',
      expected: 'Thuế 635.000 ₫ · Net 26.215.000 ₫',
      actual: `Thuế ${res.tax.toLocaleString('vi-VN')} ₫ · Net ${res.net.toLocaleString('vi-VN')} ₫`,
      passed: res.tax === 635_000 && res.net === 26_215_000,
    });
  }

  // 2. Exact bracket boundary 2026: TNTT = 10M exactly -> Tax = 500k
  {
    const inp = baseInput({ baseMode: 'none', si: false, hi: false, ui: false, amount: 25_500_000, year: 2026 });
    const res = calcSalary(inp, 25_500_000);
    results.push({
      id: 'PIT-2026-BOUNDARY',
      group: 'Thuế TNCN',
      name: '2026: TNTT đúng ngưỡng chuyển bậc 1 → 2 (10 triệu)',
      expected: 'TNTT 10.000.000 ₫ · Thuế 500.000 ₫',
      actual: `TNTT ${res.taxableBase.toLocaleString('vi-VN')} ₫ · Thuế ${res.tax.toLocaleString('vi-VN')} ₫`,
      passed: res.taxableBase === 10_000_000 && res.tax === 500_000,
    });
  }

  // 3. Policy transition H1/2026 vs H2/2026 insurance cap (46.8M vs 50.6M)
  {
    const h1 = calcSalary(baseInput({ amount: 60_000_000, year: 2026, month: 6 }), 60_000_000);
    const h2 = calcSalary(baseInput({ amount: 60_000_000, year: 2026, month: 7 }), 60_000_000);
    results.push({
      id: 'INS-2026-TRANSITION',
      group: 'Bảo hiểm',
      name: 'Tháng chuyển tiếp 06/2026 → 07/2026: Trần BHXH/BHYT 46,8tr → 50,6tr',
      expected: 'T6 trần 46.800.000 ₫ · T7 trần 50.600.000 ₫',
      actual: `T6 trần ${h1.insurance.cappedSiHi.toLocaleString('vi-VN')} ₫ · T7 trần ${h2.insurance.cappedSiHi.toLocaleString('vi-VN')} ₫`,
      passed: h1.insurance.cappedSiHi === 46_800_000 && h2.insurance.cappedSiHi === 50_600_000 && h2.insurance.esi > h1.insurance.esi,
    });
  }

  // 4. BHTN cap Vùng I 2026 = 20 * 5.31M = 106.2M
  {
    const res = calcSalary(baseInput({ amount: 150_000_000, year: 2026, month: 12, region: 0 }), 150_000_000);
    results.push({
      id: 'INS-2026-UI-CAP',
      group: 'Bảo hiểm',
      name: '2026 Vùng I: Trần BHTN = 106,2 triệu (20 × 5,31 triệu)',
      expected: 'Căn cứ BHTN 106.200.000 ₫ · BHTN NLĐ 1.062.000 ₫',
      actual: `Căn cứ BHTN ${res.insurance.cappedUi.toLocaleString('vi-VN')} ₫ · BHTN NLĐ ${res.insurance.eui.toLocaleString('vi-VN')} ₫`,
      passed: res.insurance.cappedUi === 106_200_000 && res.insurance.eui === 1_062_000,
    });
  }

  // 5. Regression 2025 vs 2026 (same Gross 30M, 0 NPT): 2025 tax must be higher
  {
    const r25 = calcSalary(baseInput({ amount: 30_000_000, year: 2025, month: 12 }), 30_000_000);
    const r26 = calcSalary(baseInput({ amount: 30_000_000, year: 2026, month: 12 }), 30_000_000);
    // 2025: TNTT = 30 - 3.15 - 11 = 15.85M -> 5*5% (250k) + 5*10% (500k) + 5.85*15% (877.5k) = 1,627,500
    results.push({
      id: 'REG-2025-2026',
      group: 'Hồi quy 2025/2026',
      name: 'Hồi quy 2025 (7 bậc) vs 2026 (5 bậc) tại Gross 30 triệu',
      expected: '2025: 1.627.500 ₫ > 2026: 635.000 ₫ (giảm 992.500 ₫)',
      actual: `2025: ${r25.tax.toLocaleString('vi-VN')} ₫ · 2026: ${r26.tax.toLocaleString('vi-VN')} ₫`,
      passed: r25.tax === 1_627_500 && r26.tax === 635_000 && r25.net < r26.net,
    });
  }

  // 6. Net → Gross round-trip exactness
  {
    const targetNet = 26_215_000;
    const solved = solveSalary(baseInput({ mode: 'net', amount: targetNet, year: 2026, month: 12 }));
    results.push({
      id: 'SOLVE-NET-GROSS-EXACT',
      group: 'Net → Gross',
      name: 'Giải ngược Net 26.215.000 ₫ → Gross 30.000.000 ₫ (2026)',
      expected: 'Gross 30.000.000 ₫ · Trạng thái EXACT',
      actual: `Gross ${solved.gross.toLocaleString('vi-VN')} ₫ · Trạng thái ${solved.solveStatus}`,
      passed: solved.gross === 30_000_000 && solved.net === targetNet && solved.solveStatus === 'EXACT',
    });
  }

  // 7. Short contract withholding threshold H1 (2M) vs H2 (5M) 2026
  {
    const h1 = calcSalary(baseInput({ amount: 4_000_000, regime: 'short', baseMode: 'none', year: 2026, month: 6 }), 4_000_000);
    const h2 = calcSalary(baseInput({ amount: 4_000_000, regime: 'short', baseMode: 'none', year: 2026, month: 7 }), 4_000_000);
    results.push({
      id: 'PIT-SHORT-THRESHOLD',
      group: 'Thuế TNCN',
      name: 'HĐ dưới 3 tháng nhận 4 triệu: T6/2026 khấu trừ 10%, T7/2026 = 0 ₫',
      expected: 'T6: 400.000 ₫ · T7: 0 ₫',
      actual: `T6: ${h1.tax.toLocaleString('vi-VN')} ₫ · T7: ${h2.tax.toLocaleString('vi-VN')} ₫`,
      passed: h1.tax === 400_000 && h2.tax === 0,
    });
  }

  // 8. Housing benefit 15% cap
  {
    const res = calcSalary(baseInput({ amount: 30_000_000, housing: 8_000_000 }), 30_000_000);
    results.push({
      id: 'PIT-HOUSING-15',
      group: 'Thuế TNCN',
      name: 'Tiền nhà DN trả 8 triệu trên TNCT 30 triệu → chịu thuế tối đa 15% = 4,5 triệu',
      expected: 'Tiền nhà chịu thuế 4.500.000 ₫',
      actual: `Tiền nhà chịu thuế ${res.houseTax.toLocaleString('vi-VN')} ₫`,
      passed: res.houseTax === 4_500_000,
    });
  }

  // 9. Dependent & Annual Refund with medical/education caps
  {
    const rows: AnnualMonthRow[] = Array.from({ length: 12 }, () => [30_000_000, 3_150_000, 0, 1_200_000]);
    const ann = calcAnnual(
      {
        ayear: 2026,
        aself: 12,
        adeps: 12,
        aother: 0,
        amed: 30_000_000, // capped at 23M
        aedu: 30_000_000, // capped at 24M
        acredit: 0,
        apaid: 0,
        delegated: false,
      },
      rows,
      []
    );
    results.push({
      id: 'ANN-REFUND-CAPS',
      group: 'Quyết toán',
      name: 'Quyết toán 2026: Trần y tế 23tr, giáo dục 24tr & hoàn thuế nộp thừa',
      expected: 'Y tế 23tr · GD 24tr · Trạng thái hoàn thuế',
      actual: `Y tế ${(ann.med / 1e6).toFixed(0)}tr · GD ${(ann.edu / 1e6).toFixed(0)}tr · Chênh lệch ${ann.diff.toLocaleString('vi-VN')} ₫`,
      passed: ann.med === 23_000_000 && ann.edu === 24_000_000 && ann.status === 'refund_eligible',
    });
  }

  // 10. Dependent Eligibility Checker (2026 income cap 3M vs 2025 1M)
  {
    const d25 = checkDependentEligibility({
      year: 2025,
      relation: 'parent',
      age: 65,
      gender: 'female',
      inWorkingAge: false,
      unableToWork: false,
      isStudent: false,
      monthlyAvgIncome: 2_500_000,
      directSupport: true,
      registeredBeforeDeadline: true,
      monthsClaimed: 12,
    });
    const d26 = checkDependentEligibility({
      year: 2026,
      relation: 'parent',
      age: 65,
      gender: 'female',
      inWorkingAge: false,
      unableToWork: false,
      isStudent: false,
      monthlyAvgIncome: 2_500_000,
      directSupport: true,
      registeredBeforeDeadline: true,
      monthsClaimed: 12,
    });
    results.push({
      id: 'DEP-2025-2026-CAP',
      group: 'Quyền lợi & NPT',
      name: 'NPT thu nhập 2,5 triệu/tháng: 2025 không đạt (≤1tr), 2026 đạt (≤3tr)',
      expected: '2025: Không đạt · 2026: Đạt (6,2tr/tháng)',
      actual: `2025: ${d25.eligible ? 'Đạt' : 'Không đạt'} · 2026: ${d26.eligible ? 'Đạt' : 'Không đạt'}`,
      passed: !d25.eligible && d26.eligible && d26.monthlyDeduction === 6_200_000,
    });
  }

  // 11. Unemployment & Maternity benefits
  {
    const unemp = calcUnemploymentBenefit({ avgSalary6m: 15_000_000, monthsPaid: 36, region: 0, year: 2026, eligible: true });
    const mat = calcMaternityBenefit({ avgSalary6m: 15_000_000, monthsPaidLast12m: 12, babiesCount: 1, year: 2026, month: 8, birthType: 'normal' });
    results.push({
      id: 'LABOR-UNEMP-MAT',
      group: 'Quyền lợi & NPT',
      name: 'Thất nghiệp (36T → 3 tháng × 9tr) & Thai sản H2/2026 (trợ cấp 1 lần 5,06tr)',
      expected: 'TCTN 27.000.000 ₫ · Trợ cấp sinh con 5.060.000 ₫',
      actual: `TCTN ${unemp.totalBenefit.toLocaleString('vi-VN')} ₫ · Trợ cấp sinh con ${mat.oneTimeGrant.toLocaleString('vi-VN')} ₫`,
      passed: unemp.totalBenefit === 27_000_000 && mat.oneTimeGrant === 5_060_000,
    });
  }

  // 12. Other income: Rental > 200M in 2026
  {
    const rental = calcOtherIncome({
      category: 'rental',
      period: 'new',
      value: 240_000_000,
      cost: 0,
      exempt: false,
    });
    results.push({
      id: 'OTHER-RENTAL-2026',
      group: 'Thuế TNCN',
      name: 'Cho thuê nhà 240 triệu/năm (2026): 5% GTGT + 5% TNCN = 24 triệu',
      expected: 'Tổng thuế 24.000.000 ₫',
      actual: `Tổng thuế ${(rental.totalTax ?? 0).toLocaleString('vi-VN')} ₫`,
      passed: rental.vatTax === 12_000_000 && rental.pitTax === 12_000_000,
    });
  }

  return results;
}
