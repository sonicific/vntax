import { getPolicy, type PolicyYear, type RegionIndex } from '../policies';
import { clamp, fmtMoney, roundVnd } from './format';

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
  useSpecialOtCap?: boolean; // true = trần 60 giờ/tháng cho ngành nghề đặc thù; false = trần 40 giờ/tháng chuẩn BLLĐ
}

export interface OvertimeResult {
  valid: boolean;
  errorMessage?: string;
  baseSalary: number;
  hourlyRate: number;
  totalOtHours: number;
  monthlyOtCap: number;
  withinLimitOtHours: number;
  excessOtHours: number;
  otPay: number;
  nightPay: number;
  extraTotal: number;
  exemptPart: number;
  taxablePart: number;
  grossTotal: number;
  warnings: string[];
}

export function calcOvertime(a: OvertimeInput): OvertimeResult {
  const policy = getPolicy(a.year, 12, 0);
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

  const monthlyOtCap = a.useSpecialOtCap ? policy.monthlyOtCapSpecial : policy.monthlyOtCapStandard;

  if (a.paidDays > days) {
    return {
      valid: false,
      errorMessage: 'Ngày công được trả lương không thể vượt ngày công chuẩn.',
      baseSalary: 0,
      hourlyRate: 0,
      totalOtHours: otH,
      monthlyOtCap,
      withinLimitOtHours: 0,
      excessOtHours: 0,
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
      monthlyOtCap,
      withinLimitOtHours: 0,
      excessOtHours: 0,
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

  // Phần giờ làm thêm vượt trần luật lao động (40h chuẩn / 60h đặc thù) KHÔNG được miễn thuế TNCN!
  const withinLimitOtHours = Math.min(otH, monthlyOtCap);
  const excessOtHours = Math.max(0, otH - monthlyOtCap);
  const withinRatio = otH > 0 ? withinLimitOtHours / otH : 1;

  let exemptOt = 0;
  if (a.eligibleExempt && otH > 0) {
    if (policy.fullOtExemptInLimit) {
      // Từ 2026 (Luật 109/2025 & NĐ 253/2026): miễn toàn bộ tiền lương OT trong giới hạn BLLĐ
      exemptOt = roundVnd(otPay * withinRatio);
    } else {
      // Kỳ 2025: chỉ miễn phần tiền trả cao hơn so với giờ bình thường trong giới hạn BLLĐ
      const otDifferential = Math.max(0, otPay - roundVnd(hourlyRate * otH));
      exemptOt = roundVnd(otDifferential * withinRatio);
    }
  }
  const exemptNight = a.eligibleExempt ? nightPay : 0;
  const exemptPart = Math.min(extraTotal, exemptOt + exemptNight);
  const taxablePart = extraTotal - exemptPart;
  const grossTotal = baseSalary + extraTotal;

  const warnings: string[] = [];
  if (excessOtHours > 0) {
    warnings.push(
      `Tổng số giờ OT (${otH} giờ) vượt giới hạn ${monthlyOtCap} giờ/tháng theo Bộ luật Lao động: chỉ ${withinLimitOtHours} giờ trong hạn mức được xét miễn thuế; phần lương ứng với ${excessOtHours} giờ vượt trần (${fmtMoney(otPay - exemptOt)}) phải chịu thuế TNCN. Đồng thời kiểm tra trần năm (200 giờ chuẩn / 300 giờ đặc thù).`
    );
  }
  if (!a.eligibleExempt && extraTotal > 0) {
    warnings.push('Chưa xác nhận điều kiện miễn thuế: toàn bộ tiền OT/làm đêm được xếp vào khoản chịu thuế.');
  }

  return {
    valid: true,
    baseSalary,
    hourlyRate,
    totalOtHours: otH,
    monthlyOtCap,
    withinLimitOtHours,
    excessOtHours,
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
  parentRole?: 'mother' | 'father';
  isSecondChild?: boolean; // Luật Dân số 2025 (từ 01/07/2026): sinh con thứ hai (đang có 1 con đẻ còn sống) -> mẹ 7 tháng, cha 10 ngày
  motherNotEligible?: boolean; // Chỉ áp dụng cho cha: mẹ không đủ ĐK hưởng BHXH thì cha nhận trợ cấp 1 lần 2× mức tham chiếu
}

export interface MaternityResult {
  eligible: boolean;
  parentRole: 'mother' | 'father';
  leaveMonths: number;
  leaveWorkingDays: number;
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
  const role = input.parentRole ?? 'mother';
  const babies = clamp(Math.floor(Number(input.babiesCount) || 1), 1, 5);
  const isSecondChildActive = Boolean(input.isSecondChild) && policy.secondChildMaternityActive;

  if (role === 'father') {
    const eligible = input.monthsPaidLast12m >= 1;
    let leaveWorkingDays = 5;
    if (babies >= 2) {
      leaveWorkingDays =
        input.birthType === 'csection_or_twins'
          ? 14 + Math.max(0, babies - 2) * 3
          : 10 + Math.max(0, babies - 2) * 3;
    } else if (isSecondChildActive) {
      // Luật Dân số 2025 (từ 01/07/2026): vợ sinh con thứ hai -> chồng nghỉ 10 ngày làm việc
      leaveWorkingDays = 10;
    } else if (input.birthType === 'csection_or_twins') {
      leaveWorkingDays = 7;
    }

    const monthlyBenefit = eligible ? roundVnd(Math.max(0, input.avgSalary6m)) : 0;
    // Luật BHXH 41/2024: mức hưởng 1 ngày = mức hưởng 1 tháng / 24
    const maternityTotal = eligible ? roundVnd((monthlyBenefit / 24) * leaveWorkingDays) : 0;
    const oneTimeGrant =
      eligible && input.motherNotEligible ? roundVnd(policy.ref * 2 * babies) : 0;
    const grandTotal = maternityTotal + oneTimeGrant;

    return {
      eligible,
      parentRole: 'father',
      leaveMonths: 0,
      leaveWorkingDays: eligible ? leaveWorkingDays : 0,
      monthlyBenefit,
      maternityTotal,
      oneTimeGrant,
      recoveryGrant: 0,
      grandTotal,
      refLevel: policy.ref,
      note: eligible
        ? `Lao động nam đang đóng BHXH bắt buộc được nghỉ ${leaveWorkingDays} ngày làm việc${isSecondChildActive ? ' (đã áp dụng chính sách sinh con thứ hai từ 01/07/2026 theo Luật Dân số 2025)' : ''}. Tiền chế độ = (BQ lương BHXH / 24) × ${leaveWorkingDays} ngày.${input.motherNotEligible ? ` Cộng trợ cấp 1 lần ${2 * babies}× mức tham chiếu (${fmtMoney(policy.ref)}) do mẹ không đủ ĐK hưởng BHXH.` : ''}`
        : 'Lao động nam cần đang đóng BHXH bắt buộc tại thời điểm vợ sinh con để được hưởng chế độ thai sản.',
    };
  }

  const eligible = input.monthsPaidLast12m >= 6;
  const baseMonths = isSecondChildActive ? 7 : 6;
  const leaveMonths = baseMonths + Math.max(0, babies - 1);
  const monthlyBenefit = eligible ? roundVnd(Math.max(0, input.avgSalary6m)) : 0;
  const maternityTotal = monthlyBenefit * leaveMonths;
  const oneTimeGrant = eligible ? roundVnd(policy.ref * 2 * babies) : 0;
  const recoveryDays = babies >= 2 ? 10 : input.birthType === 'csection_or_twins' ? 7 : 5;
  const recoveryGrant = eligible ? roundVnd(policy.ref * 0.3 * recoveryDays) : 0;
  const grandTotal = maternityTotal + oneTimeGrant + recoveryGrant;

  return {
    eligible,
    parentRole: 'mother',
    leaveMonths: eligible ? leaveMonths : 0,
    leaveWorkingDays: 0,
    monthlyBenefit,
    maternityTotal,
    oneTimeGrant,
    recoveryGrant,
    grandTotal,
    refLevel: policy.ref,
    note: eligible
      ? `Đủ điều kiện đóng BHXH ≥ 6 tháng trong 12 tháng trước sinh. Nghỉ thai sản ${leaveMonths} tháng${isSecondChildActive ? ' (7 tháng khi sinh con thứ hai từ 01/07/2026 theo Luật Dân số 2025)' : ''}, trợ cấp một lần ${2 * babies}× mức tham chiếu (${fmtMoney(policy.ref)}), và dưỡng sức sau sinh ước tính ${recoveryDays} ngày (30% mức tham chiếu/ngày).`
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
  eligible: boolean;
  eligibleYears: number;
  ratePerYear: number;
  allowance: number;
  minimumApplied: boolean;
  note: string;
}

export function calcSeverance(input: SeveranceInput): SeveranceResult {
  const totalYears = Math.max(0, Number(input.totalYearsWorked) || 0);
  const yearsWithUi = Math.max(0, Number(input.yearsWithUi) || 0);
  const ratePerYear = input.reason === 'restructure_redundancy' ? 1.0 : 0.5;

  // Điều 46 & Điều 47 BLLĐ 2019: phải làm việc thường xuyên từ đủ 12 tháng trở lên mới được hưởng trợ cấp
  if (totalYears < 1) {
    return {
      eligible: false,
      eligibleYears: 0,
      ratePerYear,
      allowance: 0,
      minimumApplied: false,
      note: 'Chưa đủ điều kiện hưởng trợ cấp: theo Điều 46–47 Bộ luật Lao động 2019, người lao động phải làm việc thường xuyên cho người sử dụng lao động từ đủ 12 tháng trở lên.',
    };
  }

  const rawUncovered = Math.max(0, totalYears - yearsWithUi);
  // Điểm c Khoản 3 Điều 8 NĐ 145/2020/NĐ-CP: tháng lẻ ít hơn HOẶC BẰNG 6 tháng tính 0,5 năm; trên 6 tháng tính 1 năm
  const whole = Math.floor(rawUncovered);
  const frac = Number((rawUncovered - whole).toFixed(6));
  const eligibleYears = frac === 0 ? whole : frac <= 0.5 ? whole + 0.5 : whole + 1;

  let allowance = roundVnd(Math.max(0, input.avgSalary6m) * ratePerYear * eligibleYears);
  let minimumApplied = false;

  if (input.reason === 'restructure_redundancy') {
    const minTwoMonths = roundVnd(Math.max(0, input.avgSalary6m) * 2);
    if (allowance < minTwoMonths) {
      allowance = minTwoMonths;
      minimumApplied = true;
    }
  }

  return {
    eligible: true,
    eligibleYears,
    ratePerYear,
    allowance,
    minimumApplied,
    note:
      input.reason === 'restructure_redundancy'
        ? 'Trợ cấp mất việc làm (Điều 47 BLLĐ & Điều 8 NĐ 145/2020): mỗi năm chưa đóng BHTN hưởng 1 tháng lương (tháng lẻ ≤ 6 tháng = 0,5 năm; > 6 tháng = 1 năm), tối thiểu bằng 2 tháng tiền lương. Miễn thuế TNCN trong mức quy định.'
        : 'Trợ cấp thôi việc (Điều 46 BLLĐ & Điều 8 NĐ 145/2020): mỗi năm làm việc thực tế chưa tham gia BHTN hưởng 0,5 tháng lương bình quân 6 tháng liền kề (tháng lẻ ≤ 6 tháng = 0,5 năm; > 6 tháng = 1 năm). Miễn thuế TNCN trong mức quy định.',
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
  // Luật BHXH 41/2024 (hiệu lực 01/07/2025): điều kiện tối thiểu giảm từ 20 năm xuống 15 năm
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
      ? 'Theo Luật BHXH 41/2024/QH15 (từ 01/07/2025), điều kiện tối thiểu hưởng lương hưu là 15 năm đóng BHXH. Từ 01/03/2027 (Luật sửa đổi BHXH 53/2026/QH16), bỏ giới hạn 12 tháng ủy quyền nhận lương hưu và chuyển tháng lẻ trước tuổi hưu sang giai đoạn sau để tính trợ cấp 1 lần.'
      : 'Cần tối thiểu 15 năm đóng BHXH bắt buộc (theo Luật BHXH 41/2024) để đủ điều kiện hưởng lương hưu hằng tháng.',
  };
}
