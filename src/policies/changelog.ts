import type { PolicyUpdateItem } from './types';

export const POLICY_UPDATES: PolicyUpdateItem[] = [
  {
    id: 'nd-424-2026',
    documentCode: 'NĐ 424/2026/NĐ-CP',
    title: 'Giảm mức đóng Quỹ bảo hiểm tai nạn lao động, bệnh nghề nghiệp xuống 0,3%',
    issuedDate: '27/11/2026',
    effectiveDate: '01/02/2027 – 31/12/2027',
    status: 'Published',
    impactedFormulas: ['TNLĐ-BNN phía Doanh nghiệp (0,5% → 0,3%)', 'Tổng chi phí Doanh nghiệp (T2–T12/2027)'],
    summary:
      'Giảm mức đóng bắt buộc của người sử dụng lao động vào Quỹ BHTNLĐ-BNN từ 0,5% xuống 0,3% trên quỹ lương đóng BHXH từ 01/02/2027 đến hết 31/12/2027. Doanh nghiệp nhỏ mới chuyển đổi từ hộ kinh doanh (1–10 LĐ) được áp dụng 0% trong 12 tháng.',
    changesFromPrevious: 'Từ 01/02/2027: TNLĐ-BNN giảm từ 0,5% xuống 0,3%; Tháng 1/2027 vẫn áp dụng 0,5%.',
    sourceUrl: 'https://amis.misa.vn/305805/nghi-dinh-424-2026-nd-cp/',
  },
  {
    id: 'luat-bhxh-53-2026',
    documentCode: 'Luật 53/2026/QH16 & Luật sửa đổi BLLĐ',
    title: 'Luật sửa đổi Luật BHXH 2026 & bổ sung 2 ngày nghỉ lễ hưởng nguyên lương',
    issuedDate: '21/11/2026',
    effectiveDate: '01/03/2027',
    status: 'Published',
    impactedFormulas: ['Số ngày nghỉ lễ hưởng nguyên lương (11 → 13 ngày/năm)', 'Tính lương hưu & ủy quyền nhận BHXH'],
    summary:
      'Từ 01/03/2027: luật hóa thêm 2 ngày nghỉ lễ hưởng nguyên lương là 24/11 (Ngày Văn hóa Việt Nam) và 27/07 (Ngày Tổ quốc tri ân — Thương binh, Liệt sĩ), nâng tổng ngày nghỉ lễ lên 13 ngày/năm. Luật BHXH sửa đổi bỏ giới hạn 12 tháng ủy quyền nhận lương hưu và điều chỉnh cách cộng tháng lẻ khi nghỉ hưu.',
    changesFromPrevious: 'Số ngày nghỉ lễ hưởng nguyên lương: 11 ngày (2025) → 13 ngày (từ 01/03/2027).',
    sourceUrl: 'https://thuvienphapluat.vn/phap-luat-doanh-nghiep/bai-viet/luat-sua-doi-luat-bao-hiem-xa-hoi-2026-va-diem-moi-tu-0132027-51491.html',
  },
  {
    id: 'nd-399-2026',
    documentCode: 'NĐ 399/2026/NĐ-CP',
    title: 'Mức lương tối thiểu vùng áp dụng từ 01/01/2027',
    issuedDate: '02/11/2026',
    effectiveDate: '01/01/2027',
    status: 'Published',
    impactedFormulas: ['Trần BHTN 2027 (20× LTTV)', 'Trần trợ cấp thất nghiệp 2027 (5× LTTV)', 'Cảnh báo căn cứ BH thấp hơn LTTV'],
    summary:
      'Chính thức quy định mức lương tối thiểu tháng vùng I–IV năm 2027 lần lượt là 5,70 / 5,08 / 4,45 / 4,04 triệu đồng (theo giờ: 27.400 / 24.400 / 21.400 / 19.400 ₫). Mức tham chiếu 2027 chưa có quyết định thay đổi mới nên hệ thống tạm giữ 2,53 triệu.',
    changesFromPrevious: 'Vùng I tăng từ 5,31 triệu → 5,70 triệu (+7,34%); trần BHTN Vùng I tăng từ 106,2tr → 114tr.',
    sourceUrl:
      'https://xaydungchinhsach.chinhphu.vn/nghi-dinh-so-399-2026-nd-cp-quy-dinh-muc-luong-toi-thieu-tu-01-01-2027-11926110315241276.htm',
  },
  {
    id: 'nq-43-nd-398-2026',
    documentCode: 'NQ 43/2026/QH16 & NĐ 398/2026/NĐ-CP',
    title: 'Giảm 30% thuế TNCN đối với thu nhập từ sản xuất, kinh doanh năm 2026–2027',
    issuedDate: '29/10/2026',
    effectiveDate: 'Kỳ tính thuế 2026 & 2027',
    status: 'Published',
    impactedFormulas: ['Thuế TNCN Hộ kinh doanh (≤ 10 tỷ/năm)', 'Thuế TNCN Cho thuê nhà / tài sản (≤ 10 tỷ/năm)'],
    summary:
      'Giảm 30% số thuế TNCN phải nộp trong năm 2026 và 2027 cho cá nhân cư trú có hoạt động sản xuất, kinh doanh (bao gồm hộ kinh doanh và cho thuê tài sản) có tổng doanh thu năm không quá 10 tỷ đồng. Không áp dụng đối với thu nhập từ tiền lương, tiền công.',
    changesFromPrevious: 'Mới ban hành cho kỳ tính thuế 2026 và 2027; kê khai giảm thuế kèm Mẫu số 01 theo NĐ 398/2026.',
    sourceUrl:
      'https://thuvienphapluat.vn/phap-luat/ho-tro-phap-luat/nghi-dinh-3982026ndcp-quy-dinh-chi-tiet-nghi-quyet-432026qh16-ve-giam-thue-tncn-tndn-co-noi-dung-na-299189.html',
  },
  {
    id: 'nd-141-2026',
    documentCode: 'NĐ 141/2026/NĐ-CP',
    title: 'Nâng ngưỡng miễn thuế hộ kinh doanh & cho thuê tài sản lên 1 tỷ đồng/năm',
    issuedDate: '2026',
    effectiveDate: '01/01/2026',
    status: 'Published',
    impactedFormulas: [
      'Ngưỡng miễn GTGT & TNCN hộ kinh doanh / cho thuê nhà (1 tỷ/năm)',
      'Thuế TNCN theo doanh thu chỉ tính trên phần vượt 1 tỷ',
      'Thuế TNCN theo lợi nhuận (15% / 17% / 20%)',
    ],
    summary:
      'Áp dụng từ đầu năm 2026: hộ kinh doanh và cá nhân cho thuê nhà có doanh thu năm ≤ 1 tỷ đồng được miễn hoàn toàn GTGT và TNCN. Khi vượt 1 tỷ đồng: GTGT tính trên toàn bộ doanh thu, còn TNCN (nếu tính theo tỷ lệ doanh thu) chỉ tính trên phần vượt 1 tỷ; hoặc chọn tính theo lợi nhuận 15% (1–3 tỷ), 17% (3–50 tỷ), 20% (> 50 tỷ).',
    changesFromPrevious: 'Ngưỡng miễn thuế tăng từ 100 triệu/năm (2025) lên 1 tỷ đồng/năm ngay từ 01/01/2026; bỏ thuế khoán và lệ phí môn bài.',
    sourceUrl:
      'https://tapchicongthuong.vn/chinh-thuc--nang-nguong-chiu-thue-voi-ho-kinh-doanh-len-1-ty-dong-nam--ap-dung-tu-1-1-2026-514336.htm',
  },
  {
    id: 'cv-47199-2026',
    documentCode: 'CV 47199/HAN-QLDN5',
    title: 'Hướng dẫn hồ sơ giảm trừ chi phí y tế và giáo dục',
    issuedDate: '23/09/2026',
    effectiveDate: 'Kỳ quyết toán 2026 trở đi',
    status: 'Published',
    impactedFormulas: ['Quyết toán năm 2026–2027 (trần y tế 23 triệu, giáo dục 24 triệu)', 'Ước tính hoàn thuế'],
    summary:
      'Quy định danh mục hóa đơn, bảng kê khám chữa bệnh trong phạm vi BHYT và chứng từ học phí tại cơ sở trong nước đủ điều kiện giảm trừ khi tự quyết toán năm.',
    changesFromPrevious: 'Bổ sung mới hoàn toàn từ kỳ tính thuế 2026 (2025 không áp dụng giảm trừ y tế/giáo dục).',
    sourceUrl:
      'https://xaydungchinhsach.chinhphu.vn/nguoi-nop-thue-can-chuan-bi-gi-de-chi-phi-y-te-giao-duc-duoc-giam-tru-khi-tinh-thue-tncn-119260923170826068.htm',
  },
  {
    id: 'luat-dan-so-2025',
    documentCode: 'Luật Dân số 2025',
    title: 'Tăng thời gian nghỉ thai sản khi sinh con thứ hai (mẹ 7 tháng, cha 10 ngày)',
    issuedDate: '2025',
    effectiveDate: '01/07/2026',
    status: 'Published',
    impactedFormulas: ['Số tháng nghỉ thai sản lao động nữ (6 → 7 tháng)', 'Số ngày nghỉ thai sản lao động nam (5 → 10 ngày làm việc)'],
    summary:
      'Từ 01/07/2026, trường hợp sinh con thứ hai (đang có 1 con đẻ còn sống), lao động nữ được nghỉ thai sản 7 tháng và lao động nam đang đóng BHXH bắt buộc được nghỉ 10 ngày làm việc.',
    changesFromPrevious: 'Trước 01/07/2026: sinh thường mẹ nghỉ 6 tháng, cha nghỉ 5 ngày làm việc.',
    sourceUrl:
      'https://thuvienphapluat.vn/phap-luat-doanh-nghiep/bai-viet/diem-moi-ve-nghi-thai-san-theo-luat-dan-so-2025-16916.html',
  },
  {
    id: 'nd-253-2026',
    documentCode: 'NĐ 253/2026/NĐ-CP & TT 87/2026',
    title: 'Hướng dẫn Luật Thuế TNCN: tiền ăn 1,2tr, ngưỡng 5tr/20tr & thu nhập tài sản mới',
    issuedDate: '30/06/2026',
    effectiveDate: '01/07/2026 (tiền lương lũy tiến áp dụng cả năm 2026)',
    status: 'Published',
    impactedFormulas: [
      'Miễn thuế tiền ăn giữa ca 1,2 triệu/tháng',
      'Khấu trừ 10% vãng lai (≥ 5 triệu từ 07/2026)',
      'Ngưỡng thu nhập NPT ≤ 3 triệu/tháng',
      'Tài sản số (0,1%), tên miền .vn / carbon / biển số đấu giá (5% > 20tr)',
      'Giới hạn miễn thuế OT theo trần BLLĐ (40h/tháng)',
    ],
    summary:
      'Tăng mức miễn thuế tiền ăn giữa ca lên 1,2 triệu/tháng; quy định chi tiết khấu trừ 10% (ngưỡng 5 triệu), ngưỡng thu nhập NPT ≤ 3 triệu, và bổ sung thuế chuyển nhượng tài sản số (0,1%), tên miền .vn, tín chỉ carbon, biển số trúng đấu giá (5% vượt 20 triệu). Riêng vàng miếng chưa có quy định thu trong NĐ 253/2026 (chờ Nghị định riêng).',
    changesFromPrevious:
      'Tiền ăn: 730.000 ₫ → 1,2 triệu; Khấu trừ 10%: 2tr → 5tr; NPT: 1tr → 3tr; Thưởng/quà/bản quyền: 10tr → 20tr.',
    sourceUrl: 'https://chinhphu.vn/?classid=0&docid=218684&pageid=27160',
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
    id: 'luat-109-2025',
    documentCode: 'Luật 109/2025/QH15',
    title: 'Luật Thuế thu nhập cá nhân mới — Biểu thuế 5 bậc & Giảm trừ gia cảnh mới',
    issuedDate: '10/12/2025',
    effectiveDate: '01/01/2026 (tiền lương) / 01/07/2026 (khác)',
    status: 'Published',
    impactedFormulas: ['Biểu thuế lũy tiến 5 bậc', 'Giảm trừ bản thân 15,5tr', 'Giảm trừ NPT 6,2tr', 'Miễn thuế OT trong hạn mức BLLĐ'],
    summary:
      'Thu gọn biểu thuế lũy tiến từ 7 bậc xuống 5 bậc (5%, 10%, 20%, 30%, 35%); nâng giảm trừ bản thân lên 15,5 triệu và NPT lên 6,2 triệu/tháng; miễn toàn bộ tiền làm thêm giờ trong giới hạn luật lao động.',
    changesFromPrevious:
      '2025: 7 bậc (5–35%), 11tr/4,4tr → 2026: 5 bậc (5/10/20/30/35%), 15,5tr/6,2tr.',
    sourceUrl:
      'https://xaydungchinhsach.chinhphu.vn/gioi-thieu-luat-thue-thu-nhap-ca-nhan-so-109-2025-qh15-119260123145437408.htm',
  },
];

export interface PolicyDiffRow {
  parameter: string;
  v2025: string;
  v2026: string;
  v2027: string;
  note: string;
}

export const POLICY_DIFF_2025_2027: PolicyDiffRow[] = [
  {
    parameter: 'Giảm trừ bản thân / NPT',
    v2025: '11tr / 4,4tr',
    v2026: '15,5tr / 6,2tr',
    v2027: '15,5tr / 6,2tr',
    note: 'Luật 109/2025/QH15',
  },
  {
    parameter: 'Biểu thuế lũy tiến',
    v2025: '7 bậc (5% → 35%)',
    v2026: '5 bậc (5/10/20/30/35%)',
    v2027: '5 bậc (5/10/20/30/35%)',
    note: 'Bậc 1 tới 10tr, bậc 5 > 100tr',
  },
  {
    parameter: 'Trần BHXH / BHYT (20× TC)',
    v2025: '46,8 triệu',
    v2026: '46,8tr (H1) / 50,6tr (H2)',
    v2027: '50,6 triệu (tạm giữ)*',
    note: '*Chưa có QĐ đổi mức tham chiếu 2027',
  },
  {
    parameter: 'Lương tối thiểu Vùng I–IV',
    v2025: '4,96 / 4,41 / 3,86 / 3,45tr',
    v2026: '5,31 / 4,73 / 4,14 / 3,70tr',
    v2027: '5,70 / 5,08 / 4,45 / 4,04tr',
    note: 'NĐ 399/2026 từ 01/01/2027 (trần BHTN V1: 114tr)',
  },
  {
    parameter: 'Quỹ TNLĐ-BNN (DN đóng)',
    v2025: '0,5%',
    v2026: '0,5%',
    v2027: '0,5% (T1) / 0,3% (T2–T12)',
    note: 'NĐ 424/2026 từ 01/02/2027 đến 31/12/2027',
  },
  {
    parameter: 'Tiền ăn giữa ca miễn thuế',
    v2025: '730.000 ₫/tháng',
    v2026: '730k (H1) / 1,2tr (H2)',
    v2027: '1.200.000 ₫/tháng',
    note: 'NĐ 253/2026 từ 01/07/2026',
  },
  {
    parameter: 'Ngưỡng hộ KD & cho thuê nhà',
    v2025: '100 triệu/năm',
    v2026: '1 tỷ/năm (từ 01/01)',
    v2027: '1 tỷ/năm',
    note: 'NĐ 141/2026; TNCN tính phần vượt 1 tỷ',
  },
  {
    parameter: 'Giảm 30% TNCN kinh doanh',
    v2025: 'Không áp dụng',
    v2026: 'Giảm 30% (DT ≤ 10 tỷ)',
    v2027: 'Giảm 30% (DT ≤ 10 tỷ)',
    note: 'NQ 43/2026 & NĐ 398/2026 (không áp cho lương)',
  },
  {
    parameter: 'Khấu trừ 10% vãng lai',
    v2025: '≥ 2 triệu/lần',
    v2026: '≥ 2tr (H1) / ≥ 5tr (H2)',
    v2027: '≥ 5 triệu/lần',
    note: 'NĐ 253/2026 từ 01/07/2026',
  },
  {
    parameter: 'Thai sản sinh con thứ hai',
    v2025: 'Mẹ 6T · Cha 5 ngày',
    v2026: 'Từ 01/07: Mẹ 7T · Cha 10 ngày',
    v2027: 'Mẹ 7 tháng · Cha 10 ngày',
    note: 'Luật Dân số 2025',
  },
  {
    parameter: 'Ngày nghỉ lễ hưởng nguyên lương',
    v2025: '11 ngày/năm',
    v2026: '12 ngày (+24/11)',
    v2027: '13 ngày (+24/11 & 27/07)',
    note: 'Luật sửa đổi BLLĐ từ 01/03/2027',
  },
  {
    parameter: 'Tài sản số / .vn / carbon / biển số',
    v2025: 'Chưa quy định riêng',
    v2026: 'Từ 01/07: 0,1% / 5% (>20tr)',
    v2027: '0,1% (số) / 5% vượt 20tr',
    note: 'Luật 109/2025 & NĐ 253/2026 (vàng miếng chờ NĐ riêng)',
  },
];

// Backward-compatible alias
export const POLICY_DIFF_2025_2026 = POLICY_DIFF_2025_2027;
