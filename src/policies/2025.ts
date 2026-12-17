import type { YearPolicyRecord } from './types';

export const POLICY_2025: YearPolicyRecord = {
  year: 2025,
  version: 'VN-PIT-2025.1',
  effectiveFrom: '2025-01-01',
  effectiveTo: '2025-12-31',
  selfDeduction: 11_000_000,
  dependentDeduction: 4_400_000,
  dependentIncomeLimit: 1_000_000,
  refEarly: 2_340_000,
  refLate: 2_340_000,
  thresholdEarly: 2_000_000,
  thresholdLate: 2_000_000,
  pensionCap: 1_000_000,
  minimumWage: [4_960_000, 4_410_000, 3_860_000, 3_450_000],
  medicalCap: 0,
  educationCap: 0,
  otherIncomeThresholdEarly: 10_000_000,
  otherIncomeThresholdLate: 10_000_000,
  bands: [
    { limit: 5_000_000, rate: 0.05 },
    { limit: 10_000_000, rate: 0.1 },
    { limit: 18_000_000, rate: 0.15 },
    { limit: 32_000_000, rate: 0.2 },
    { limit: 52_000_000, rate: 0.25 },
    { limit: 80_000_000, rate: 0.3 },
    { limit: Infinity, rate: 0.35 },
  ],
  legalSummary:
    'Biểu thuế lũy tiến 7 bậc, giảm trừ bản thân 11 triệu, người phụ thuộc 4,4 triệu, trần BHXH/BHYT 46,8 triệu (20×2,34 triệu).',
  references: [
    {
      code: 'TT 111/2013/TT-BTC',
      title: 'Hướng dẫn thực hiện Luật Thuế TNCN (kỳ cũ)',
      url: 'https://xaydungchinhsach.chinhphu.vn/quy-dinh-moi-ve-khau-tru-thue-thu-nhap-ca-nhan-119260703150410707.htm',
    },
    {
      code: 'Luật BHXH 41/2024/QH15',
      title: 'Luật Bảo hiểm xã hội 2024',
      url: 'https://xaydungchinhsach.chinhphu.vn/toan-van-luat-so-41-2024-qh15-bao-hiem-xa-hoi-119240723163650489.htm',
    },
    {
      code: 'Luật Công đoàn 50/2024/QH15',
      title: 'Kinh phí công đoàn 2% quỹ lương đóng BHXH',
      url: 'https://xaydungchinhsach.chinhphu.vn/quy-dinh-moi-ve-mien-giam-tam-dung-dong-kinh-phi-cong-doan-119241216121905197.htm',
    },
  ],
};
