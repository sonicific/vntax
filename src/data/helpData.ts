export interface HelpEntry {
  title: string;
  body: string;
  example?: string;
  sourceKey?: string;
}

export const HELP_SOURCES: Record<string, { title: string; url: string }> = {
  wage: {
    title: 'Điều 46 NĐ 253/2026; Luật 109/2025/QH15',
    url: 'https://xaydungchinhsach.chinhphu.vn/thue-thu-nhap-ca-nhan-doi-voi-thu-nhap-tu-tien-luong-tien-cong-119260703141953435.htm',
  },
  decree: {
    title: 'Nghị định 253/2026/NĐ-CP — toàn văn tra cứu',
    url: 'https://thuvienphapluat.vn/van-ban/Thue-Phi-Le-Phi/Nghi-dinh-253-2026-ND-CP-huong-dan-Luat-Thue-thu-nhap-ca-nhan-699193.aspx?tab=2',
  },
  withhold: {
    title: 'Điều 50 NĐ 253/2026; kỳ cũ: TT 111/2013',
    url: 'https://xaydungchinhsach.chinhphu.vn/quy-dinh-moi-ve-khau-tru-thue-thu-nhap-ca-nhan-119260703150410707.htm',
  },
  insurance: {
    title: 'BHXH Việt Nam — trần đóng từ 01/07/2026',
    url: 'https://baohiemxahoi.gov.vn/tintuc/pages/hoat-dong-bhxh-viet-nam.aspx?CateID=52&ItemID=26780',
  },
  region: {
    title: 'NĐ 293/2025/NĐ-CP — Lương tối thiểu vùng 2026',
    url: 'https://xaydungchinhsach.chinhphu.vn/nghi-dinh-so-293-2025-nd-cp-quy-dinh-muc-luong-toi-thieu-doi-voi-nguoi-lao-dong-lam-viec-theo-hop-dong-lao-dong-119251110172808433.htm',
  },
  dependent: {
    title: 'Điều 47 NĐ 253 và TT 87/2026',
    url: 'https://xaydungchinhsach.chinhphu.vn/muc-thu-nhap-cua-nguoi-phu-thuoc-ma-nguoi-nop-thue-duoc-ap-dung-giam-tru-gia-canh-119260707113118697.htm',
  },
  unemployment: {
    title: 'NĐ 374/2025/NĐ-CP & Luật Việc làm 74/2025',
    url: 'https://cms.baochinhphu.vn/quy-dinh-moi-ve-muc-dong-va-huong-bao-hiem-that-nghiep-102260107171705469.htm',
  },
  union: {
    title: 'Luật Công đoàn 50/2024/QH15',
    url: 'https://xaydungchinhsach.chinhphu.vn/quy-dinh-moi-ve-mien-giam-tam-dung-dong-kinh-phi-cong-doan-119241216121905197.htm',
  },
  medical: {
    title: 'CV 47199/HAN-QLDN5; Điều 49 NĐ 253',
    url: 'https://xaydungchinhsach.chinhphu.vn/nguoi-nop-thue-can-chuan-bi-gi-de-chi-phi-y-te-giao-duc-duoc-giam-tru-khi-tinh-thue-tncn-119260923170826068.htm',
  },
};

export const HELP_DATA: Record<string, HelpEntry> = {
  general: {
    title: 'Hướng dẫn sử dụng TaxLab VN',
    body: '1. Chọn năm (2025 / 2026 / 2027), tháng, vùng và chế độ Gross → Net hoặc Net → Gross.\n2. Nhập thu nhập, phụ cấp, tiền ăn giữa ca (tự tách miễn thuế), người phụ thuộc và căn cứ bảo hiểm.\n3. Mở "Giải thích cách tính" (Calculation Audit Trail) để kiểm tra chi tiết từng bước và căn cứ pháp lý.\n4. Tạo phiếu lương PDF (Payslip), tính bảng lương hàng loạt (Bulk Payroll), ước tính hoàn thuế năm hoặc tính thuế hộ kinh doanh / cho thuê nhà / tài sản số.\n5. Nhấn Ctrl+K để mở Command Palette tìm nhanh mọi công cụ.',
    example: 'Mọi dữ liệu chỉ lưu trên trình duyệt của bạn (LocalStorage). Liên kết chia sẻ mã hóa trong #hash và không gửi lên máy chủ.',
    sourceKey: 'decree',
  },
  amount: {
    title: 'Lương Gross / Net mục tiêu',
    body: 'Gross là lương trước khi trừ BHXH, BHYT, BHTN và thuế TNCN. Net là số tiền mặt thực nhận cuối cùng. Khi chuyển sang Net → Gross, công cụ dùng thuật toán tìm kiếm nhị phân và kiểm tra lân cận để tìm mức Gross chính xác nhất.',
    example: 'Năm 2026, Gross 30 triệu (0 NPT) → BH 3,15 triệu, Thuế 635.000 ₫ → Net 26.215.000 ₫.',
    sourceKey: 'wage',
  },
  regime: {
    title: 'Đối tượng cư trú & loại hợp đồng',
    body: 'Cá nhân cư trú có HĐLĐ từ 3 tháng áp dụng biểu lũy tiến từng phần. Hợp đồng dưới 3 tháng hoặc không hợp đồng áp dụng khấu trừ 10% tại nguồn nếu đạt ngưỡng (2 triệu H1/2026, 5 triệu từ 07/2026). Cá nhân không cư trú chịu thuế 20% toàn phần.',
    example: 'HĐLĐ từ đủ 1 tháng vẫn có thể thuộc diện đóng BHXH bắt buộc dù tính thuế theo diện khấu trừ 10%.',
    sourceKey: 'withhold',
  },
  regAllow: {
    title: 'Phụ cấp thường xuyên (đóng BH)',
    body: 'Các khoản phụ cấp cố định gắn với quá trình làm việc (chức vụ, trách nhiệm, thâm niên...) được cộng tự động vào căn cứ đóng BH cùng lương cơ bản và chịu thuế TNCN.',
    example: 'Lương 25 triệu + phụ cấp chức vụ 5 triệu → Căn cứ BH tự động = 30 triệu.',
    sourceKey: 'wage',
  },
  mealAllowance: {
    title: 'Tiền ăn giữa ca / ăn trưa (tự tách miễn thuế)',
    body: 'Nếu doanh nghiệp chi tiền ăn giữa ca bằng tiền mặt cho người lao động, phần trong mức trần được miễn thuế TNCN, phần vượt trần cộng vào thu nhập chịu thuế. Công cụ tự động tách theo kỳ: 730.000 ₫/tháng (2025 & H1/2026) và 1.200.000 ₫/tháng (từ 01/07/2026 theo NĐ 253/2026 & năm 2027).',
    example: 'Chi tiền ăn 1.500.000 ₫ vào Tháng 10/2026 → tự động miễn thuế 1.200.000 ₫, tính thuế 300.000 ₫.',
    sourceKey: 'decree',
  },
  housing: {
    title: 'Tiền nhà, điện nước DN trả thay',
    body: 'Phần tính vào thu nhập chịu thuế theo số thực tế trả hộ nhưng tối đa không quá 15% tổng thu nhập chịu thuế phát sinh tại đơn vị (chưa bao gồm tiền nhà). Chi phí DN vẫn ghi nhận theo số thực chi.',
    example: 'TNCT trước tiền nhà 30 triệu, DN trả thuê nhà 8 triệu → tính thuế 4,5 triệu; chi phí DN vẫn 8 triệu.',
    sourceKey: 'decree',
  },
  deps: {
    title: 'Người phụ thuộc hợp lệ',
    body: 'Mỗi người phụ thuộc được giảm trừ 6,2 triệu/tháng (2026) hoặc 4,4 triệu/tháng (2025). Phải đáp ứng điều kiện quan hệ, độ tuổi, khả năng lao động và mức thu nhập bình quân tháng (≤ 3 triệu năm 2026; ≤ 1 triệu năm 2025).',
    example: 'Bạn có thể dùng công cụ "Kiểm tra NPT" ở thanh menu để rà soát hồ sơ chứng minh.',
    sourceKey: 'dependent',
  },
  baseMode: {
    title: 'Căn cứ đóng bảo hiểm',
    body: 'Tự động lấy Lương cơ bản + Phụ cấp thường xuyên đóng BH. Nếu doanh nghiệp đóng theo mức lương vùng hoặc mức hợp đồng riêng, chọn "Mức lương đóng riêng". Hệ thống tự động áp trần 20× mức tham chiếu (BHXH/BHYT) và 20× LTTV (BHTN).',
    example: 'Từ 01/07/2026: trần BHXH/BHYT tăng từ 46,8 triệu lên 50,6 triệu đồng.',
    sourceKey: 'insurance',
  },
  amed: {
    title: 'Giảm trừ chi phí Y tế & Giáo dục (2026)',
    body: 'Từ kỳ quyết toán 2026, cá nhân được giảm trừ chi phí khám chữa bệnh trong nước thuộc danh mục BHYT (tối đa 23 triệu/năm) và chi phí giáo dục đào tạo trong nước (tối đa 24 triệu/năm) có đủ hóa đơn, chứng từ hợp lệ. Áp dụng khi tự quyết toán trực tiếp.',
    example: 'Chi y tế 30 triệu đủ điều kiện → chỉ giảm trừ tối đa 23 triệu vào thu nhập tính thuế (không phải hoàn 23 triệu tiền mặt).',
    sourceKey: 'medical',
  },
};
