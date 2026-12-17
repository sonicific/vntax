import { roundVnd } from './format';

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
  | 'prize'
  | 'gift'
  | 'royalty'
  | 'franchise'
  | 'foreignIncome';

export type BusinessHouseholdSector = 'distribution' | 'service' | 'production' | 'other';

export interface OtherIncomeInput {
  category: OtherIncomeCategory;
  period: 'new' | 'old'; // new = từ 01/07/2026, old = 2025 - 30/06/2026
  value: number; // Giá trị giao dịch / doanh thu
  cost: number; // Giá vốn / chi phí hợp lệ (vốn góp)
  exempt: boolean;
  // Freelancer
  freelancerHasCommit?: boolean;
  freelancerRequest10?: boolean;
  // Rental
  rentalAnnualRevenue?: number;
  // Household business
  householdSector?: BusinessHouseholdSector;
  // Foreign income
  foreignTaxPaid?: number;
  vietnamTaxEstimate?: number;
}

export interface OtherIncomeResult {
  category: OtherIncomeCategory;
  pitTax: number | null;
  vatTax: number;
  totalTax: number | null;
  taxableBase: number;
  rateLabel: string;
  formulaLabel: string;
  netAfterTax: number | null;
  unsupported: boolean;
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
  const newer = input.period === 'new';

  // 1. Freelancer (thu nhập dịch vụ độc lập / hợp đồng dưới 3 tháng)
  if (input.category === 'freelancer') {
    const threshold = newer ? 5_000_000 : 2_000_000;
    const exempt = input.exempt || Boolean(input.freelancerHasCommit);
    const shouldWithhold =
      !exempt && (v >= threshold || (newer && Boolean(input.freelancerRequest10)));
    const pit = shouldWithhold ? roundVnd(v * 0.1) : 0;
    return {
      category: 'freelancer',
      pitTax: pit,
      vatTax: 0,
      totalTax: pit,
      taxableBase: shouldWithhold ? v : 0,
      rateLabel: shouldWithhold ? '10% tạm khấu trừ' : '0% (chưa khấu trừ)',
      formulaLabel: shouldWithhold
        ? `${v.toLocaleString('vi-VN')} ₫ × 10%`
        : exempt
          ? 'Có cam kết hợp lệ tạm không khấu trừ'
          : `Dưới ngưỡng ${threshold.toLocaleString('vi-VN')} ₫/lần chi trả`,
      netAfterTax: v - pit,
      unsupported: false,
      note: `Ngưỡng khấu trừ 10% vãng lai là ${newer ? '5 triệu đồng/lần (từ 01/07/2026)' : '2 triệu đồng/lần (trước 01/07/2026)'}. Đây là tạm khấu trừ tại nguồn; cuối năm cộng gộp quyết toán theo biểu lũy tiến.`,
      legalRef: newer ? 'Điều 50 NĐ 253/2026/NĐ-CP' : 'Điều 25 TT 111/2013/TT-BTC',
      lines: [
        { label: 'Thu nhập mỗi lần chi trả', value: v },
        { label: 'Ngưỡng khấu trừ 10%', value: threshold },
        { label: 'Thuế TNCN tạm khấu trừ (10%)', value: pit, highlight: true },
        { label: 'Thực nhận trước quyết toán năm', value: v - pit, highlight: true },
      ],
    };
  }

  // 2. Cho thuê nhà / tài sản (Rental Income)
  if (input.category === 'rental') {
    const threshold = newer ? 200_000_000 : 100_000_000;
    const exempt = input.exempt || v <= threshold;
    const vat = exempt ? 0 : roundVnd(v * 0.05);
    const pit = exempt ? 0 : roundVnd(v * 0.05);
    const total = vat + pit;
    return {
      category: 'rental',
      pitTax: pit,
      vatTax: vat,
      totalTax: total,
      taxableBase: exempt ? 0 : v,
      rateLabel: exempt ? 'Miễn thuế (dưới ngưỡng năm)' : '5% GTGT + 5% TNCN',
      formulaLabel: exempt
        ? `Doanh thu năm ≤ ${threshold.toLocaleString('vi-VN')} ₫ → không phải nộp GTGT & TNCN`
        : `${v.toLocaleString('vi-VN')} ₫ × (5% GTGT + 5% TNCN)`,
      netAfterTax: v - total,
      unsupported: false,
      note: `Tính theo tổng doanh thu cho thuê tài sản trong năm dương lịch. Từ 2026 ngưỡng doanh thu chịu thuế nâng lên 200 triệu/năm (kỳ cũ 100 triệu/năm). Chưa bao gồm lệ phí môn bài (nếu có).`,
      legalRef: 'TT 40/2021/TT-BTC · Luật Thuế GTGT 48/2024/QH15',
      lines: [
        { label: 'Doanh thu cho thuê cả năm', value: v },
        { label: 'Ngưỡng miễn thuế theo năm', value: threshold },
        { label: 'Thuế GTGT (5%)', value: vat },
        { label: 'Thuế TNCN (5%)', value: pit },
        { label: 'Tổng thuế phải nộp', value: total, highlight: true },
        { label: 'Thu nhập sau thuế', value: v - total, highlight: true },
      ],
    };
  }

  // 3. Hộ kinh doanh cá thể (Business Household)
  if (input.category === 'household') {
    const sectorKey = input.householdSector ?? 'distribution';
    const sector = HOUSEHOLD_SECTOR_RATES[sectorKey];
    const threshold = newer ? 200_000_000 : 100_000_000;
    const exempt = input.exempt || v <= threshold;
    const vat = exempt ? 0 : roundVnd(v * sector.vat);
    const pit = exempt ? 0 : roundVnd(v * sector.pit);
    const total = vat + pit;
    return {
      category: 'household',
      pitTax: pit,
      vatTax: vat,
      totalTax: total,
      taxableBase: exempt ? 0 : v,
      rateLabel: exempt
        ? 'Miễn thuế (dưới ngưỡng năm)'
        : `${(sector.vat * 100).toLocaleString('vi-VN')}% GTGT + ${(sector.pit * 100).toLocaleString('vi-VN')}% TNCN`,
      formulaLabel: exempt
        ? `Doanh thu năm ≤ ${threshold.toLocaleString('vi-VN')} ₫`
        : `${v.toLocaleString('vi-VN')} ₫ × (${(sector.vat * 100).toLocaleString('vi-VN')}% + ${(sector.pit * 100).toLocaleString('vi-VN')}%)`,
      netAfterTax: v - total,
      unsupported: false,
      note: `Áp dụng cho hộ kinh doanh nộp thuế theo phương pháp kê khai / tỷ lệ trên doanh thu (${sector.label}). Ngưỡng miễn thuế 200 triệu/năm từ 2026 (100 triệu/năm kỳ cũ).`,
      legalRef: 'Phụ lục I TT 40/2021/TT-BTC · Luật Thuế GTGT 48/2024',
      lines: [
        { label: 'Doanh thu cả năm', value: v },
        { label: 'Ngành nghề', value: sector.label },
        { label: `Thuế GTGT (${(sector.vat * 100).toLocaleString('vi-VN')}%)`, value: vat },
        { label: `Thuế TNCN (${(sector.pit * 100).toLocaleString('vi-VN')}%)`, value: pit },
        { label: 'Tổng thuế dự kiến', value: total, highlight: true },
        { label: 'Doanh thu sau thuế', value: v - total, highlight: true },
      ],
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
      vatTax: 0,
      totalTax: additionalVn,
      taxableBase: v,
      rateLabel: 'Khấu trừ thuế đã nộp nước ngoài',
      formulaLabel: `Thuế VN dự kiến (${vnEst.toLocaleString('vi-VN')}) − Khấu trừ tối đa (${creditable.toLocaleString('vi-VN')})`,
      netAfterTax: Math.max(0, v - foreignPaid - additionalVn),
      unsupported: false,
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
  let legalRef = newer ? 'Luật 109/2025/QH15 · NĐ 253/2026' : 'TT 111/2013/TT-BTC';

  switch (input.category) {
    case 'stock':
      rate = 0.001;
      note =
        '0,1% trên giá chuyển nhượng mỗi lần bán, không phụ thuộc lãi hay lỗ. Chứng chỉ quỹ mở nắm giữ từ 2 năm có thể xét miễn từ 01/07/2026.';
      break;
    case 'property':
      rate = 0.02;
      note =
        '2% trên giá chuyển nhượng hợp lệ (không thấp hơn bảng giá đất). Chỉ chọn miễn khi đáp ứng đủ điều kiện nhà/đất ở duy nhất ≥ 183 ngày.';
      break;
    case 'capital':
      rate = 0.05;
      note = '5% trên thu nhập từ đầu tư vốn (cổ tức tiền mặt, lãi cho vay doanh nghiệp...), không tính trên vốn gốc.';
      break;
    case 'fund':
      rate = newer ? 0.025 : 0.05;
      note = 'Lợi tức quỹ đầu tư chứng khoán / BĐS: giảm 50% thuế suất (còn 2,5%) từ 01/07/2026 đến 30/06/2031.';
      break;
    case 'gain':
      rate = 0.2;
      cost = c;
      note = 'Cá nhân cư trú chuyển nhượng vốn góp: 20% trên phần lãi dương sau khi trừ giá vốn và chi phí chuyển nhượng hợp lệ.';
      break;
    case 'gainUnknown':
      rate = 0.02;
      unsupported = !newer;
      note = '2% trên giá chuyển nhượng khi không xác định được giá mua và chi phí hợp lệ; áp dụng từ 01/07/2026.';
      break;
    case 'prize':
      rate = 0.1;
      threshold = newer ? 20_000_000 : 10_000_000;
      note = '10% trên phần vượt ngưỡng theo từng lần trúng thưởng (20 triệu từ 01/07/2026; 10 triệu kỳ cũ).';
      break;
    case 'gift':
      rate = 0.1;
      threshold = newer ? 20_000_000 : 10_000_000;
      note = '10% trên phần vượt ngưỡng theo từng lần nhận tài sản thừa kế / quà tặng thuộc diện phải đăng ký quyền sở hữu.';
      break;
    case 'royalty':
      rate = 0.05;
      threshold = newer ? 20_000_000 : 10_000_000;
      note = '5% trên phần vượt ngưỡng theo từng hợp đồng bản quyền.';
      break;
    case 'franchise':
      rate = 0.05;
      threshold = newer ? 20_000_000 : 10_000_000;
      note = '5% trên phần vượt ngưỡng theo từng hợp đồng nhượng quyền thương mại.';
      break;
  }

  const taxableBase = input.exempt ? 0 : Math.max(0, v - cost - threshold);
  const pit = unsupported ? null : roundVnd(taxableBase * rate);

  return {
    category: input.category,
    pitTax: pit,
    vatTax: 0,
    totalTax: pit,
    taxableBase,
    rateLabel: unsupported ? 'Không áp dụng kỳ cũ' : `${(rate * 100).toLocaleString('vi-VN')}%`,
    formulaLabel: unsupported
      ? 'Kỳ trước 01/07/2026 cần xác định giá vốn theo hồ sơ'
      : `${taxableBase.toLocaleString('vi-VN')} ₫ × ${(rate * 100).toLocaleString('vi-VN')}%`,
    netAfterTax: pit === null ? null : v - pit,
    unsupported,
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
