import { getPolicy, type PolicyYear, type RegionIndex } from '../policies';
import { clamp, roundVnd } from './format';

export interface OvertimeInput {
  salary: number;
  days: number;
  paidDays: number;
  hoursPerDay: number;
  hourlyOverride: number;
  year: PolicyYear;
  nightHours: number;
  weekOt: number;
  restOt: number;
  holidayOt: number;
  nightWeekOt: number;
  nightWeekAfterDayOt: number;
  nightRestOt: number;
  nightHolidayOt: number;
  eligibleExempt: boolean;
}

export interface OvertimeResult {
  valid: boolean;
  errorMessage?: string;
  baseSalary: number;
  hourlyRate: number;
  totalOtHours: number;
  otPay: number;
  nightPay: number;
  extraTotal: number;
  exemptPart: number;
  taxablePart: number;
  grossTotal: number;
  warnings: string[];
}

export function calcOvertime(a: OvertimeInput): OvertimeResult {
  const days = Math.max(1, a.days || 26);
  const hours = Math.max(1, a.hoursPerDay || 8);
  const otH =
    a.weekOt +
    a.restOt +
    a.holidayOt +
    a.nightWeekOt +
    a.nightWeekAfterDayOt +
    a.nightRestOt +
    a.nightHolidayOt;

  if (a.paidDays > days) {
    return {
      valid: false,
      errorMessage: 'Ngày công được trả lương không thể vượt ngày công chuẩn.',
      baseSalary: 0,
      hourlyRate: 0,
      totalOtHours: otH,
      otPay: 0,
      nightPay: 0,
      extraTotal: 0,
      exemptPart: 0,
      taxablePart: 0,
      grossTotal: 0,
      warnings: [],
    };
  }
  if (otH + a.nightHours > 744 || a.nightHours > a.paidDays * hours) {
    return {
      valid: false,
      errorMessage: 'Tổng số giờ làm đêm / OT vượt quá giới hạn thực tế trong tháng.',
      baseSalary: 0,
      hourlyRate: 0,
      totalOtHours: otH,
      otPay: 0,
      nightPay: 0,
      extraTotal: 0,
      exemptPart: 0,
      taxablePart: 0,
      grossTotal: 0,
      warnings: [],
    };
  }

  const baseSalary = roundVnd((a.salary * a.paidDays) / days);
  const hourlyRate = a.hourlyOverride > 0 ? a.hourlyOverride : a.salary / (days * hours);
  const otPay = roundVnd(
    hourlyRate *
      (1.5 * a.weekOt +
        2.0 * a.restOt +
        3.0 * a.holidayOt +
        2.0 * a.nightWeekOt +
        2.1 * a.nightWeekAfterDayOt +
        2.7 * a.nightRestOt +
        3.9 * a.nightHolidayOt)
  );
  const nightPay = roundVnd(hourlyRate * 0.3 * a.nightHours);
  const extraTotal = otPay + nightPay;
  const exemptPart = a.eligibleExempt
    ? Math.max(0, a.year === 2026 ? extraTotal : extraTotal - roundVnd(hourlyRate * otH))
    : 0;
  const taxablePart = extraTotal - exemptPart;
  const grossTotal = baseSalary + extraTotal;

  const warnings: string[] = [];
  if (otH > 40) {
    warnings.push(`Tổng số giờ OT (${otH} giờ) vượt trần 40 giờ/tháng thông thường (kiểm tra ngoại lệ ngành nghề theo BLLĐ).`);
  }
  if (!a.eligibleExempt && extraTotal > 0) {
    warnings.push('Chưa xác nhận điều kiện miễn thuế: toàn bộ tiền OT/làm đêm được xếp vào khoản chịu thuế.');
  }

  return {
    valid: true,
    baseSalary,
    hourlyRate,
    totalOtHours: otH,
    otPay,
    nightPay,
    extraTotal,
    exemptPart,
    taxablePart,
    grossTotal,
    warnings,
  };
}

export interface UnemploymentInput {
  avgSalary6m: number;
  monthsPaid: number;
  region: RegionIndex;
  year: PolicyYear;
  eligible: boolean;
}

export interface UnemploymentResult {
  year: PolicyYear;
  minWage: number;
  cap: number;
  paidMonths: number;
  durationMonths: number;
  monthlyBenefit: number;
  totalBenefit: number;
  capped: boolean;
  warnings: string[];
}

export function calcUnemploymentBenefit(input: UnemploymentInput): UnemploymentResult {
  const policy = getPolicy(input.year, 12, input.region);
  const cap = policy.minWage * 5;
  const paidMonths = clamp(Math.floor(Number(input.monthsPaid) || 0), 0, 600);
  const rawDuration =
    paidMonths < 12 ? 0 : Math.min(12, 3 + Math.floor(Math.max(0, paidMonths - 36) / 12));
  const durationMonths = input.eligible ? rawDuration : 0;
  const monthlyBenefit =
    input.eligible && durationMonths > 0
      ? Math.min(cap, roundVnd(Math.max(0, input.avgSalary6m) * 0.6))
      : 0;
  const totalBenefit = monthlyBenefit * durationMonths;
  const capped = input.eligible && monthlyBenefit > 0 && monthlyBenefit === cap;

  const warnings: string[] = [];
  if (paidMonths < 12) warnings.push('Chưa đủ tối thiểu 12 tháng đóng BHTN trong cửa sổ quy định.');
  if (input.eligible && rawDuration >= 12) warnings.push('Thời gian hưởng đã đạt mức trần tối đa 12 tháng.');
  if (capped) warnings.push('Mức hưởng hàng tháng bị giới hạn bởi trần 5 lần lương tối thiểu vùng.');
  if (!input.eligible) warnings.push('Cần xác nhận đủ điều kiện Điều 38 Luật Việc làm 2025 để ước tính mức hưởng.');

  return {
    year: policy.year,
    minWage: policy.minWage,
    cap,
    paidMonths,
    durationMonths,
    monthlyBenefit,
    totalBenefit,
    capped,
    warnings,
  };
}

export interface MaternityInput {
  avgSalary6m: number;
  monthsPaidLast12m: number;
  babiesCount: number;
  year: PolicyYear;
  month: number;
  birthType: 'normal' | 'csection_or_twins';
}

export interface MaternityResult {
  eligible: boolean;
  leaveMonths: number;
  monthlyBenefit: number;
  maternityTotal: number;
  oneTimeGrant: number;
  recoveryGrant: number;
  grandTotal: number;
  refLevel: number;
  note: string;
}

export function calcMaternityBenefit(input: MaternityInput): MaternityResult {
  const policy = getPolicy(input.year, input.month, 0);
  const babies = clamp(Math.floor(Number(input.babiesCount) || 1), 1, 5);
  const eligible = input.monthsPaidLast12m >= 6;
  const leaveMonths = 6 + Math.max(0, babies - 1);
  const monthlyBenefit = eligible ? roundVnd(Math.max(0, input.avgSalary6m)) : 0;
  const maternityTotal = monthlyBenefit * leaveMonths;
  const oneTimeGrant = eligible ? roundVnd(policy.ref * 2 * babies) : 0;
  const recoveryDays = babies >= 2 ? 10 : input.birthType === 'csection_or_twins' ? 7 : 5;
  const recoveryGrant = eligible ? roundVnd(policy.ref * 0.3 * recoveryDays) : 0;
  const grandTotal = maternityTotal + oneTimeGrant + recoveryGrant;

  return {
    eligible,
    leaveMonths: eligible ? leaveMonths : 0,
    monthlyBenefit,
    maternityTotal,
    oneTimeGrant,
    recoveryGrant,
    grandTotal,
    refLevel: policy.ref,
    note: eligible
      ? `Đủ điều kiện đóng BHXH ≥ 6 tháng trong 12 tháng trước sinh. Nghỉ thai sản ${leaveMonths} tháng (100% bình quân 6 tháng), trợ cấp một lần ${2 * babies}× mức tham chiếu (${policy.ref.toLocaleString('vi-VN')} ₫), và dưỡng sức sau sinh ước tính ${recoveryDays} ngày (30% mức tham chiếu/ngày).`
      : 'Chưa đủ 6 tháng đóng BHXH trong 12 tháng trước khi sinh (trừ trường hợp dưỡng thai theo chỉ định y tế chỉ cần ≥ 3 tháng nếu đã đóng ≥ 12 tháng).',
  };
}

export interface SeveranceInput {
  avgSalary6m: number;
  totalYearsWorked: number;
  yearsWithUi: number;
  reason: 'resignation_or_expiry' | 'restructure_redundancy';
}

export interface SeveranceResult {
  eligibleYears: number;
  ratePerYear: number;
  allowance: number;
  minimumApplied: boolean;
  note: string;
}

export function calcSeverance(input: SeveranceInput): SeveranceResult {
  const rawUncovered = Math.max(0, input.totalYearsWorked - input.yearsWithUi);
  // Làm tròn theo nguyên tắc BLLĐ: lẻ từ 1 đến dưới 6 tháng tính 0,5 năm; từ 6 tháng trở lên tính 1 năm
  const whole = Math.floor(rawUncovered);
  const frac = rawUncovered - whole;
  const eligibleYears = frac === 0 ? whole : frac < 0.5 ? whole + 0.5 : whole + 1;

  const ratePerYear = input.reason === 'restructure_redundancy' ? 1.0 : 0.5;
  let allowance = roundVnd(Math.max(0, input.avgSalary6m) * ratePerYear * eligibleYears);
  let minimumApplied = false;

  if (input.reason === 'restructure_redundancy' && input.totalYearsWorked >= 1) {
    const minTwoMonths = roundVnd(Math.max(0, input.avgSalary6m) * 2);
    if (allowance < minTwoMonths) {
      allowance = minTwoMonths;
      minimumApplied = true;
    }
  }

  return {
    eligibleYears,
    ratePerYear,
    allowance,
    minimumApplied,
    note:
      input.reason === 'restructure_redundancy'
        ? 'Trợ cấp mất việc làm (Điều 47 BLLĐ): mỗi năm không đóng BHTN hưởng 1 tháng lương, nhưng tối thiểu bằng 2 tháng tiền lương (nếu làm việc thường xuyên từ đủ 12 tháng trở lên). Miễn thuế TNCN trong mức quy định.'
        : 'Trợ cấp thôi việc (Điều 46 BLLĐ): mỗi năm làm việc thực tế chưa tham gia BHTN hưởng 0,5 tháng tiền lương bình quân 6 tháng liền kề. Miễn thuế TNCN trong mức quy định.',
  };
}

export interface LeaveSalaryInput {
  monthlySalary: number;
  standardDays: number;
  unusedLeaveDays: number;
}

export interface LeaveSalaryResult {
  dailyRate: number;
  totalPay: number;
}

export function calcLeaveSalary(input: LeaveSalaryInput): LeaveSalaryResult {
  const days = Math.max(1, input.standardDays || 26);
  const dailyRate = roundVnd(Math.max(0, input.monthlySalary) / days);
  const totalPay = roundVnd((Math.max(0, input.monthlySalary) / days) * Math.max(0, input.unusedLeaveDays));
  return { dailyRate, totalPay };
}

export interface PensionInput {
  avgAdjustedSalary: number;
  yearsPaid: number;
  gender: 'male' | 'female';
  earlyRetireYears: number;
}

export interface PensionResult {
  eligible: boolean;
  baseRatePct: number;
  penaltyPct: number;
  finalRatePct: number;
  monthlyPension: number;
  note: string;
}

export function calcPensionEstimate(input: PensionInput): PensionResult {
  const years = Math.max(0, input.yearsPaid);
  // Luật BHXH 41/2024 (hiệu lực 01/07/2025): điều kiện tối thiểu giảm từ 20 năm xuống 15 năm!
  const eligible = years >= 15;
  let baseRatePct = 0;

  if (eligible) {
    if (input.gender === 'female') {
      baseRatePct = Math.min(75, 45 + Math.max(0, years - 15) * 2);
    } else {
      if (years < 20) {
        // Luật BHXH 2024: Nam đóng từ 15 đến dưới 20 năm: 15 năm = 40%, mỗi năm thêm +1%
        baseRatePct = 40 + (years - 15) * 1;
      } else {
        baseRatePct = Math.min(75, 45 + (years - 20) * 2);
      }
    }
  }

  const penaltyPct = Math.max(0, input.earlyRetireYears) * 2;
  const finalRatePct = eligible ? Math.max(0, baseRatePct - penaltyPct) : 0;
  const monthlyPension = eligible ? roundVnd((Math.max(0, input.avgAdjustedSalary) * finalRatePct) / 100) : 0;

  return {
    eligible,
    baseRatePct,
    penaltyPct,
    finalRatePct,
    monthlyPension,
    note: eligible
      ? 'Theo Luật BHXH 41/2024/QH15 (từ 01/07/2025), điều kiện tối thiểu hưởng lương hưu là 15 năm đóng BHXH. Mỗi năm nghỉ hưu sớm trước tuổi quy định giảm 2% tỷ lệ hưởng.'
      : 'Cần tối thiểu 15 năm đóng BHXH bắt buộc (theo Luật BHXH 41/2024) để đủ điều kiện hưởng lương hưu hằng tháng.',
  };
}
