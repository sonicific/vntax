import type { YearPolicyRecord } from './types';

export const POLICY_2027: YearPolicyRecord = {
  year: 2027,
  version: 'VN-PIT-2027.1',
  effectiveFrom: '2027-01-01',
  effectiveTo: '2027-12-31',
  selfDeduction: 15_500_000,
  dependentDeduction: 6_200_000,
  dependentIncomeLimit: 3_000_000,
  // Chưa có quyết định mới thay đổi mức tham chiếu 2027 — tạm giữ 2,53 triệu (người dùng có thể tùy chỉnh)
  refEarly: 2_530_000,
  refLate: 2_530_000,
  refNote:
    'Chưa có văn bản chính thức điều chỉnh mức tham chiếu năm 2027; hệ thống tạm giữ mức 2,53 triệu đồng/tháng (trần BHXH/BHYT 50,6 triệu) theo hiện hành.',
  thresholdEarly: 5_000_000,
  thresholdLate: 5_000_000,
  pensionCap: 3_000_000,
  // NĐ 399/2026/NĐ-CP (ban hành 02/11/2026, hiệu lực 01/01/2027)
  minimumWage: [5_700_000, 5_080_000, 4_450_000, 4_040_000],
  medicalCap: 23_000_000,
  educationCap: 24_000_000,
  otherIncomeThresholdEarly: 20_000_000,
  otherIncomeThresholdLate: 20_000_000,
  // Tiếp tục ngưỡng 1 tỷ (NĐ 141/2026) và giảm 30% TNCN kinh doanh hết 2027 (NQ 43/2026 & NĐ 398/2026)
  businessRevenueThreshold: 1_000_000_000,
  businessExcessOnlyPit: true,
  businessPitReductionRate: 0.3,
  businessPitReductionRevenueCap: 10_000_000_000,
  householdRevenueMethodCap: 3_000_000_000,
  householdProfitBrackets: [
    { maxRevenue: 3_000_000_000, rate: 0.15 },
    { maxRevenue: 50_000_000_000, rate: 0.17 },
    { maxRevenue: Infinity, rate: 0.2 },
  ],
  mealAllowanceExemptEarly: 1_200_000,
  mealAllowanceExemptLate: 1_200_000,
  monthlyOtCapStandard: 40,
  monthlyOtCapSpecial: 60,
  fullOtExemptInLimit: true,
  // Luật sửa đổi BLLĐ hiệu lực 01/03/2027: 13 ngày nghỉ lễ (thêm 24/11 và 27/07)
  publicHolidayDays: 13,
  // NĐ 424/2026/NĐ-CP: giảm quỹ TNLĐ-BNN từ 0,5% xuống 0,3% từ 01/02/2027 đến 31/12/2027
  employerAccidentRateJan: 0.5,
  employerAccidentRateFebDec: 0.3,
  stockRate: 0.001,
  propertyRate: 0.02,
  capitalRate: 0.05,
  fundRateEarly: 0.025,
  fundRateLate: 0.025,
  capitalGainRate: 0.2,
  capitalGainUnknownRate: 0.02,
  prizeRate: 0.1,
  giftRate: 0.1,
  royaltyRate: 0.05,
  franchiseRate: 0.05,
  digitalAssetRate: 0.001,
  specialAssetRate: 0.05,
  bands: [
    { limit: 10_000_000, rate: 0.05 },
    { limit: 30_000_000, rate: 0.1 },
    { limit: 60_000_000, rate: 0.2 },
    { limit: 100_000_000, rate: 0.3 },
    { limit: Infinity, rate: 0.35 },
  ],
  legalSummary:
    'Từ 01/01/2027: LTTV mới 5,70 / 5,08 / 4,45 / 4,04 triệu (NĐ 399/2026, trần BHTN Vùng I 114 triệu). Từ 01/02/2027: quỹ TNLĐ-BNN giảm còn 0,3% (NĐ 424/2026). Từ 01/03/2027: Luật sửa đổi BHXH 53/2026/QH16 và 13 ngày nghỉ lễ/năm. Giảm 30% TNCN kinh doanh ≤ 10 tỷ tiếp tục áp dụng cả năm 2027.',
  references: [
    {
      code: 'NĐ 399/2026/NĐ-CP',
      title: 'Mức lương tối thiểu vùng áp dụng từ 01/01/2027 (5,70 / 5,08 / 4,45 / 4,04 triệu)',
      url: 'https://xaydungchinhsach.chinhphu.vn/nghi-dinh-so-399-2026-nd-cp-quy-dinh-muc-luong-toi-thieu-tu-01-01-2027-11926110315241276.htm',
    },
    {
      code: 'NĐ 424/2026/NĐ-CP',
      title: 'Giảm mức đóng quỹ BHTNLĐ-BNN từ 0,5% xuống 0,3% (01/02/2027 – 31/12/2027)',
      url: 'https://amis.misa.vn/305805/nghi-dinh-424-2026-nd-cp/',
    },
    {
      code: 'Luật 53/2026/QH16',
      title: 'Luật sửa đổi, bổ sung Luật Bảo hiểm xã hội (hiệu lực 01/03/2027)',
      url: 'https://thuvienphapluat.vn/phap-luat-doanh-nghiep/bai-viet/luat-sua-doi-luat-bao-hiem-xa-hoi-2026-va-diem-moi-tu-0132027-51491.html',
    },
    {
      code: 'Luật sửa đổi BLLĐ (21/11/2026)',
      title: 'Bổ sung 2 ngày nghỉ lễ hưởng nguyên lương (24/11 và 27/07 — tổng 13 ngày/năm từ 01/03/2027)',
      url: 'https://cafef.vn/nguoi-lao-dong-co-them-2-ngay-nghi-le-hang-nam-huong-nguyen-luong-18826112114295241.chn',
    },
    {
      code: 'NQ 43/2026/QH16 & NĐ 398/2026/NĐ-CP',
      title: 'Tiếp tục giảm 30% thuế TNCN từ kinh doanh năm 2027 (doanh thu ≤ 10 tỷ)',
      url: 'https://thuvienphapluat.vn/phap-luat/ho-tro-phap-luat/nghi-dinh-3982026ndcp-quy-dinh-chi-tiet-nghi-quyet-432026qh16-ve-giam-thue-tncn-tndn-co-noi-dung-na-299189.html',
    },
  ],
};
