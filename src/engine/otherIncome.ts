import { getPolicy, type PolicyYear } from '../policies';
import { fmtMoney, roundVnd } from './format';

export type OtherIncomeCategory =
  | 'freelancer'
  | 'rental'
  | 'household'
  | 'stock'
  | 'property'
  | 'capital'
  | 'gain'
  | 'gainUnknown'
  | 'fund'
  | 'digitalAsset'
  | 'domainVn'
  | 'carbonCredit'
  | 'licensePlate'
  | 'prize'
  | 'gift'
  | 'royalty'
  | 'franchise'
  | 'foreignIncome';

export type BusinessHouseholdSector = 'distribution' | 'service' | 'production' | 'other';
export type HouseholdTaxMethod = 'revenue' | 'profit';

export interface OtherIncomeInput {
  category: OtherIncomeCategory;
  year: PolicyYear;
  month: number;
  value: number; // Giá trị giao dịch / doanh thu
  cost: number; // Giá vốn / chi phí hợp lệ (vốn góp hoặc hộ kinh doanh theo lợi nhuận)
  exempt: boolean;
  // Freelancer
  freelancerHasCommit?: boolean;
  freelancerRequest10?: boolean;
  // Rental & Household business
  householdSector?: BusinessHouseholdSector;
  householdMethod?: HouseholdTaxMethod;
  applyPitReduction30?: boolean; // NQ 43/2026/QH16 & NĐ 398/2026 (2026-2027, DT <= 10 tỷ)
  // Foreign income
  foreignTaxPaid?: number;
  vietnamTaxEstimate?: number;
}

export interface OtherIncomeResult {
  category: OtherIncomeCategory;
  pitTax: number | null;
  pitBeforeReduction: number | null;
  pitReduction: number;
  vatTax: number;
  totalTax: number | null;
  taxableBase: number;
  rateLabel: string;
  formulaLabel: string;
  netAfterTax: number | null;
  unsupported: boolean;
  warnings: string[];
  note: string;
  legalRef: string;
  lines: Array<{ label: string; value: number | string; highlight?: boolean }>;
}

export const HOUSEHOLD_SECTOR_RATES: Record<
  BusinessHouseholdSector,
  { label: string; vat: number; pit: number }
> = {
  distribution: { label: 'Phân phối, cung cấp hàng hóa', vat: 0.01, pit: 0.005 },
  service: { label: 'Dịch vụ, xây dựng không bao thầu NVL', vat: 0.05, pit: 0.02 },
  production: { label: 'Sản xuất, vận tải, dịch vụ gắn hàng hóa, xây dựng có NVL', vat: 0.03, pit: 0.015 },
  other: { label: 'Hoạt động kinh doanh khác', vat: 0.02, pit: 0.01 },
};

export function calcOtherIncome(input: OtherIncomeInput): OtherIncomeResult {
  const v = Math.max(0, Number(input.value) || 0);
  const c = Math.max(0, Number(input.cost) || 0);
  const policy = getPolicy(input.year, input.month, 0);
  const newer = policy.late; // từ 01/07/2026 trở đi (H2/2026 & 2027)
  const warnings: string[] = [];

  // 1. Freelancer (thu nhập dịch vụ độc lập / hợp đồng dưới 3 tháng)
  if (input.category === 'freelancer') {
    const threshold = policy.threshold;
    const exempt = input.exempt || Boolean(input.freelancerHasCommit);
    const shouldWithhold =
      !exempt && (v >= threshold || (newer && Boolean(input.freelancerRequest10)));
    const pit = shouldWithhold ? roundVnd(v * 0.1) : 0;
    return {
      category: 'freelancer',
      pitTax: pit,
      pitBeforeReduction: pit,
      pitReduction: 0,
      vatTax: 0,
      totalTax: pit,
      taxableBase: shouldWithhold ? v : 0,
      rateLabel: shouldWithhold ? '10% tạm khấu trừ' : '0% (chưa khấu trừ)',
      formulaLabel: shouldWithhold
        ? `${v.toLocaleString('vi-VN')} ₫ × 10%`
        : exempt
          ? 'Có cam kết hợp lệ tạm không khấu trừ'
          : `Dưới ngưỡng ${fmtMoney(threshold)}/lần chi trả`,
      netAfterTax: v - pit,
      unsupported: false,
      warnings,
      note: `Ngưỡng khấu trừ 10% vãng lai là ${fmtMoney(threshold)}/lần (${newer ? 'từ 01/07/2026' : 'trước 01/07/2026'}). Đây là tạm khấu trừ tại nguồn; cuối năm cộng gộp quyết toán theo biểu lũy tiến (lưu ý: giảm 30% TNCN theo NQ 43/2026 không áp dụng cho tiền lương, tiền công).`,
      legalRef: newer ? 'Điều 50 NĐ 253/2026/NĐ-CP' : 'Điều 25 TT 111/2013/TT-BTC',
      lines: [
        { label: 'Thu nhập mỗi lần chi trả', value: v },
        { label: 'Ngưỡng khấu trừ 10%', value: threshold },
        { label: 'Thuế TNCN tạm khấu trừ (10%)', value: pit, highlight: true },
        { label: 'Thực nhận trước quyết toán năm', value: v - pit, highlight: true },
      ],
    };
  }

  // 2. Cho thuê nhà / tài sản (Rental Income) — NĐ 141/2026 (1 tỷ từ 01/01/2026) & NQ 43/2026 + NĐ 398/2026
  if (input.category === 'rental') {
    const threshold = policy.businessRevenueThreshold;
    const exempt = input.exempt || v <= threshold;
    const vat = exempt ? 0 : roundVnd(v * 0.05);
    const pitBase = exempt ? 0 : policy.businessExcessOnlyPit ? Math.max(0, v - threshold) : v;
    const pitBeforeReduction = exempt ? 0 : roundVnd(pitBase * 0.05);

    const eligibleReduction30 =
      !exempt &&
      policy.businessPitReductionRate > 0 &&
      v <= policy.businessPitReductionRevenueCap;
    const applyReduction = eligibleReduction30 && Boolean(input.applyPitReduction30);
    const pitReduction = applyReduction
      ? roundVnd(pitBeforeReduction * policy.businessPitReductionRate)
      : 0;
    const pit = pitBeforeReduction - pitReduction;
    const total = vat + pit;

    if (policy.year >= 2026 && v > policy.businessPitReductionRevenueCap) {
      warnings.push(
        `Doanh thu vượt ${fmtMoney(policy.businessPitReductionRevenueCap)}/năm → không thuộc diện giảm 30% thuế TNCN theo NQ 43/2026/QH16 & NĐ 398/2026.`
      );
    }

    const lines: OtherIncomeResult['lines'] = [
      { label: 'Tổng doanh thu cho thuê cả năm', value: v },
      { label: `Ngưỡng miễn thuế năm ${policy.year}`, value: threshold },
      ...(policy.businessExcessOnlyPit && !exempt
        ? [{ label: 'Phần doanh thu vượt 1 tỷ tính thuế TNCN', value: pitBase }]
        : []),
      { label: 'Thuế GTGT (5% trên toàn bộ doanh thu)', value: vat },
      {
        label: policy.businessExcessOnlyPit
          ? 'Thuế TNCN gốc (5% trên phần vượt 1 tỷ)'
          : 'Thuế TNCN (5% trên toàn bộ doanh thu)',
        value: pitBeforeReduction,
      },
      ...(pitReduction > 0
        ? [
            { label: 'Giảm 30% thuế TNCN (NQ 43/2026 & NĐ 398/2026)', value: -pitReduction },
            { label: 'Thuế TNCN phải nộp sau giảm', value: pit },
          ]
        : []),
      { label: 'Tổng thuế phải nộp (GTGT + TNCN)', value: total, highlight: true },
      { label: 'Thu nhập còn lại sau thuế', value: v - total, highlight: true },
    ];

    return {
      category: 'rental',
      pitTax: pit,
      pitBeforeReduction,
      pitReduction,
      vatTax: vat,
      totalTax: total,
      taxableBase: pitBase,
      rateLabel: exempt
        ? `Miễn thuế (≤ ${fmtMoney(threshold)}/năm)`
        : policy.businessExcessOnlyPit
          ? applyReduction
            ? '5% GTGT toàn bộ + 5% TNCN vượt 1 tỷ (giảm 30%)'
            : '5% GTGT toàn bộ + 5% TNCN phần vượt 1 tỷ'
          : '5% GTGT + 5% TNCN (kỳ 2025)',
      formulaLabel: exempt
        ? `Doanh thu năm ≤ ${fmtMoney(threshold)} → miễn cả GTGT và TNCN`
        : policy.businessExcessOnlyPit
          ? `GTGT: ${v.toLocaleString('vi-VN')} × 5% + TNCN: (${v.toLocaleString('vi-VN')} − ${threshold.toLocaleString('vi-VN')}) × 5%${applyReduction ? ' × 70%' : ''}`
          : `${v.toLocaleString('vi-VN')} ₫ × (5% GTGT + 5% TNCN)`,
      netAfterTax: v - total,
      unsupported: false,
      warnings,
      note:
        policy.year >= 2026
          ? `Theo NĐ 141/2026/NĐ-CP (áp dụng từ 01/01/2026), ngưỡng miễn thuế cho thuê nhà là 1 tỷ đồng/năm (cộng dồn mọi BĐS cho thuê). Khi vượt 1 tỷ: GTGT 5% tính trên toàn bộ doanh thu, TNCN 5% chỉ tính trên phần vượt 1 tỷ. Cá nhân cư trú có tổng doanh thu kinh doanh ≤ 10 tỷ/năm trong năm 2026–2027 được giảm 30% số thuế TNCN phải nộp theo NQ 43/2026/QH16 & NĐ 398/2026 (nộp kèm Mẫu số 01).`
          : 'Kỳ 2025 áp dụng ngưỡng 100 triệu đồng/năm theo TT 40/2021/TT-BTC; vượt 100 triệu tính 5% GTGT + 5% TNCN trên toàn bộ doanh thu.',
      legalRef:
        policy.year >= 2026
          ? 'NĐ 141/2026/NĐ-CP · NQ 43/2026/QH16 · NĐ 398/2026/NĐ-CP'
          : 'TT 40/2021/TT-BTC',
      lines,
    };
  }

  // 3. Hộ kinh doanh cá thể (Business Household) — NĐ 141/2026 (1 tỷ, chọn DT hoặc lợi nhuận) & NĐ 398/2026 (giảm 30%)
  if (input.category === 'household') {
    const sectorKey = input.householdSector ?? 'distribution';
    const sector = HOUSEHOLD_SECTOR_RATES[sectorKey];
    const threshold = policy.businessRevenueThreshold;
    const exempt = input.exempt || v <= threshold;
    const requestedMethod: HouseholdTaxMethod =
      policy.year >= 2026 ? (input.householdMethod ?? 'revenue') : 'revenue';

    // Theo NĐ 141/2026: DT > 3 tỷ bắt buộc tính TNCN theo lợi nhuận (DT - chi phí)
    const mustUseProfit = policy.year >= 2026 && v > policy.householdRevenueMethodCap;
    const effectiveMethod: HouseholdTaxMethod = mustUseProfit ? 'profit' : requestedMethod;

    if (mustUseProfit && requestedMethod === 'revenue') {
      warnings.push(
        `Doanh thu vượt ${fmtMoney(policy.householdRevenueMethodCap)}/năm: theo Luật Thuế TNCN & NĐ 141/2026 bắt buộc tính thuế TNCN theo lợi nhuận (Doanh thu − Chi phí hợp lý), hệ thống đã tự chuyển sang phương pháp lợi nhuận.`
      );
    }

    const vat = exempt ? 0 : roundVnd(v * sector.vat);
    let pitBase = 0;
    let pitRate = sector.pit;
    let pitBeforeReduction = 0;

    if (!exempt) {
      if (effectiveMethod === 'profit') {
        pitBase = Math.max(0, v - c);
        const bracket =
          policy.householdProfitBrackets.find((b) => v <= b.maxRevenue) ??
          policy.householdProfitBrackets[policy.householdProfitBrackets.length - 1];
        pitRate = bracket ? bracket.rate : 0.15;
        pitBeforeReduction = roundVnd(pitBase * pitRate);
      } else {
        pitBase = policy.businessExcessOnlyPit ? Math.max(0, v - threshold) : v;
        pitRate = sector.pit;
        pitBeforeReduction = roundVnd(pitBase * pitRate);
      }
    }

    const eligibleReduction30 =
      !exempt &&
      policy.businessPitReductionRate > 0 &&
      v <= policy.businessPitReductionRevenueCap;
    const applyReduction = eligibleReduction30 && (input.applyPitReduction30 ?? true);
    const pitReduction = applyReduction
      ? roundVnd(pitBeforeReduction * policy.businessPitReductionRate)
      : 0;
    const pit = pitBeforeReduction - pitReduction;
    const total = vat + pit;

    if (policy.year >= 2026 && v > policy.businessPitReductionRevenueCap) {
      warnings.push(
        `Tổng doanh thu năm vượt ${fmtMoney(policy.businessPitReductionRevenueCap)} → không đủ điều kiện giảm 30% thuế TNCN theo NQ 43/2026/QH16 & NĐ 398/2026.`
      );
    }
    if (effectiveMethod === 'profit' && !exempt && c === 0) {
      warnings.push('Đang tính theo phương pháp lợi nhuận nhưng chi phí hợp lý = 0 ₫ — hãy nhập chi phí có hóa đơn, chứng từ hợp pháp.');
    }

    const pitRateLabel = `${(pitRate * 100).toLocaleString('vi-VN')}%`;
    const vatRateLabel = `${(sector.vat * 100).toLocaleString('vi-VN')}%`;

    const lines: OtherIncomeResult['lines'] = [
      { label: 'Tổng doanh thu cả năm', value: v },
      { label: 'Ngành nghề', value: sector.label },
      { label: `Ngưỡng miễn thuế năm ${policy.year}`, value: threshold },
      ...(effectiveMethod === 'profit' && !exempt
        ? [
            { label: 'Chi phí hợp lý có chứng từ', value: c },
            { label: 'Thu nhập tính thuế (Lợi nhuận = DT − Chi phí)', value: pitBase },
          ]
        : policy.businessExcessOnlyPit && !exempt
          ? [{ label: 'Phần doanh thu vượt 1 tỷ tính thuế TNCN', value: pitBase }]
          : []),
      { label: `Thuế GTGT (${vatRateLabel} trên toàn bộ doanh thu)`, value: vat },
      {
        label:
          effectiveMethod === 'profit'
            ? `Thuế TNCN gốc (${pitRateLabel} trên lợi nhuận)`
            : policy.businessExcessOnlyPit
              ? `Thuế TNCN gốc (${pitRateLabel} trên phần vượt 1 tỷ)`
              : `Thuế TNCN (${pitRateLabel} trên doanh thu)`,
        value: pitBeforeReduction,
      },
      ...(pitReduction > 0
        ? [
            { label: 'Giảm 30% thuế TNCN (NQ 43/2026 & NĐ 398/2026)', value: -pitReduction },
            { label: 'Thuế TNCN phải nộp sau giảm', value: pit },
          ]
        : []),
      { label: 'Tổng thuế phải nộp (GTGT + TNCN)', value: total, highlight: true },
      {
        label: effectiveMethod === 'profit' ? 'Lợi nhuận sau thuế (DT − Chi phí − Thuế)' : 'Doanh thu sau thuế',
        value: effectiveMethod === 'profit' ? v - c - total : v - total,
        highlight: true,
      },
    ];

    return {
      category: 'household',
      pitTax: pit,
      pitBeforeReduction,
      pitReduction,
      vatTax: vat,
      totalTax: total,
      taxableBase: pitBase,
      rateLabel: exempt
        ? `Miễn thuế (≤ ${fmtMoney(threshold)}/năm)`
        : effectiveMethod === 'profit'
          ? `${vatRateLabel} GTGT + ${pitRateLabel} TNCN lợi nhuận${applyReduction ? ' (giảm 30%)' : ''}`
          : `${vatRateLabel} GTGT + ${pitRateLabel} TNCN${policy.businessExcessOnlyPit ? ' vượt 1 tỷ' : ''}${applyReduction ? ' (giảm 30%)' : ''}`,
      formulaLabel: exempt
        ? `Doanh thu năm ≤ ${fmtMoney(threshold)} → miễn cả GTGT và TNCN`
        : effectiveMethod === 'profit'
          ? `GTGT: ${v.toLocaleString('vi-VN')} × ${vatRateLabel} + TNCN: ${pitBase.toLocaleString('vi-VN')} × ${pitRateLabel}${applyReduction ? ' × 70%' : ''}`
          : policy.businessExcessOnlyPit
            ? `GTGT: ${v.toLocaleString('vi-VN')} × ${vatRateLabel} + TNCN: (${v.toLocaleString('vi-VN')} − ${threshold.toLocaleString('vi-VN')}) × ${pitRateLabel}${applyReduction ? ' × 70%' : ''}`
            : `${v.toLocaleString('vi-VN')} ₫ × (${vatRateLabel} + ${pitRateLabel})`,
      netAfterTax: effectiveMethod === 'profit' ? v - c - total : v - total,
      unsupported: false,
      warnings,
      note:
        policy.year >= 2026
          ? `Từ 01/01/2026 (NĐ 141/2026/NĐ-CP): bỏ thuế khoán và lệ phí môn bài; doanh thu ≤ 1 tỷ/năm miễn GTGT & TNCN. Doanh thu 1–3 tỷ có thể chọn TNCN theo tỷ lệ % trên phần vượt 1 tỷ hoặc 15% lợi nhuận; trên 3–50 tỷ áp dụng 17% lợi nhuận; trên 50 tỷ áp dụng 20% lợi nhuận. Trong năm 2026–2027, doanh thu ≤ 10 tỷ được giảm 30% thuế TNCN (NQ 43/2026/QH16 & NĐ 398/2026).`
          : `Kỳ 2025 áp dụng ngưỡng 100 triệu/năm theo Phụ lục I TT 40/2021/TT-BTC (${sector.label}).`,
      legalRef:
        policy.year >= 2026
          ? 'NĐ 141/2026/NĐ-CP · NQ 43/2026/QH16 · NĐ 398/2026/NĐ-CP'
          : 'Phụ lục I TT 40/2021/TT-BTC',
      lines,
    };
  }

  // 4. Thu nhập từ nước ngoài (Foreign Income Tax Credit)
  if (input.category === 'foreignIncome') {
    const foreignPaid = Math.max(0, Number(input.foreignTaxPaid) || 0);
    const vnEst = Math.max(0, Number(input.vietnamTaxEstimate) || 0);
    const creditable = input.exempt ? 0 : Math.min(foreignPaid, vnEst);
    const additionalVn = input.exempt ? 0 : Math.max(0, vnEst - creditable);
    return {
      category: 'foreignIncome',
      pitTax: additionalVn,
      pitBeforeReduction: additionalVn,
      pitReduction: 0,
      vatTax: 0,
      totalTax: additionalVn,
      taxableBase: v,
      rateLabel: 'Khấu trừ thuế đã nộp nước ngoài',
      formulaLabel: `Thuế VN dự kiến (${vnEst.toLocaleString('vi-VN')}) − Khấu trừ tối đa (${creditable.toLocaleString('vi-VN')})`,
      netAfterTax: Math.max(0, v - foreignPaid - additionalVn),
      unsupported: false,
      warnings,
      note: 'Cá nhân cư trú tại Việt Nam kê khai thu nhập toàn cầu. Số thuế đã nộp tại nước ngoài được trừ nhưng không vượt quá số thuế tính theo biểu thuế Việt Nam phân bổ cho phần thu nhập phát sinh ở nước ngoài.',
      legalRef: 'Hiệp định tránh đánh thuế hai lần · Luật Thuế TNCN',
      lines: [
        { label: 'Thu nhập phát sinh ở nước ngoài (quy đổi VNĐ)', value: v },
        { label: 'Thuế đã nộp ở nước ngoài (có chứng từ)', value: foreignPaid },
        { label: 'Số thuế tính theo quy định Việt Nam phân bổ', value: vnEst },
        { label: 'Số thuế nước ngoài được khấu trừ', value: creditable },
        { label: 'Thuế TNCN nộp bổ sung tại Việt Nam', value: additionalVn, highlight: true },
      ],
    };
  }

  // 5. Các khoản thu nhập ngoài tiền lương chuẩn theo Luật 109/2025 & NĐ 253/2026
  let rate = 0;
  let threshold = 0;
  let cost = 0;
  let unsupported = false;
  let note = '';
  const legalRef = newer ? 'Luật 109/2025/QH15 · NĐ 253/2026/NĐ-CP' : 'TT 111/2013/TT-BTC';

  switch (input.category) {
    case 'stock':
      rate = policy.stockRate;
      note =
        '0,1% trên giá chuyển nhượng mỗi lần bán, không phụ thuộc lãi hay lỗ. Chứng chỉ quỹ mở nắm giữ từ 2 năm có thể xét miễn từ 01/07/2026.';
      break;
    case 'property':
      rate = policy.propertyRate;
      note =
        '2% trên giá chuyển nhượng hợp lệ (không thấp hơn bảng giá đất). Chỉ chọn miễn khi đáp ứng đủ điều kiện nhà/đất ở duy nhất ≥ 183 ngày.';
      break;
    case 'capital':
      rate = policy.capitalRate;
      note = '5% trên thu nhập từ đầu tư vốn (cổ tức tiền mặt, lãi cho vay doanh nghiệp...), không tính trên vốn gốc.';
      break;
    case 'fund':
      rate = policy.fundRate;
      note = 'Lợi tức quỹ đầu tư chứng khoán / BĐS: giảm 50% thuế suất (còn 2,5%) từ 01/07/2026 đến 30/06/2031.';
      break;
    case 'gain':
      rate = policy.capitalGainRate;
      cost = c;
      note = 'Cá nhân cư trú chuyển nhượng vốn góp: 20% trên phần lãi dương sau khi trừ giá vốn và chi phí chuyển nhượng hợp lệ.';
      break;
    case 'gainUnknown':
      rate = policy.capitalGainUnknownRate;
      unsupported = !newer;
      note = '2% trên giá chuyển nhượng khi không xác định được giá mua và chi phí hợp lệ; áp dụng từ 01/07/2026.';
      break;
    case 'digitalAsset':
      rate = policy.digitalAssetRate;
      unsupported = !policy.newAssetTaxActive;
      note =
        'Thu nhập từ chuyển nhượng tài sản số (crypto, tài sản ảo, tài sản mã hóa): áp dụng 0,1% trên giá chuyển nhượng từng lần từ 01/07/2026 theo Luật 109/2025/QH15 & NĐ 253/2026/NĐ-CP (không phân biệt lãi hay lỗ).';
      break;
    case 'domainVn':
      rate = policy.specialAssetRate;
      threshold = policy.otherIncomeThreshold;
      unsupported = !policy.newAssetTaxActive;
      note = `Chuyển nhượng tên miền quốc gia Việt Nam ".vn": áp dụng 5% trên phần thu nhập vượt ${fmtMoney(threshold)}/lần chuyển nhượng (hiệu lực từ 01/07/2026 theo Luật 109/2025 & NĐ 253/2026).`;
      break;
    case 'carbonCredit':
      rate = policy.specialAssetRate;
      threshold = policy.otherIncomeThreshold;
      unsupported = !policy.newAssetTaxActive;
      note = `Chuyển nhượng tín chỉ carbon (kết quả giảm phát thải khí nhà kính): áp dụng 5% trên phần thu nhập vượt ${fmtMoney(threshold)}/lần chuyển nhượng từ 01/07/2026 (Luật 109/2025 & NĐ 253/2026).`;
      break;
    case 'licensePlate':
      rate = policy.specialAssetRate;
      threshold = policy.otherIncomeThreshold;
      unsupported = !policy.newAssetTaxActive;
      note = `Chuyển nhượng biển số xe trúng đấu giá: áp dụng 5% trên phần thu nhập vượt ${fmtMoney(threshold)}/lần chuyển nhượng từ 01/07/2026 (Luật 109/2025 & NĐ 253/2026).`;
      break;
    case 'prize':
      rate = policy.prizeRate;
      threshold = policy.otherIncomeThreshold;
      note = `10% trên phần vượt ngưỡng ${fmtMoney(threshold)} theo từng lần trúng thưởng (20 triệu từ 01/07/2026; 10 triệu trước đó).`;
      break;
    case 'gift':
      rate = policy.giftRate;
      threshold = policy.otherIncomeThreshold;
      note = `10% trên phần vượt ngưỡng ${fmtMoney(threshold)} theo từng lần nhận tài sản thừa kế / quà tặng thuộc diện phải đăng ký quyền sở hữu.`;
      break;
    case 'royalty':
      rate = policy.royaltyRate;
      threshold = policy.otherIncomeThreshold;
      note = `5% trên phần vượt ngưỡng ${fmtMoney(threshold)} theo từng hợp đồng bản quyền.`;
      break;
    case 'franchise':
      rate = policy.franchiseRate;
      threshold = policy.otherIncomeThreshold;
      note = `5% trên phần vượt ngưỡng ${fmtMoney(threshold)} theo từng hợp đồng nhượng quyền thương mại.`;
      break;
  }

  const taxableBase = input.exempt ? 0 : Math.max(0, v - cost - threshold);
  const pit = unsupported ? null : roundVnd(taxableBase * rate);

  return {
    category: input.category,
    pitTax: pit,
    pitBeforeReduction: pit,
    pitReduction: 0,
    vatTax: 0,
    totalTax: pit,
    taxableBase,
    rateLabel: unsupported ? 'Chưa áp dụng trước 01/07/2026' : `${(rate * 100).toLocaleString('vi-VN')}%`,
    formulaLabel: unsupported
      ? 'Chỉ áp dụng từ 01/07/2026 theo Luật 109/2025 & NĐ 253/2026'
      : `${taxableBase.toLocaleString('vi-VN')} ₫ × ${(rate * 100).toLocaleString('vi-VN')}%`,
    netAfterTax: pit === null ? null : v - pit,
    unsupported,
    warnings,
    note: note + (input.exempt ? ' Đã đánh dấu miễn thuế toàn bộ (tự chịu trách nhiệm hồ sơ).' : ''),
    legalRef,
    lines: unsupported
      ? []
      : [
          { label: 'Giá trị giao dịch / thu nhập', value: v },
          { label: 'Giá vốn & chi phí hợp lệ', value: cost },
          { label: 'Ngưỡng không tính thuế', value: Math.min(v, threshold) },
          { label: 'Thu nhập tính thuế', value: taxableBase },
          { label: 'Thuế TNCN phải nộp', value: pit ?? 0, highlight: true },
          { label: 'Giá trị còn lại sau thuế', value: v - (pit ?? 0), highlight: true },
        ],
  };
}
