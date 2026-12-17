import { calcAnnual } from './annual';
import { checkDependentEligibility } from './dependent';
import { DEFAULT_INSURANCE_RATES } from './insurance';
import {
  calcMaternityBenefit,
  calcOvertime,
  calcSeverance,
  calcUnemploymentBenefit,
} from './laborTools';
import { calcOtherIncome } from './otherIncome';
import { calcSalary, solveSalary } from './salary';
import { decodeSharePayload, encodeSharePayload } from '../storage/backup';
import type { AnnualMonthRow, SalaryInput } from './types';

export interface EngineTestCase {
  id: string;
  group:
    | 'Thuế TNCN'
    | 'Bảo hiểm'
    | 'Net → Gross'
    | 'Quyết toán'
    | 'Hồi quy 2025–2027'
    | 'Quyền lợi & NPT'
    | 'Thu nhập khác';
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
    mealAllowance: 0,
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
    customRacc: false,
    customRef: 0,
    customMin: 0,
    ...overrides,
  };
}

export function runEngineTestSuite(): EngineTestCase[] {
  const results: EngineTestCase[] = [];

  // 1. Standard 2026 30M Gross, 0 NPT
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

  // 2. Exact bracket boundary 2026: TNTT = 10M -> Tax = 500k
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
      passed:
        h1.insurance.cappedSiHi === 46_800_000 &&
        h2.insurance.cappedSiHi === 50_600_000 &&
        h2.insurance.esi > h1.insurance.esi,
    });
  }

  // 4. BHTN cap Vùng I 2026 = 106.2M vs 2027 = 114M (NĐ 399/2026)
  {
    const r26 = calcSalary(baseInput({ amount: 150_000_000, year: 2026, month: 12, region: 0 }), 150_000_000);
    const r27 = calcSalary(baseInput({ amount: 150_000_000, year: 2027, month: 1, region: 0 }), 150_000_000);
    results.push({
      id: 'INS-2026-2027-UI-CAP',
      group: 'Bảo hiểm',
      name: 'Trần BHTN Vùng I: 2026 = 106,2tr (NĐ 293) → 2027 = 114tr (NĐ 399)',
      expected: '2026: 106.200.000 ₫ · 2027: 114.000.000 ₫',
      actual: `2026: ${r26.insurance.cappedUi.toLocaleString('vi-VN')} ₫ · 2027: ${r27.insurance.cappedUi.toLocaleString('vi-VN')} ₫`,
      passed:
        r26.insurance.cappedUi === 106_200_000 &&
        r26.insurance.eui === 1_062_000 &&
        r27.insurance.cappedUi === 114_000_000 &&
        r27.insurance.eui === 1_140_000,
    });
  }

  // 5. 2027 TNLĐ-BNN rate reduction (NĐ 424/2026): Jan = 0.5%, Feb–Dec = 0.3%
  {
    const jan27 = calcSalary(baseInput({ amount: 20_000_000, year: 2027, month: 1 }), 20_000_000);
    const feb27 = calcSalary(baseInput({ amount: 20_000_000, year: 2027, month: 2 }), 20_000_000);
    results.push({
      id: 'INS-2027-TNLD-03',
      group: 'Hồi quy 2025–2027',
      name: 'Quỹ TNLĐ-BNN 2027 (NĐ 424/2026): T1 = 0,5% (100k) → T2–T12 = 0,3% (60k)',
      expected: 'T1/2027: 100.000 ₫ (0,5%) · T2/2027: 60.000 ₫ (0,3%)',
      actual: `T1/2027: ${jan27.insurance.racc.toLocaleString('vi-VN')} ₫ (${jan27.insurance.effectiveRaccRate}%) · T2/2027: ${feb27.insurance.racc.toLocaleString('vi-VN')} ₫ (${feb27.insurance.effectiveRaccRate}%)`,
      passed:
        jan27.insurance.effectiveRaccRate === 0.5 &&
        jan27.insurance.racc === 100_000 &&
        feb27.insurance.effectiveRaccRate === 0.3 &&
        feb27.insurance.racc === 60_000,
    });
  }

  // 6. Regression 2025 vs 2026 (same Gross 30M, 0 NPT)
  {
    const r25 = calcSalary(baseInput({ amount: 30_000_000, year: 2025, month: 12 }), 30_000_000);
    const r26 = calcSalary(baseInput({ amount: 30_000_000, year: 2026, month: 12 }), 30_000_000);
    results.push({
      id: 'REG-2025-2026',
      group: 'Hồi quy 2025–2027',
      name: 'Hồi quy 2025 (7 bậc) vs 2026 (5 bậc) tại Gross 30 triệu',
      expected: '2025: 1.627.500 ₫ > 2026: 635.000 ₫',
      actual: `2025: ${r25.tax.toLocaleString('vi-VN')} ₫ · 2026: ${r26.tax.toLocaleString('vi-VN')} ₫`,
      passed: r25.tax === 1_627_500 && r26.tax === 635_000 && r25.net < r26.net,
    });
  }

  // 7. Meal allowance auto-split: H1/2026 (730k) vs H2/2026 (1.2M)
  {
    const h1 = calcSalary(baseInput({ amount: 25_000_000, mealAllowance: 1_500_000, year: 2026, month: 6 }), 25_000_000);
    const h2 = calcSalary(baseInput({ amount: 25_000_000, mealAllowance: 1_500_000, year: 2026, month: 7 }), 25_000_000);
    results.push({
      id: 'PIT-MEAL-SPLIT',
      group: 'Thuế TNCN',
      name: 'Tiền ăn giữa ca 1,5 triệu: H1/2026 miễn 730k · H2/2026 miễn 1,2tr (NĐ 253)',
      expected: 'H1: miễn 730k / chịu 770k · H2: miễn 1,2tr / chịu 300k',
      actual: `H1: miễn ${h1.mealExempt.toLocaleString('vi-VN')} / chịu ${h1.mealTaxable.toLocaleString('vi-VN')} · H2: miễn ${h2.mealExempt.toLocaleString('vi-VN')} / chịu ${h2.mealTaxable.toLocaleString('vi-VN')}`,
      passed:
        h1.mealExempt === 730_000 &&
        h1.mealTaxable === 770_000 &&
        h2.mealExempt === 1_200_000 &&
        h2.mealTaxable === 300_000,
    });
  }

  // 8. Net → Gross round-trip exactness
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

  // 9. Net → Gross 10% withholding cliff (Net 4.8M in H2/2026 must return Gross 4.8M, not 5,333,333)
  {
    const solved = solveSalary(
      baseInput({
        mode: 'net',
        amount: 4_800_000,
        regime: 'short',
        baseMode: 'none',
        si: false,
        hi: false,
        ui: false,
        year: 2026,
        month: 12,
      })
    );
    results.push({
      id: 'SOLVE-SHORT-CLIFF',
      group: 'Net → Gross',
      name: 'Giải ngược khấu trừ 10% (ngưỡng 5tr): Net 4,8tr → chọn Gross thấp nhất 4,8tr',
      expected: 'Gross 4.800.000 ₫ · MULTIPLE_SOLUTIONS',
      actual: `Gross ${solved.gross.toLocaleString('vi-VN')} ₫ · ${solved.solveStatus}`,
      passed:
        solved.gross === 4_800_000 &&
        solved.net === 4_800_000 &&
        solved.solveStatus === 'MULTIPLE_SOLUTIONS',
    });
  }

  // 10. Short contract withholding threshold H1 (2M) vs H2 (5M) 2026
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

  // 11. Housing benefit 15% cap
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

  // 12. Dependent & Annual Refund with medical/education caps
  {
    const rows: AnnualMonthRow[] = Array.from({ length: 12 }, () => [30_000_000, 3_150_000, 0, 1_200_000]);
    const ann = calcAnnual(
      {
        ayear: 2026,
        aself: 12,
        adeps: 12,
        aother: 0,
        amed: 30_000_000,
        aedu: 30_000_000,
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

  // 13. Dependent Eligibility Checker (2026 income cap 3M vs 2025 1M)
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

  // 14. Rental 2026: 800M = 0; 1.2B = 70M (before 30% PIT cut) / 67M (after 30% PIT cut)
  {
    const r800 = calcOtherIncome({ category: 'rental', year: 2026, month: 6, value: 800_000_000, cost: 0, exempt: false });
    const r1200NoCut = calcOtherIncome({
      category: 'rental',
      year: 2026,
      month: 6,
      value: 1_200_000_000,
      cost: 0,
      exempt: false,
      applyPitReduction30: false,
    });
    const r1200Cut = calcOtherIncome({
      category: 'rental',
      year: 2026,
      month: 6,
      value: 1_200_000_000,
      cost: 0,
      exempt: false,
      applyPitReduction30: true,
    });
    results.push({
      id: 'OTHER-RENTAL-1B',
      group: 'Thu nhập khác',
      name: 'Cho thuê nhà 2026 (NĐ 141 & NĐ 398): 800tr → 0 ₫; 1,2 tỷ → 70tr (chưa giảm) / 67tr (giảm 30%)',
      expected: '800tr: 0 ₫ · 1,2 tỷ: 70tr / 67tr',
      actual: `800tr: ${(r800.totalTax ?? 0).toLocaleString('vi-VN')} ₫ · 1,2 tỷ: ${(r1200NoCut.totalTax ?? 0).toLocaleString('vi-VN')} ₫ / ${(r1200Cut.totalTax ?? 0).toLocaleString('vi-VN')} ₫`,
      passed:
        r800.totalTax === 0 &&
        r1200NoCut.vatTax === 60_000_000 &&
        r1200NoCut.pitTax === 10_000_000 &&
        r1200NoCut.totalTax === 70_000_000 &&
        r1200Cut.pitTax === 7_000_000 &&
        r1200Cut.totalTax === 67_000_000,
    });
  }

  // 15. Business household 2026: 900M exempt; 2B revenue w/ 30% cut; 5B mandatory profit (17%) w/ 30% cut; 12B (>10B no cut)
  {
    const h900 = calcOtherIncome({
      category: 'household',
      year: 2026,
      month: 3,
      value: 900_000_000,
      cost: 0,
      exempt: false,
      householdSector: 'distribution',
    });
    const h2bRev = calcOtherIncome({
      category: 'household',
      year: 2026,
      month: 3,
      value: 2_000_000_000,
      cost: 0,
      exempt: false,
      householdSector: 'distribution',
      householdMethod: 'revenue',
      applyPitReduction30: true,
    });
    const h5bProfit = calcOtherIncome({
      category: 'household',
      year: 2026,
      month: 3,
      value: 5_000_000_000,
      cost: 3_000_000_000,
      exempt: false,
      householdSector: 'service',
      householdMethod: 'revenue', // > 3B forces profit method
      applyPitReduction30: true,
    });
    const h12bNoCut = calcOtherIncome({
      category: 'household',
      year: 2026,
      month: 3,
      value: 12_000_000_000,
      cost: 10_000_000_000,
      exempt: false,
      householdSector: 'service',
      householdMethod: 'profit',
      applyPitReduction30: true, // > 10B -> must NOT apply 30% cut
    });
    results.push({
      id: 'OTHER-HOUSEHOLD-2026',
      group: 'Thu nhập khác',
      name: 'Hộ KD 2026: 900tr → 0 ₫; 2 tỷ (PP doanh thu) → 23,5tr; 5 tỷ (PP lợi nhuận 17%) → 488tr; 12 tỷ (>10 tỷ không giảm)',
      expected: '0 / 23,5tr / 488tr / 940tr',
      actual: `${((h900.totalTax ?? 0) / 1e6).toFixed(1)}tr / ${((h2bRev.totalTax ?? 0) / 1e6).toFixed(1)}tr / ${((h5bProfit.totalTax ?? 0) / 1e6).toFixed(0)}tr / ${((h12bNoCut.totalTax ?? 0) / 1e6).toFixed(0)}tr`,
      passed:
        h900.totalTax === 0 &&
        h2bRev.vatTax === 20_000_000 &&
        h2bRev.pitTax === 3_500_000 &&
        h2bRev.totalTax === 23_500_000 &&
        h5bProfit.vatTax === 250_000_000 &&
        h5bProfit.pitTax === 238_000_000 &&
        h12bNoCut.pitTax === 340_000_000 &&
        h12bNoCut.pitReduction === 0,
    });
  }

  // 16. New 07/2026 taxable assets: digitalAsset (0.1%), domainVn, carbonCredit, licensePlate (5% > 20M)
  {
    const dig = calcOtherIncome({ category: 'digitalAsset', year: 2026, month: 8, value: 500_000_000, cost: 0, exempt: false });
    const digOld = calcOtherIncome({ category: 'digitalAsset', year: 2026, month: 5, value: 500_000_000, cost: 0, exempt: false });
    const dom = calcOtherIncome({ category: 'domainVn', year: 2026, month: 8, value: 80_000_000, cost: 0, exempt: false });
    const carb = calcOtherIncome({ category: 'carbonCredit', year: 2026, month: 8, value: 50_000_000, cost: 0, exempt: false });
    const plate = calcOtherIncome({ category: 'licensePlate', year: 2026, month: 8, value: 120_000_000, cost: 0, exempt: false });
    results.push({
      id: 'OTHER-NEW-ASSETS-2026',
      group: 'Thu nhập khác',
      name: '4 nhóm tài sản mới từ 07/2026: Tài sản số (0,1%), Tên miền .vn / Carbon / Biển số (5% > 20tr)',
      expected: '500k (T5: chưa áp dụng) · 3tr · 1,5tr · 5tr',
      actual: `${(dig.totalTax ?? 0).toLocaleString('vi-VN')} ₫ (T5:${digOld.unsupported ? 'OK' : 'ERR'}) · ${(dom.totalTax ?? 0).toLocaleString('vi-VN')} ₫ · ${(carb.totalTax ?? 0).toLocaleString('vi-VN')} ₫ · ${(plate.totalTax ?? 0).toLocaleString('vi-VN')} ₫`,
      passed:
        dig.totalTax === 500_000 &&
        Boolean(digOld.unsupported) &&
        dom.totalTax === 3_000_000 &&
        carb.totalTax === 1_500_000 &&
        plate.totalTax === 5_000_000,
    });
  }

  // 17. Overtime legal cap: 100h/month in 2026 -> only 40h exempt, 60h taxed
  {
    const ot = calcOvertime({
      salary: 20_800_000, // 26 * 8 = 208h -> 100,000 VND/h
      days: 26,
      paidDays: 26,
      hoursPerDay: 8,
      hourlyOverride: 0,
      year: 2026,
      nightHours: 0,
      weekOt: 100,
      restOt: 0,
      holidayOt: 0,
      nightWeekOt: 0,
      nightWeekAfterDayOt: 0,
      nightRestOt: 0,
      nightHolidayOt: 0,
      eligibleExempt: true,
      useSpecialOtCap: false,
    });
    // 100h * 150% * 100k = 15,000,000 total OT. 40h exempt = 6,000,000; 60h excess taxed = 9,000,000.
    results.push({
      id: 'LABOR-OT-CAP-40H',
      group: 'Quyền lợi & NPT',
      name: 'Tăng ca 100 giờ/tháng (2026, trần 40 giờ): chỉ miễn thuế 40 giờ, 60 giờ vượt trần chịu thuế',
      expected: 'Miễn 6.000.000 ₫ (40h) · Chịu thuế 9.000.000 ₫ (60h)',
      actual: `Miễn ${ot.exemptPart.toLocaleString('vi-VN')} ₫ (${ot.withinLimitOtHours}h) · Chịu thuế ${ot.taxablePart.toLocaleString('vi-VN')} ₫ (${ot.excessOtHours}h)`,
      passed:
        ot.valid &&
        ot.withinLimitOtHours === 40 &&
        ot.excessOtHours === 60 &&
        ot.exemptPart === 6_000_000 &&
        ot.taxablePart === 9_000_000,
    });
  }

  // 18. Maternity 2nd child from 01/07/2026 (Luật Dân số 2025): Mother 7m, Father 10d
  {
    const mom2nd = calcMaternityBenefit({
      avgSalary6m: 15_000_000,
      monthsPaidLast12m: 12,
      babiesCount: 1,
      year: 2026,
      month: 8,
      birthType: 'normal',
      parentRole: 'mother',
      isSecondChild: true,
    });
    const dad2nd = calcMaternityBenefit({
      avgSalary6m: 24_000_000,
      monthsPaidLast12m: 12,
      babiesCount: 1,
      year: 2026,
      month: 8,
      birthType: 'normal',
      parentRole: 'father',
      isSecondChild: true,
    });
    const unemp = calcUnemploymentBenefit({ avgSalary6m: 15_000_000, monthsPaid: 36, region: 0, year: 2026, eligible: true });
    results.push({
      id: 'LABOR-MAT-2ND-CHILD',
      group: 'Quyền lợi & NPT',
      name: 'Thai sản con thứ 2 từ 07/2026 (Luật Dân số 2025): Mẹ 7 tháng, Cha 10 ngày (10tr) & TCTN 27tr',
      expected: 'Mẹ 7T (105tr) · Cha 10 ngày (10tr) · TCTN 27tr',
      actual: `Mẹ ${mom2nd.leaveMonths}T (${(mom2nd.maternityTotal / 1e6).toFixed(0)}tr) · Cha ${dad2nd.leaveWorkingDays}d (${(dad2nd.maternityTotal / 1e6).toFixed(0)}tr) · TCTN ${(unemp.totalBenefit / 1e6).toFixed(0)}tr`,
      passed:
        mom2nd.leaveMonths === 7 &&
        mom2nd.maternityTotal === 105_000_000 &&
        mom2nd.oneTimeGrant === 5_060_000 &&
        dad2nd.leaveWorkingDays === 10 &&
        dad2nd.maternityTotal === 10_000_000 &&
        unemp.totalBenefit === 27_000_000,
    });
  }

  // 19. Severance rounding (exact 6 odd months = 0.5 year) & minimum 12 months check
  {
    const sHalf = calcSeverance({
      avgSalary6m: 20_000_000,
      totalYearsWorked: 5.5,
      yearsWithUi: 2, // 3.5 uncovered -> exact 6 odd months = 3.5 years (NOT 4)
      reason: 'resignation_or_expiry',
    });
    const sUnder12m = calcSeverance({
      avgSalary6m: 20_000_000,
      totalYearsWorked: 0.8,
      yearsWithUi: 0,
      reason: 'resignation_or_expiry',
    });
    results.push({
      id: 'LABOR-SEVERANCE-ROUND',
      group: 'Quyền lợi & NPT',
      name: 'Trợ cấp thôi việc (NĐ 145/2020): Lẻ đúng 6 tháng tính 0,5 năm (3,5 năm = 35tr); dưới 12 tháng = 0 ₫',
      expected: '3,5 năm (35.000.000 ₫) · <12T: Không đủ ĐK (0 ₫)',
      actual: `${sHalf.eligibleYears} năm (${sHalf.allowance.toLocaleString('vi-VN')} ₫) · <12T: ${sUnder12m.eligible ? 'Đạt' : 'Không đủ ĐK'} (${sUnder12m.allowance.toLocaleString('vi-VN')} ₫)`,
      passed:
        sHalf.eligible &&
        sHalf.eligibleYears === 3.5 &&
        sHalf.allowance === 35_000_000 &&
        !sUnder12m.eligible &&
        sUnder12m.allowance === 0,
    });
  }

  // 20. Share link full-fidelity round-trip (advanced fields preserved)
  {
    const original = baseInput({
      year: 2027,
      month: 5,
      amount: 42_000_000,
      mealAllowance: 1_500_000,
      exempt: 2_000_000,
      housing: 5_000_000,
      racc: 0.25,
      customRacc: true,
    });
    const encoded = encodeSharePayload(original);
    const decoded = decodeSharePayload(encoded);
    const ok =
      decoded !== null &&
      decoded.year === 2027 &&
      decoded.month === 5 &&
      decoded.amount === 42_000_000 &&
      decoded.mealAllowance === 1_500_000 &&
      decoded.exempt === 2_000_000 &&
      decoded.housing === 5_000_000 &&
      decoded.racc === 0.25 &&
      decoded.customRacc === true;
    results.push({
      id: 'SHARE-FULL-ROUNDTRIP',
      group: 'Hồi quy 2025–2027',
      name: 'Liên kết chia sẻ (#hash): bảo toàn đầy đủ thông số nâng cao & năm 2027',
      expected: 'Khớp 100% các trường (năm 2027, tiền ăn, miễn thuế, tiền nhà, tỷ lệ BH)',
      actual: ok ? 'Khớp đầy đủ 100% trường' : 'Sai lệch khi giải mã',
      passed: ok,
    });
  }

  return results;
}
