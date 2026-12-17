import type { PolicyUpdateItem } from './types';

export const POLICY_UPDATES: PolicyUpdateItem[] = [
  {
    id: 'nd-399-2026',
    documentCode: 'NĐ 399/2026/NĐ-CP',
    title: 'Mức lương tối thiểu vùng áp dụng từ 01/01/2027',
    issuedDate: '03/11/2026',
    effectiveDate: '01/01/2027',
    status: 'Draft',
    impactedFormulas: ['Trần BHTN (20× LTTV)', 'Trần trợ cấp thất nghiệp (5× LTTV)', 'Cảnh báo căn cứ BH thấp hơn tối thiểu vùng'],
    summary:
      'Quy định lương tối thiểu tháng vùng I–IV lần lượt: 5,70 / 5,08 / 4,45 / 4,04 triệu đồng. Chưa kích hoạt bộ tính 2027 cho đến khi xác nhận đủ thông số tham chiếu 2027.',
    changesFromPrevious: 'Vùng I tăng từ 5,31 triệu → 5,70 triệu (+7,34%); trần BHTN dự kiến tăng lên 114 triệu.',
    sourceUrl:
      'https://xaydungchinhsach.chinhphu.vn/nghi-dinh-so-399-2026-nd-cp-quy-dinh-muc-luong-toi-thieu-tu-01-01-2027-11926110315241276.htm',
  },
  {
    id: 'cv-47199-2026',
    documentCode: 'CV 47199/HAN-QLDN5',
    title: 'Hướng dẫn hồ sơ giảm trừ chi phí y tế và giáo dục',
    issuedDate: '23/09/2026',
    effectiveDate: 'Kỳ quyết toán 2026',
    status: 'Published',
    impactedFormulas: ['Quyết toán năm 2026 (trần y tế 23 triệu, giáo dục 24 triệu)', 'Ước tính hoàn thuế'],
    summary:
      'Quy định danh mục hóa đơn, bảng kê khám chữa bệnh trong phạm vi BHYT và chứng từ học phí tại cơ sở trong nước đủ điều kiện giảm trừ khi tự quyết toán năm.',
    changesFromPrevious: 'Bổ sung mới hoàn toàn cho kỳ tính thuế 2026 (2025 không áp dụng giảm trừ y tế/giáo dục).',
    sourceUrl:
      'https://xaydungchinhsach.chinhphu.vn/nguoi-nop-thue-can-chuan-bi-gi-de-chi-phi-y-te-giao-duc-duoc-giam-tru-khi-tinh-thue-tncn-119260923170826068.htm',
  },
  {
    id: 'bhxh-ref-h2-2026',
    documentCode: 'BHXH VN (H2/2026)',
    title: 'Điều chỉnh mức tham chiếu và trần đóng BHXH/BHYT từ 01/07/2026',
    issuedDate: '01/07/2026',
    effectiveDate: '01/07/2026',
    status: 'Published',
    impactedFormulas: ['Trần BHXH NLĐ/DN', 'Trần BHYT NLĐ/DN', 'Trần TNLĐ-BNN & KPCĐ'],
    summary:
      'Mức tham chiếu tăng từ 2,34 triệu lên 2,53 triệu đồng/tháng. Trần tiền lương đóng BHXH và BHYT (20 lần mức tham chiếu) tăng từ 46,8 triệu lên 50,6 triệu đồng.',
    changesFromPrevious: 'H1/2026 (Tháng 1–6): 46,8 triệu → H2/2026 (Tháng 7–12): 50,6 triệu.',
    sourceUrl:
      'https://baohiemxahoi.gov.vn/tintuc/pages/hoat-dong-bhxh-viet-nam.aspx?CateID=52&ItemID=26780',
  },
  {
    id: 'nd-253-2026',
    documentCode: 'NĐ 253/2026/NĐ-CP & TT 87/2026',
    title: 'Hướng dẫn chi tiết Luật Thuế TNCN, ngưỡng khấu trừ 10% & người phụ thuộc',
    issuedDate: '03/07/2026',
    effectiveDate: '01/07/2026 (tiền lương áp dụng cả năm 2026)',
    status: 'Published',
    impactedFormulas: [
      'Khấu trừ 10% vãng lai (≥ 5 triệu từ 07/2026)',
      'Giảm trừ BHXH/BHYT tự nguyện',
      'Ngưỡng thu nhập NPT ≤ 3 triệu/tháng',
      'Thuế ngoài tiền lương (ngưỡng 20 triệu)',
      'Tách quyết toán nguồn phụ ≤ 15 triệu/tháng (Điều 51)',
    ],
    summary:
      'Chi tiết hóa khấu trừ 10% với ngưỡng mới 5 triệu/lần từ 07/2026, quyền yêu cầu khấu trừ dưới ngưỡng, mức thu nhập bình quân NPT ≤ 3 triệu/tháng và trần giảm trừ hưu trí/nhân thọ gộp 3 triệu/tháng.',
    changesFromPrevious:
      'Ngưỡng khấu trừ 10%: 2 triệu → 5 triệu; Thu nhập NPT: 1 triệu → 3 triệu; Ngưỡng thưởng/quà tặng/bản quyền: 10 triệu → 20 triệu.',
    sourceUrl: 'https://chinhphu.vn/?classid=0&docid=218684&pageid=27160',
  },
  {
    id: 'luat-109-2025',
    documentCode: 'Luật 109/2025/QH15',
    title: 'Luật Thuế thu nhập cá nhân mới — Biểu thuế 5 bậc & Giảm trừ gia cảnh mới',
    issuedDate: '12/2025',
    effectiveDate: '01/01/2026 (tiền lương) / 01/07/2026 (khác)',
    status: 'Published',
    impactedFormulas: ['Biểu thuế lũy tiến 5 bậc', 'Giảm trừ bản thân 15,5tr', 'Giảm trừ NPT 6,2tr', 'Miễn thuế OT 2026'],
    summary:
      'Thu gọn biểu thuế lũy tiến từ 7 bậc xuống 5 bậc (5%, 10%, 20%, 30%, 35%) với khoảng thu nhập tính thuế rộng hơn; nâng giảm trừ bản thân lên 15,5 triệu và NPT lên 6,2 triệu/tháng.',
    changesFromPrevious:
      '2025: 7 bậc (5–35%), 11tr/4,4tr → 2026: 5 bậc (5/10/20/30/35%), 15,5tr/6,2tr.',
    sourceUrl:
      'https://xaydungchinhsach.chinhphu.vn/gioi-thieu-luat-thue-thu-nhap-ca-nhan-so-109-2025-qh15-119260123145437408.htm',
  },
  {
    id: 'nd-293-2025',
    documentCode: 'NĐ 293/2025/NĐ-CP',
    title: 'Mức lương tối thiểu vùng đối với người lao động năm 2026',
    issuedDate: '10/11/2025',
    effectiveDate: '01/01/2026',
    status: 'Published',
    impactedFormulas: ['Trần BHTN 2026', 'Trần trợ cấp thất nghiệp 2026'],
    summary:
      'Quy định mức lương tối thiểu vùng I–IV năm 2026 là 5,31 / 4,73 / 4,14 / 3,70 triệu đồng/tháng.',
    changesFromPrevious: 'Vùng I tăng từ 4,96 triệu (2025) → 5,31 triệu (2026).',
    sourceUrl:
      'https://xaydungchinhsach.chinhphu.vn/nghi-dinh-so-293-2025-nd-cp-quy-dinh-muc-luong-toi-thieu-doi-voi-nguoi-lao-dong-lam-viec-theo-hop-dong-lao-dong-119251110172808433.htm',
  },
];

export interface PolicyDiffRow {
  parameter: string;
  v2025: string;
  v2026: string;
  note: string;
}

export const POLICY_DIFF_2025_2026: PolicyDiffRow[] = [
  { parameter: 'Giảm trừ bản thân', v2025: '11.000.000 ₫/tháng', v2026: '15.500.000 ₫/tháng', note: '+40,9% (cả kỳ 2026)' },
  { parameter: 'Giảm trừ người phụ thuộc', v2025: '4.400.000 ₫/tháng', v2026: '6.200.000 ₫/tháng', note: '+40,9% (cả kỳ 2026)' },
  { parameter: 'Thu nhập tối đa NPT', v2025: '≤ 1.000.000 ₫/tháng', v2026: '≤ 3.000.000 ₫/tháng', note: 'Theo TT 87/2026' },
  { parameter: 'Biểu thuế lũy tiến', v2025: '7 bậc (5% → 35%)', v2026: '5 bậc (5/10/20/30/35%)', note: 'Bậc 1 tới 10tr, bậc 5 > 100tr' },
  { parameter: 'Trần BHXH / BHYT', v2025: '46.800.000 ₫', v2026: '46,8tr (H1) / 50,6tr (H2)', note: 'Đổi từ 01/07/2026' },
  { parameter: 'Lương tối thiểu Vùng I', v2025: '4.960.000 ₫', v2026: '5.310.000 ₫', note: 'Trần BHTN Vùng I: 106,2tr' },
  { parameter: 'Khấu trừ 10% vãng lai', v2025: '≥ 2.000.000 ₫/lần', v2026: '≥ 2tr (H1) / ≥ 5tr (H2)', note: 'Từ 07/2026 cho phép yêu cầu dưới ngưỡng' },
  { parameter: 'Hưu trí / nhân thọ gộp', v2025: '1.000.000 ₫/tháng', v2026: '3.000.000 ₫/tháng', note: '2026 gộp hưu trí & nhân thọ đủ ĐK' },
  { parameter: 'Giảm trừ Y tế / Giáo dục', v2025: 'Không áp dụng', v2026: '23tr / 24tr mỗi năm', note: 'Chỉ áp dụng khi tự quyết toán năm' },
  { parameter: 'Ngưỡng thưởng / quà / bản quyền', v2025: 'Vượt 10.000.000 ₫', v2026: 'Vượt 20.000.000 ₫ (từ 07/2026)', note: 'Tính theo từng lần / hợp đồng' },
];
