import { ENGINE_VERSION, getPolicy } from '../policies';
import { clamp, fmtMoney, fmtNumber, MAX_MONEY, roundVnd } from './format';
import { calcInsurance, INSURANCE_RATE_FIELDS } from './insurance';
import { calcProgressiveBands, settleBands } from './pit';
import type { AuditStep, SalaryInput, SalaryResult, SolveStatus } from './types';

export const SOLVE_STATUS_META: Record<SolveStatus, { label: string; tone: 'ok' | 'warn' | 'bad' }> = {
  EXACT: { label: 'Chính xác', tone: 'ok' },
  APPROXIMATE: { label: 'Xấp xỉ do làm tròn', tone: 'warn' },
  MULTIPLE_SOLUTIONS: { label: 'Nhiều nghiệm (chọn mức thấp nhất)', tone: 'ok' },
  UNREACHABLE: { label: 'Không có nghiệm chính xác', tone: 'bad' },
  INVALID_INPUT: { label: 'Dữ liệu không hợp lệ', tone: 'bad' },
  OUT_OF_RANGE: { label: 'Vượt phạm vi giải', tone: 'bad' },
};

export function isSolveAcceptable(status: SolveStatus): boolean {
  return status !== 'INVALID_INPUT' && status !== 'OUT_OF_RANGE';
}

function buildAuditTrail(
  s: SalaryInput,
  res: Omit<SalaryResult, 'auditTrail' | 'warnings' | 'calculationId'>
): AuditStep[] {
  const {
    policy,
    insurance,
    gross,
    mealAllowance,
    mealExempt,
    mealTaxable,
    cash,
    houseTax,
    taxable,
    family,
    pen,
    extraIns,
    otherDeduct,
    taxableBase,
    bands,
    tax,
    cut,
    net,
  } = res;
  const activeBands = bands.filter((b) => b.portion > 0);
  const bandSummary =
    s.regime === 'long'
      ? activeBands.length
        ? activeBands
            .map((b) => `Bậc ${b.index} (${b.rate * 100}%): ${fmtNumber(b.portion)} × ${b.rate * 100}% = ${fmtMoney(b.tax)}`)
            .join('; ')
        : 'Thu nhập tính thuế = 0 ₫ → chưa phát sinh thuế TNCN'
      : s.regime === 'foreign'
        ? `Thu nhập chịu thuế ${fmtMoney(taxable)} × 20% = ${fmtMoney(tax)}`
        : tax > 0
          ? `Khấu trừ 10% tại nguồn: ${fmtMoney(taxable)} × 10% = ${fmtMoney(tax)}`
          : s.commit
            ? 'Đã lập cam kết hợp lệ tạm không khấu trừ 10%'
            : `Thu nhập dưới ngưỡng ${fmtMoney(policy.threshold)}/lần chi trả → không khấu trừ 10%`;

  const step1Details: string[] = [];
  if (mealAllowance > 0) {
    step1Details.push(
      `Tiền ăn giữa ca ${fmtMoney(mealAllowance)}: miễn thuế ${fmtMoney(mealExempt)} (trần ${fmtMoney(policy.mealAllowanceExempt)}), chịu thuế phần vượt ${fmtMoney(mealTaxable)}.`
    );
  }
  if (s.housing > 0) {
    step1Details.push(
      `Tiền nhà DN trả thay ${fmtMoney(s.housing)} bị giới hạn tính thuế tối đa 15% tổng TNCT chưa gồm tiền nhà = ${fmtMoney(houseTax)}.`
    );
  }
  if (step1Details.length === 0) {
    step1Details.push('Không bao gồm các khoản miễn thuế hợp lệ.');
  }

  return [
    {
      step: 1,
      title: 'Tổng thu nhập chịu thuế',
      formula: `Gross (${fmtNumber(gross)}) + PC thường xuyên (${fmtNumber(s.regAllow)}) + Thưởng (${fmtNumber(s.bonus)}) + PC chịu thuế (${fmtNumber(s.allow)})${mealTaxable > 0 ? ` + Tiền ăn vượt trần (${fmtNumber(mealTaxable)})` : ''} + Hiện vật (${fmtNumber(s.benefit)}) + Tiền nhà chịu thuế (${fmtNumber(houseTax)})`,
      value: fmtMoney(taxable),
      detail: step1Details.join(' '),
      legalRef: policy.year >= 2026 ? 'Điều 46 NĐ 253/2026/NĐ-CP' : 'Điều 2 TT 111/2013/TT-BTC',
    },
    {
      step: 2,
      title: 'Bảo hiểm bắt buộc được trừ',
      formula: `BHXH (${fmtNumber(insurance.esi)}) + BHYT (${fmtNumber(insurance.ehi)}) + BHTN (${fmtNumber(insurance.eui)})`,
      value: fmtMoney(s.regime === 'long' ? insurance.empTotal : 0),
      detail: `Căn cứ đóng BH: ${fmtMoney(insurance.base)} · Trần BHXH/BHYT: ${fmtMoney(insurance.ref * 20)} · Trần BHTN: ${fmtMoney(insurance.minWage * 20)}.`,
      legalRef:
        policy.year === 2027
          ? `Luật BHXH 41/2024 · NĐ 399/2026${policy.month >= 2 ? ' · NĐ 424/2026 (TNLĐ 0,3%)' : ''}`
          : policy.late
            ? 'Luật BHXH 41/2024 · Trần H2/2026 50,6tr'
            : 'Luật BHXH 41/2024 · NĐ 293/2025',
    },
    {
      step: 3,
      title: 'Giảm trừ gia cảnh & khoản giảm trừ khác',
      formula: `Gia cảnh (${fmtNumber(family)}) + Hưu trí/Nhân thọ (${fmtNumber(pen)}) + BH bổ sung (${fmtNumber(extraIns)}) + Từ thiện & khác (${fmtNumber(otherDeduct - extraIns)})`,
      value: fmtMoney(family + pen + otherDeduct),
      detail:
        s.regime === 'long'
          ? `Bản thân: ${s.self ? fmtMoney(policy.selfDeduction) : '0 ₫'} · ${s.deps} NPT × ${fmtMoney(policy.dependentDeduction)} = ${fmtMoney(s.deps * policy.dependentDeduction)}.`
          : 'Đối tượng không áp dụng giảm trừ gia cảnh theo biểu lũy tiến.',
      legalRef: policy.year >= 2026 ? 'Luật 109/2025/QH15 · TT 87/2026' : 'NQ 954/2020/UBTVQH14',
    },
    {
      step: 4,
      title: 'Thu nhập tính thuế (TNTT)',
      formula:
        s.regime === 'long'
          ? `max(0, ${fmtNumber(taxable)} − ${fmtNumber(insurance.empTotal)} − ${fmtNumber(family + pen + otherDeduct)})`
          : `Bằng thu nhập chịu thuế = ${fmtNumber(taxable)}`,
      value: fmtMoney(taxableBase),
      detail: 'Cơ sở áp trực tiếp vào biểu thuế tương ứng.',
      legalRef: policy.year >= 2026 ? 'Điều 46 NĐ 253/2026/NĐ-CP' : 'Điều 7 TT 111/2013/TT-BTC',
    },
    {
      step: 5,
      title: 'Biểu thuế áp dụng',
      formula:
        s.regime === 'long'
          ? `Lũy tiến từng phần ${policy.bands.length} bậc (${policy.policyVersion})`
          : s.regime === 'foreign'
            ? 'Thuế suất toàn phần 20% (không cư trú)'
            : `Khấu trừ tại nguồn 10% (ngưỡng ${fmtMoney(policy.threshold)}/lần)`,
      value: s.regime === 'long' ? `${policy.bands.length} bậc (${policy.year})` : s.regime === 'foreign' ? '20%' : '10%',
      detail: policy.legalSummary,
      legalRef: policy.year >= 2026 ? 'Luật 109/2025/QH15 · Điều 50 NĐ 253/2026' : 'Luật Thuế TNCN · TT 111/2013',
    },
    {
      step: 6,
      title: 'Chi tiết thuế TNCN từng bậc',
      formula: bandSummary,
      value: fmtMoney(tax),
      detail: 'Mỗi bậc chỉ đánh thuế trên phần thu nhập nằm trong khoảng của bậc đó, không nhân toàn bộ thu nhập với bậc cao nhất.',
      legalRef: policy.year >= 2026 ? 'Biểu thuế 5 bậc Luật 109/2025' : 'Biểu thuế 7 bậc kỳ 2025',
    },
    {
      step: 7,
      title: 'Thực nhận tiền mặt (Net)',
      formula: `Tổng tiền mặt (${fmtNumber(cash)}) − BH NLĐ (${fmtNumber(insurance.empTotal)}) − Thuế TNCN (${fmtNumber(tax)}) − Khấu trừ khác (${fmtNumber(cut)})`,
      value: fmtMoney(net),
      detail: `Tổng chi phí phía doanh nghiệp: ${fmtMoney(res.cost)} (bao gồm ${fmtMoney(insurance.erTotal)} BH + KPCĐ phía DN; TNLĐ-BNN ${insurance.effectiveRaccRate}%).`,
      legalRef: `Engine v${ENGINE_VERSION} · ${policy.policyVersion}`,
    },
  ];
}

function buildWarnings(
  s: SalaryInput,
  res: Omit<SalaryResult, 'auditTrail' | 'warnings' | 'calculationId'>
): string[] {
  const { policy, insurance, pen, net, solveStatus, solveMessage, mealAllowance, mealTaxable, mealExempt } = res;
  const warns: string[] = [];

  if (s.mode === 'net' && solveMessage && solveStatus !== 'EXACT') {
    warns.push(solveMessage);
  }
  if (policy.refNote) {
    warns.push(policy.refNote);
  }
  if (s.year === 2027 && s.month >= 2 && s.acc && !s.customRacc && insurance.effectiveRaccRate === 0.3) {
    warns.push('Từ 01/02/2027 đến 31/12/2027: quỹ TNLĐ-BNN phía doanh nghiệp tự động giảm từ 0,5% xuống 0,3% theo NĐ 424/2026/NĐ-CP.');
  }
  if (mealAllowance > 0 && mealTaxable > 0) {
    warns.push(
      `Tiền ăn giữa ca ${fmtMoney(mealAllowance)} vượt trần miễn thuế (${fmtMoney(policy.mealAllowanceExempt)}/tháng): miễn ${fmtMoney(mealExempt)}, tính thuế ${fmtMoney(mealTaxable)}.`
    );
  }
  if (s.baseMode !== 'none' && insurance.base < insurance.minWage && (s.si || s.hi || s.ui)) {
    warns.push(
      `Căn cứ đóng BH (${fmtMoney(insurance.base)}) thấp hơn lương tối thiểu vùng (${fmtMoney(insurance.minWage)}): kiểm tra lại nếu làm việc đủ thời giờ chuẩn.`
    );
  }
  if (s.regime === 'short') {
    warns.push(
      `Khấu trừ 10% là tạm khấu trừ tại nguồn (ngưỡng ${fmtMoney(policy.threshold)}/lần chi trả), giả định toàn bộ thu nhập khai báo là một lần trả.`
    );
  }
  if (s.regime === 'foreign') {
    warns.push(
      'Cá nhân không cư trú chịu thuế 20% toàn phần, không giảm trừ gia cảnh; cần kiểm tra diện BHTN theo quốc tịch.'
    );
  }
  if (s.year === 2025 && s.pension > 0 && s.regime === 'long') {
    warns.push('Kỳ 2025 chỉ giảm trừ hưu trí tự nguyện đủ điều kiện tối đa 1 triệu/tháng.');
  }
  if (s.pension > pen && s.regime === 'long') {
    warns.push(`Khoản hưu trí/nhân thọ vượt trần giảm trừ (${fmtMoney(policy.pensionCap)}/tháng).`);
  }
  if (s.year === 2025 && s.voluntary > 0) {
    warns.push('BHXH/BHYT tự nguyện bổ sung chỉ tự động áp dụng từ kỳ 2026.');
  }
  if (s.housing > 0) {
    warns.push(
      `Tiền nhà DN trả thay chịu thuế tối đa 15% thu nhập chịu thuế chưa gồm tiền nhà (${fmtMoney(res.houseTax)}); chi phí DN vẫn tính theo số thực trả (${fmtMoney(s.housing)}).`
    );
  }
  if (net < 0) {
    warns.push('Net âm: tổng các khoản trừ vượt tổng tiền mặt; kiểm tra lại số liệu nhập.');
  }
  if (
    s.customRef > 0 ||
    s.customMin > 0 ||
    Boolean(s.customRacc) ||
    INSURANCE_RATE_FIELDS.some((f) => f.key !== 'racc' && s[f.key] !== f.defaultVal)
  ) {
    warns.push('Đang sử dụng tỷ lệ hoặc trần đóng BH tùy chỉnh; hãy xác nhận căn cứ thực tế.');
  }
  if (s.year === 2026 && s.month < 7) {
    warns.push('Tháng 1–6/2026 dùng biểu thuế 5 bậc 2026, trần BHXH/BHYT 46,8 triệu và trần tiền ăn 730.000 ₫ (từ 07/2026 lần lượt lên 50,6 triệu và 1,2 triệu).');
  }
  if (warns.length === 0) {
    warns.push('Số liệu ước tính theo thông số đã xác nhận; phân loại đúng khoản miễn thuế và lợi ích hiện vật.');
  }

  return [...new Set(warns)];
}

export function calcSalary(
  s: SalaryInput,
  grossInput: number,
  options: { round?: boolean; solveStatus?: SolveStatus; solveMessage?: string; targetNet?: number } = {}
): SalaryResult {
  const round = options.round ?? true;
  const rnd = round ? roundVnd : (v: number) => v;
  const pos = (v: number) => Math.max(0, Number(v) || 0);

  const gross = pos(grossInput);
  const policy = getPolicy(s.year, s.month, s.region);
  const insurance = calcInsurance(s, gross, policy, round);

  const regAllow = pos(s.regAllow);
  const bonus = pos(s.bonus);
  const allow = pos(s.allow);
  const mealAllowance = pos(s.mealAllowance);
  const mealExempt = Math.min(mealAllowance, policy.mealAllowanceExempt);
  const mealTaxable = Math.max(0, mealAllowance - mealExempt);
  const exempt = pos(s.exempt);
  const benefit = pos(s.benefit);
  const housing = pos(s.housing);
  const benefitExtra = pos(s.benefitExtra);
  const pension = pos(s.pension);
  const charity = pos(s.charity);
  const deduct = pos(s.deduct);
  const professional = pos(s.professional);
  const voluntary = pos(s.voluntary);
  const unionfee = pos(s.unionfee);
  const othercut = pos(s.othercut);
  const deps = clamp(Math.floor(Number(s.deps) || 0), 0, 100);

  const cash = gross + regAllow + bonus + allow + mealAllowance + exempt;
  const beforeHouse = gross + regAllow + bonus + allow + mealTaxable + benefit;
  const houseTax = rnd(Math.min(housing, beforeHouse * 0.15));
  const taxable = beforeHouse + houseTax;

  const family =
    s.regime === 'long'
      ? (s.self ? policy.selfDeduction : 0) + policy.dependentDeduction * deps
      : 0;
  const pen = s.regime === 'long' ? Math.min(policy.pensionCap, pension) : 0;
  const extraIns =
    s.regime === 'long' ? professional + (s.year >= 2026 ? voluntary : 0) : 0;
  const otherDeduct = s.regime === 'long' ? charity + deduct + extraIns : 0;

  const taxableBase =
    s.regime === 'long'
      ? Math.max(0, taxable - insurance.empTotal - family - pen - otherDeduct)
      : taxable;

  const rawBands = s.regime === 'long' ? calcProgressiveBands(taxableBase, policy) : [];
  const bands = round ? settleBands(rawBands) : rawBands;

  const tax = rnd(
    s.regime === 'long'
      ? bands.reduce((acc, b) => acc + b.tax, 0)
      : s.regime === 'foreign'
        ? taxable * 0.2
        : !s.commit && (taxable >= policy.threshold || (policy.late && s.request10))
          ? taxable * 0.1
          : 0
  );

  const cut = unionfee + othercut;
  const net = cash - insurance.empTotal - tax - cut;
  const cost = cash + benefit + housing + benefitExtra + insurance.erTotal;

  const solveStatus = options.solveStatus ?? 'EXACT';
  const solveMessage = options.solveMessage ?? '';
  const targetNet = options.targetNet ?? net;

  const core = {
    policy,
    insurance,
    gross,
    regAllow,
    mealAllowance,
    mealExempt,
    mealTaxable,
    cash,
    houseTax,
    taxable,
    family,
    pen,
    extraIns,
    otherDeduct,
    taxableBase,
    bands,
    tax,
    cut,
    net,
    cost,
    solveStatus,
    solveMessage,
    targetNet,
    actualNet: net,
  };

  const hashNum = Math.abs(
    Math.imul(gross % 99991, 31) ^ Math.imul(tax % 99989, 17) ^ (s.year * 100 + s.month)
  );
  const calculationId = `TL-${s.year}-${String(hashNum % 1000000).padStart(6, '0')}`;

  return {
    ...core,
    warnings: round ? buildWarnings(s, core) : [],
    auditTrail: round ? buildAuditTrail(s, core) : [],
    calculationId,
  };
}

function searchMonotonicRange(
  s: SalaryInput,
  minGross: number,
  maxGross: number,
  target: number
): { gross: number; gap: number; net: number } | null {
  if (minGross > maxGross) return null;

  let lo = minGross;
  let hi = maxGross;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (calcSalary(s, mid, { round: false }).net >= target) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }

  let bestGross = lo;
  let bestGap = Infinity;
  let bestNet = 0;
  for (let g = Math.max(minGross, lo - 4); g <= Math.min(maxGross, lo + 4); g++) {
    const candidate = calcSalary(s, g, { round: true });
    const gap = Math.abs(candidate.net - target);
    if (gap < bestGap || (gap === bestGap && g < bestGross)) {
      bestGap = gap;
      bestGross = g;
      bestNet = candidate.net;
    }
  }

  return { gross: bestGross, gap: bestGap, net: bestNet };
}

export function solveSalary(s: SalaryInput): SalaryResult {
  if (s.mode !== 'net') {
    return calcSalary(s, s.amount, { solveStatus: 'EXACT' });
  }

  const target = Number.isFinite(Number(s.amount)) ? Math.round(Number(s.amount)) : NaN;
  if (!Number.isFinite(target) || target < 0) {
    return calcSalary(s, 0, {
      solveStatus: 'INVALID_INPUT',
      solveMessage: 'Net mục tiêu phải là số nguyên không âm.',
      targetNet: 0,
    });
  }

  if (s.baseMode === 'salary') {
    const empRateSum =
      (s.si ? Number(s.esi) || 0 : 0) +
      (s.hi ? Number(s.ehi) || 0 : 0) +
      (s.ui ? Number(s.eui) || 0 : 0);
    if (empRateSum >= 50) {
      return calcSalary(s, 0, {
        solveStatus: 'INVALID_INPUT',
        solveMessage: 'Tổng tỷ lệ BH người lao động từ 50% trở lên — không thể giải ngược an toàn.',
        targetNet: target,
      });
    }
  }

  const zeroRes = calcSalary(s, 0, { round: true });
  const maxRes = calcSalary(s, MAX_MONEY, { round: true });

  if (target < zeroRes.net) {
    return calcSalary(s, 0, {
      solveStatus: 'UNREACHABLE',
      solveMessage:
        'Net mục tiêu thấp hơn Net tối thiểu khi Gross = 0 (do các khoản cộng thêm hiện tại). Hãy giảm khoản cộng hoặc tăng Net mục tiêu.',
      targetNet: target,
    });
  }

  if (maxRes.net < target) {
    return calcSalary(s, MAX_MONEY, {
      solveStatus: 'OUT_OF_RANGE',
      solveMessage: 'Net mục tiêu vượt quá giới hạn giải 10.000 tỷ đồng Gross.',
      targetNet: target,
    });
  }

  if (target === zeroRes.net) {
    return calcSalary(s, 0, {
      solveStatus: 'EXACT',
      solveMessage: 'Gross = 0 đã khớp đúng Net mục tiêu.',
      targetNet: target,
    });
  }

  // Handle non-monotonic discontinuity for 10% withholding at the threshold cliff
  const policy = getPolicy(s.year, s.month, s.region);
  const hasShortCliff = s.regime === 'short' && !s.commit && !(policy.late && s.request10);

  if (hasShortCliff && calcSalary(s, 0, { round: false }).taxable < policy.threshold) {
    // Find smallest integer gross where unrounded taxable >= threshold (strictly monotonic)
    let cLo = 1;
    let cHi = Math.min(MAX_MONEY, policy.threshold + 1);
    while (cLo < cHi) {
      const mid = Math.floor((cLo + cHi) / 2);
      if (calcSalary(s, mid, { round: false }).taxable >= policy.threshold) {
        cHi = mid;
      } else {
        cLo = mid + 1;
      }
    }
    const cliffGross = cLo;

    const belowCandidate = searchMonotonicRange(s, 0, cliffGross - 1, target);
    const aboveCandidate = searchMonotonicRange(s, cliffGross, MAX_MONEY, target);

    const candidates = [belowCandidate, aboveCandidate].filter(
      (c): c is NonNullable<typeof c> => c !== null
    );
    candidates.sort((a, b) => (a.gap !== b.gap ? a.gap - b.gap : a.gross - b.gross));
    const chosen = candidates[0];

    const exactMatches = candidates.filter((c) => c.gap === 0);
    let solveStatus: SolveStatus = 'EXACT';
    let solveMessage = '';

    if (chosen.gap !== 0) {
      solveStatus = chosen.gap <= 1 ? 'APPROXIMATE' : 'UNREACHABLE';
      solveMessage =
        'Không tồn tại mức Gross nguyên cho đúng tuyệt đối Net mục tiêu trong phạm vi làm tròn; đang hiển thị mức Gross gần nhất.';
    } else if (exactMatches.length > 1) {
      solveStatus = 'MULTIPLE_SOLUTIONS';
      solveMessage = `Có ${exactMatches.length} mức Gross cùng cho Net ${fmtMoney(target)} (trước và sau ngưỡng khấu trừ 10% ${fmtMoney(policy.threshold)}); đang chọn mức Gross thấp nhất (${fmtMoney(chosen.gross)}).`;
    } else if (chosen.gross > 0 && calcSalary(s, chosen.gross - 1, { round: true }).net === target) {
      solveStatus = 'MULTIPLE_SOLUTIONS';
      solveMessage = 'Có nhiều mức Gross cho cùng một Net (do làm tròn đồng); đang chọn mức Gross nhỏ nhất.';
    }

    return calcSalary(s, chosen.gross, {
      round: true,
      solveStatus,
      solveMessage,
      targetNet: target,
    });
  }

  const best = searchMonotonicRange(s, 0, MAX_MONEY, target)!;
  let solveStatus: SolveStatus = 'EXACT';
  let solveMessage = '';

  if (best.gap !== 0) {
    solveStatus = best.gap <= 1 ? 'APPROXIMATE' : 'UNREACHABLE';
    solveMessage =
      'Không tồn tại mức Gross nguyên cho đúng tuyệt đối Net mục tiêu trong phạm vi làm tròn; đang hiển thị mức Gross gần nhất.';
  } else if (best.gross > 0 && calcSalary(s, best.gross - 1, { round: true }).net === target) {
    solveStatus = 'MULTIPLE_SOLUTIONS';
    solveMessage = 'Có nhiều mức Gross cho cùng một Net (do làm tròn đồng); đang chọn mức Gross nhỏ nhất.';
  }

  return calcSalary(s, best.gross, {
    round: true,
    solveStatus,
    solveMessage,
    targetNet: target,
  });
}
