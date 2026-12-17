import type { YearPolicyRecord } from './types';

export const POLICY_2026: YearPolicyRecord = {
  year: 2026,
  version: 'VN-PIT-2026.1',
  effectiveFrom: '2026-01-01',
  effectiveTo: '2026-12-31',
  selfDeduction: 15_500_000,
  dependentDeduction: 6_200_000,
  dependentIncomeLimit: 3_000_000,
  refEarly: 2_340_000,
  refLate: 2_530_000,
  thresholdEarly: 2_000_000,
  thresholdLate: 5_000_000,
  pensionCap: 3_000_000,
  minimumWage: [5_310_000, 4_730_000, 4_140_000, 3_700_000],
  medicalCap: 23_000_000,
  educationCap: 24_000_000,
  otherIncomeThresholdEarly: 10_000_000,
  otherIncomeThresholdLate: 20_000_000,
  bands: [
    { limit: 10_000_000, rate: 0.05 },
    { limit: 30_000_000, rate: 0.1 },
    { limit: 60_000_000, rate: 0.2 },
    { limit: 100_000_000, rate: 0.3 },
    { limit: Infinity, rate: 0.35 },
  ],
  legalSummary:
    'Biểu thuế lũy tiến 5 bậc (Luật 109/2025), giảm trừ bản thân 15,5 triệu, NPT 6,2 triệu. Từ 01/07/2026: mức tham chiếu 2,53 triệu (trần BHXH/BHYT 50,6 triệu), ngưỡng khấu trừ 10% lên 5 triệu.',
  references: [
    {
      code: 'Luật 109/2025/QH15',
      title: 'Luật Thuế thu nhập cá nhân 2025 (Biểu thuế 5 bậc)',
      url: 'https://xaydungchinhsach.chinhphu.vn/gioi-thieu-luat-thue-thu-nhap-ca-nhan-so-109-2025-qh15-119260123145437408.htm',
    },
    {
      code: 'NĐ 253/2026/NĐ-CP',
      title: 'Nghị định hướng dẫn thi hành Luật Thuế TNCN',
      url: 'https://chinhphu.vn/?classid=0&docid=218684&pageid=27160',
    },
    {
      code: 'TT 87/2026',
      title: 'Điều kiện thu nhập người phụ thuộc (≤ 3 triệu/tháng)',
      url: 'https://xaydungchinhsach.chinhphu.vn/muc-thu-nhap-cua-nguoi-phu-thuoc-ma-nguoi-nop-thue-duoc-ap-dung-giam-tru-gia-canh-119260707113118697.htm',
    },
    {
      code: 'NĐ 293/2025/NĐ-CP',
      title: 'Mức lương tối thiểu vùng áp dụng từ 01/01/2026',
      url: 'https://xaydungchinhsach.chinhphu.vn/nghi-dinh-so-293-2025-nd-cp-quy-dinh-muc-luong-toi-thieu-doi-voi-nguoi-lao-dong-lam-viec-theo-hop-dong-lao-dong-119251110172808433.htm',
    },
    {
      code: 'BHXH Việt Nam (07/2026)',
      title: 'Trần đóng BHXH/BHYT 50,6 triệu từ 01/07/2026',
      url: 'https://baohiemxahoi.gov.vn/tintuc/pages/hoat-dong-bhxh-viet-nam.aspx?CateID=52&ItemID=26780',
    },
    {
      code: 'NĐ 374/2025/NĐ-CP',
      title: 'Quy định về mức đóng và hưởng Bảo hiểm thất nghiệp',
      url: 'https://cms.baochinhphu.vn/quy-dinh-moi-ve-muc-dong-va-huong-bao-hiem-that-nghiep-102260107171705469.htm',
    },
    {
      code: 'CV 47199/HAN-QLDN5',
      title: 'Hồ sơ giảm trừ chi phí y tế (23tr) và giáo dục (24tr)',
      url: 'https://xaydungchinhsach.chinhphu.vn/nguoi-nop-thue-can-chuan-bi-gi-de-chi-phi-y-te-giao-duc-duoc-giam-tru-khi-tinh-thue-tncn-119260923170826068.htm',
    },
    {
      code: 'Luật Việc làm 74/2025/QH15',
      title: 'Điều 38–39: Điều kiện và mức hưởng trợ cấp thất nghiệp',
      url: 'https://baochinhphu.vn/bon-dieu-kien-huong-tro-cap-that-nghiep-tu-2026-102260116155112955.htm',
    },
  ],
};
