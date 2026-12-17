export interface TaxCalendarEvent {
  id: string;
  month: string;
  deadline: string;
  title: string;
  audience: 'Cá nhân' | 'Doanh nghiệp' | 'Cả hai';
  description: string;
}

export interface GlossaryItem {
  term: string;
  category: 'Thuế TNCN' | 'Bảo hiểm' | 'Lương & HĐLĐ';
  definition: string;
  example?: string;
}

export const TAX_CALENDAR_EVENTS: TaxCalendarEvent[] = [
  {
    id: 'cal-1',
    month: 'Hàng tháng',
    deadline: 'Ngày 20 tháng sau',
    title: 'Kê khai và nộp thuế TNCN theo tháng',
    audience: 'Doanh nghiệp',
    description:
      'Áp dụng cho tổ chức chi trả thu nhập thuộc diện khai thuế TNCN theo tháng. Nộp tờ khai 05/KK-TNCN và nộp số thuế đã khấu trừ.',
  },
  {
    id: 'cal-2',
    month: 'Hàng tháng',
    deadline: 'Ngày cuối cùng của tháng',
    title: 'Đóng BHXH, BHYT, BHTN và Kinh phí công đoàn',
    audience: 'Doanh nghiệp',
    description:
      'Doanh nghiệp trích nộp phần BH bắt buộc của cả người sử dụng lao động và người lao động theo quỹ lương tháng.',
  },
  {
    id: 'cal-3',
    month: 'Hàng quý',
    deadline: 'Ngày cuối tháng đầu quý sau',
    title: 'Kê khai và nộp thuế TNCN theo quý',
    audience: 'Doanh nghiệp',
    description:
      'Hạn nộp các quý lần lượt: 30/04 (Q1), 31/07 (Q2), 31/10 (Q3), và 31/01 năm sau (Q4).',
  },
  {
    id: 'cal-4',
    month: 'Tháng 3',
    deadline: '31/03 hàng năm',
    title: 'Hạn cuối quyết toán thuế TNCN của tổ chức chi trả',
    audience: 'Doanh nghiệp',
    description:
      'Doanh nghiệp nộp hồ sơ quyết toán thuế TNCN thay cho người lao động có ủy quyền hợp lệ và cấp chứng từ khấu trừ điện tử cho nhân viên tự quyết toán.',
  },
  {
    id: 'cal-5',
    month: 'Tháng 4 – 5',
    deadline: '30/04 hàng năm (hoặc ngày làm việc kế tiếp)',
    title: 'Hạn cuối cá nhân trực tiếp quyết toán thuế TNCN',
    audience: 'Cá nhân',
    description:
      'Áp dụng với cá nhân có số thuế phải nộp thêm (trên 50.000 ₫). Cá nhân có số thuế nộp thừa đề nghị hoàn thuế có thể nộp hồ sơ sau thời hạn này mà không bị phạt chậm nộp.',
  },
  {
    id: 'cal-6',
    month: 'Tháng 7/2026',
    deadline: '01/07/2026',
    title: 'Mốc hiệu lực mới H2/2026 (BHXH & Thuế TNCN)',
    audience: 'Cả hai',
    description:
      'Trần BHXH/BHYT tăng lên 50,6 triệu (20×2,53 triệu); ngưỡng khấu trừ 10% vãng lai tăng lên 5 triệu/lần; ngưỡng thuế quà tặng/bản quyền/thưởng tăng lên 20 triệu.',
  },
  {
    id: 'cal-7',
    month: 'Tháng 12',
    deadline: '31/12 hàng năm',
    title: 'Hạn cuối đăng ký người phụ thuộc diện không nơi nương tựa',
    audience: 'Cá nhân',
    description:
      'Nhóm người phụ thuộc khác (anh/chị/em, ông/bà trực tiếp nuôi dưỡng) bắt buộc phải đăng ký chậm nhất ngày 31/12 của năm tính thuế mới được tính giảm trừ.',
  },
  {
    id: 'cal-8',
    month: 'Tháng 1/2027',
    deadline: '01/01/2027',
    title: 'Tăng lương tối thiểu vùng 2027 (NĐ 399/2026/NĐ-CP)',
    audience: 'Cả hai',
    description:
      'Lương tối thiểu vùng tăng lên 5,70 / 5,08 / 4,45 / 4,04 triệu đồng/tháng; kéo theo trần đóng BHTN Vùng I lên 114 triệu đồng/tháng và trần hưởng TCTN lên 28,5 triệu đồng/tháng.',
  },
  {
    id: 'cal-9',
    month: 'Tháng 2/2027',
    deadline: '01/02/2027 – 31/12/2027',
    title: 'Giảm mức đóng quỹ TNLĐ-BNN từ 0,5% xuống 0,3% (NĐ 424/2026)',
    audience: 'Doanh nghiệp',
    description:
      'Người sử dụng lao động được giảm tỷ lệ đóng vào Quỹ bảo hiểm tai nạn lao động, bệnh nghề nghiệp từ 0,5% xuống 0,3% trong giai đoạn 01/02/2027 – 31/12/2027 (tháng 01/2027 vẫn đóng 0,5%).',
  },
  {
    id: 'cal-10',
    month: 'Tháng 3/2027',
    deadline: '01/03/2027',
    title: 'Hiệu lực Luật BHXH sửa đổi 53/2026/QH16 & thêm 2 ngày nghỉ lễ',
    audience: 'Cả hai',
    description:
      'Luật sửa đổi Luật BHXH có hiệu lực cùng quy định bổ sung 2 ngày nghỉ lễ hưởng nguyên lương hằng năm (24/11 và 27/07), nâng tổng số ngày nghỉ lễ lên 13 ngày/năm.',
  },
];

export const TAX_GLOSSARY: GlossaryItem[] = [
  {
    term: 'Lương Gross (Tổng thu nhập gộp)',
    category: 'Lương & HĐLĐ',
    definition:
      'Tổng mức lương trước khi trừ các khoản bảo hiểm bắt buộc phần người lao động đóng (BHXH, BHYT, BHTN) và thuế thu nhập cá nhân.',
    example: 'Gross 30 triệu → sau khi trừ BH và thuế TNCN còn Net ~26,215 triệu (2026).',
  },
  {
    term: 'Lương Net (Thực nhận)',
    category: 'Lương & HĐLĐ',
    definition:
      'Số tiền mặt thực tế người lao động nhận về tài khoản sau khi đã trừ toàn bộ bảo hiểm bắt buộc, thuế TNCN và các khoản khấu trừ khác (đoàn phí, tạm ứng...).',
  },
  {
    term: 'Thu nhập chịu thuế (TNCT)',
    category: 'Thuế TNCN',
    definition:
      'Tổng tiền lương, tiền công, thưởng, phụ cấp và lợi ích bằng tiền hoặc hiện vật mà người lao động nhận được, đã loại trừ các khoản miễn thuế theo quy định pháp luật.',
  },
  {
    term: 'Thu nhập tính thuế (TNTT)',
    category: 'Thuế TNCN',
    definition:
      'Phần thu nhập còn lại dùng để nhân với biểu thuế lũy tiến từng phần. Công thức: TNTT = Thu nhập chịu thuế − Bảo hiểm bắt buộc − Giảm trừ gia cảnh − Các khoản giảm trừ hợp lệ khác.',
  },
  {
    term: 'Thuế suất cận biên (Marginal Rate)',
    category: 'Thuế TNCN',
    definition:
      'Mức thuế suất của bậc cao nhất mà phần thu nhập tăng thêm chạm tới. Không phải toàn bộ thu nhập bị nhân với mức thuế suất này.',
    example: 'Năm 2026, TNTT 15 triệu có thuế suất cận biên 10%, nhưng 10 triệu đầu vẫn chỉ chịu 5%.',
  },
  {
    term: 'Thuế suất hiệu dụng (Effective Rate)',
    category: 'Thuế TNCN',
    definition:
      'Tỷ lệ phần trăm thực tế giữa tổng tiền thuế TNCN phải nộp chia cho tổng thu nhập tiền mặt. Luôn thấp hơn thuế suất cận biên trong biểu lũy tiến.',
  },
  {
    term: 'Mức tham chiếu (BHXH / BHYT)',
    category: 'Bảo hiểm',
    definition:
      'Mức tiền do Chính phủ quy định thay thế cho "mức lương cơ sở" theo Luật BHXH 41/2024 để làm căn cứ tính mức đóng trần BHXH/BHYT (20 lần) và một số chế độ trợ cấp.',
    example: 'H1/2026: 2,34 triệu (trần 46,8 triệu); H2/2026: 2,53 triệu (trần 50,6 triệu).',
  },
  {
    term: 'Lương tối thiểu vùng (LTTV)',
    category: 'Bảo hiểm',
    definition:
      'Mức lương thấp nhất làm cơ sở thỏa thuận trả lương cho người lao động làm việc đủ thời giờ bình thường; đồng thời 20 lần LTTV là mức trần đóng Bảo hiểm thất nghiệp (BHTN).',
    example:
      'Năm 2026 (NĐ 293/2025): 5,31 / 4,73 / 4,14 / 3,70 triệu. Năm 2027 (NĐ 399/2026): 5,70 / 5,08 / 4,45 / 4,04 triệu.',
  },
  {
    term: 'Kinh phí công đoàn (2%) vs Đoàn phí công đoàn',
    category: 'Lương & HĐLĐ',
    definition:
      'Kinh phí công đoàn 2% do Doanh nghiệp đóng trên quỹ lương làm căn cứ đóng BHXH (không trừ vào lương nhân viên). Đoàn phí công đoàn do cá nhân là đoàn viên đóng.',
  },
  {
    term: 'Khấu trừ tại nguồn 10%',
    category: 'Thuế TNCN',
    definition:
      'Tạm thu 10% thuế TNCN khi chi trả cho cá nhân cư trú không ký HĐLĐ hoặc ký HĐLĐ dưới 3 tháng có tổng mức chi trả từ ngưỡng trở lên mỗi lần (2 triệu trước 07/2026; 5 triệu từ 07/2026).',
  },
  {
    term: 'Ngưỡng 1 tỷ đồng & Giảm 30% thuế TNCN kinh doanh',
    category: 'Thuế TNCN',
    definition:
      'Từ 01/01/2026 (NĐ 141/2026), hộ/cá nhân kinh doanh và cho thuê tài sản có doanh thu năm ≤ 1 tỷ đồng được miễn GTGT và TNCN; phần TNCN theo tỷ lệ % chỉ tính trên doanh thu vượt 1 tỷ. Ngoài ra, theo NQ 43/2026 & NĐ 398/2026, năm 2026–2027 được giảm 30% thuế TNCN kinh doanh nếu doanh thu ≤ 10 tỷ đồng (không áp dụng với tiền lương).',
    example: 'Cho thuê nhà 1,2 tỷ/năm (2026): GTGT 5% × 1,2 tỷ = 60tr; TNCN 5% × 200tr = 10tr → giảm 30% còn 7tr → tổng 67tr.',
  },
];
