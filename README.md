<div align="center">
  <img src="assets/banner.svg" alt="TaxLab VN — Lương, Thuế TNCN và Bảo hiểm" width="100%" />

  <h1>TaxLab VN</h1>

  <p>
    <strong>Công cụ tính lương, thuế thu nhập cá nhân và bảo hiểm cho Việt Nam.</strong><br />
    Một tệp HTML duy nhất · Không phụ thuộc · Chạy offline · Dữ liệu chỉ nằm trên máy bạn.
  </p>

  <p>
    <img alt="HTML5" src="https://img.shields.io/badge/HTML5-single%20file-E34F26?style=flat-square&logo=html5&logoColor=white" />
    <img alt="Vanilla JavaScript" src="https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black" />
    <img alt="Zero dependencies" src="https://img.shields.io/badge/dependencies-0-0f6b5c?style=flat-square" />
    <img alt="Offline first" src="https://img.shields.io/badge/offline-first-0f7a63?style=flat-square" />
    <img alt="Privacy first" src="https://img.shields.io/badge/privacy-local%20only-3569bd?style=flat-square" />
    <img alt="Policy 2025–2026" src="https://img.shields.io/badge/policy-2025%E2%80%932026-b97816?style=flat-square" />
    <img alt="Version 4.0" src="https://img.shields.io/badge/version-4.0-102234?style=flat-square" />
  </p>

  <p>
    <a href="#-giới-thiệu">Giới thiệu</a> ·
    <a href="#-tính-năng">Tính năng</a> ·
    <a href="#-bắt-đầu">Bắt đầu</a> ·
    <a href="#-thông-số-chính-sách">Chính sách</a> ·
    <a href="#-quyền-riêng-tư-và-dữ-liệu">Riêng tư</a> ·
    <a href="#-đóng-góp">Đóng góp</a>
  </p>
</div>

---

## 📖 Giới thiệu

**TaxLab VN** là studio tính lương & thuế gọn nhẹ dành cho người lao động, kế toán và nhà tuyển dụng. Toàn bộ công cụ nằm trong **một tệp `index.html`**: mở là chạy, không cần cài đặt, không cần mạng, không gửi dữ liệu đi đâu.

- ⚡ **Tức thì** — không build, không dependency, không backend.
- 🔒 **Riêng tư** — dữ liệu lưu bằng `localStorage` trên đúng thiết bị đang dùng.
- 🎯 **Bám sát chính sách** — thông số 2025–2026, dẫn nguồn pháp lý ngay trong ứng dụng.
- 🧮 **Minh bạch** — từng dòng Gross → Net, bậc thuế, trần bảo hiểm và chi phí doanh nghiệp đều được bóc tách.
- 🧭 **Dễ dùng** — chế độ Cơ bản/Chuyên gia, trợ giúp từng trường, Command Palette (`Ctrl + K`), hoàn tác/làm lại và Calculation Receipt có mã phiên bản chính sách.

> [!NOTE]
> Đây là công cụ **ước tính độc lập**, không thay thế bảng lương chính thức, quyết toán của cơ quan thuế hay tư vấn thuế chuyên nghiệp.

## 🖼️ Giao diện

<p align="center">
  <img src="assets/screenshot.png" alt="Giao diện TaxLab VN — tab Lương và Thuế" width="100%" />
</p>

<p align="center">
  <sub>Tab <b>Lương &amp; Thuế</b> — Gross → Net, phân bổ thu nhập và chi phí doanh nghiệp trong một màn hình.</sub>
</p>

## ✨ Tính năng

| Nhóm                           | Chức năng                                                                                                                                                                                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 💰 **Lương & thuế**            | Chuyển đổi **Gross ↔ Net** với trạng thái nghiệm rõ ràng (`EXACT`, `APPROXIMATE`, `MULTIPLE_SOLUTIONS`, `UNREACHABLE`), 3 chế độ khấu trừ, biểu thuế lũy tiến 5 bậc (2026) và 7 bậc (2025), làm tròn nhất quán từng bậc                    |
| 🏥 **Bảo hiểm & doanh nghiệp** | BHXH, BHYT, BHTN, TNLĐ-BNN, kinh phí công đoàn; căn cứ đóng tự động gồm lương + phụ cấp thường xuyên; tùy chỉnh tỷ lệ/trần và tính chi phí doanh nghiệp                                                                                    |
| 📅 **Quyết toán năm**          | Bảng 12 tháng, **nhiều nguồn thu nhập** (gộp hoặc tách theo Điều 51), tháng-người phụ thuộc, giảm trừ y tế/giáo dục, thuế nước ngoài, phân biệt **nghĩa vụ thuế** với **số đã khấu trừ**                                                   |
| 📊 **So sánh kịch bản**        | Lưu nhiều offer, so sánh Gross/Net/thuế/chi phí DN, đối chiếu chính sách 2025 và 2026                                                                                                                                                      |
| 🧾 **Thu nhập khác**           | Chứng khoán, bất động sản, đầu tư vốn, quỹ, trúng thưởng, thừa kế/quà tặng, bản quyền, nhượng quyền — theo mốc trước/sau 01/07/2026                                                                                                        |
| 🛠️ **Tiện ích lao động**       | Lương theo ngày công & giờ, tăng ca/làm đêm (chuyển sang bảng lương **không cộng trùng**), trợ cấp thất nghiệp theo năm chính sách                                                                                                         |
| 📋 **Bảng lương hàng loạt**    | Dán hoặc **kéo thả CSV/TSV**, tối đa 500 nhân sự, 6 cột (có phụ cấp thường xuyên), lọc theo mã, cảnh báo từng dòng, xuất CSV                                                                                                               |
| 🎛️ **Trải nghiệm V4**          | Chế độ Cơ bản/Chuyên gia, mật độ Gọn/Thoáng, thanh công cụ thích ứng + action sheet trên màn hình nhỏ, trợ giúp ngữ cảnh, **hoàn tác/làm lại**, Command Palette, onboarding, deep link `#salary/#annual/...`, dark mode, lưu phiên tự động |
| 🧾 **Calculation Inspector**   | Receipt tóm tắt engine, policy version, kỳ tính, các bước và công thức Net; sao chép nhanh để đối chiếu                                                                                                                                    |
| 📚 **Chính sách**              | Bảng tham số theo năm, cách tính và danh mục nguồn pháp lý có liên kết                                                                                                                                                                     |

## Văn bản pháp lý đã tích hợp (2025–2027)

- **Luật Thuế TNCN 109/2025/QH15 & NĐ 253/2026/NĐ-CP**: Biểu thuế 5 bậc, giảm trừ gia cảnh 15,5 / 6,2 triệu, ngưỡng khấu trừ 10% lên 5 triệu (từ 01/07/2026), miễn thuế tiền ăn giữa ca 1,2 triệu/tháng (từ 01/07/2026), giảm trừ y tế/giáo dục, thuế 4 nhóm tài sản mới (tài sản số, tên miền `.vn`, tín chỉ carbon, biển số trúng đấu giá).
- **NĐ 141/2026/NĐ-CP**: Ngưỡng miễn thuế GTGT/TNCN 1 tỷ đồng/năm từ 01/01/2026 cho hộ kinh doanh và cho thuê tài sản; tính TNCN phần vượt 1 tỷ hoặc theo lợi nhuận (15% / 17% / 20%).
- **NQ 43/2026/QH16 & NĐ 398/2026/NĐ-CP**: Giảm 30% thuế TNCN từ kinh doanh năm 2026–2027 cho doanh thu ≤ 10 tỷ đồng.
- **NĐ 293/2025/NĐ-CP & NĐ 399/2026/NĐ-CP**: Lương tối thiểu vùng 2026 và 2027 (5,70 / 5,08 / 4,45 / 4,04 triệu từ 01/01/2027).
- **NĐ 424/2026/NĐ-CP**: Giảm mức đóng quỹ TNLĐ-BNN của doanh nghiệp từ 0,5% xuống 0,3% giai đoạn 01/02/2027 – 31/12/2027.
- **Luật Dân số 2025 & Luật BHXH 41/2024 (sửa đổi bởi Luật 53/2026/QH16)**: Chế độ thai sản sinh con thứ hai từ 01/07/2026 (mẹ 7 tháng, cha 10 ngày làm việc).

## 🚀 Bắt đầu

### Cách 1 — Mở trực tiếp

```bash
git clone https://github.com/sonicific/vntax.git
cd vntax
```

Sau đó mở `index.html` bằng trình duyệt:

```powershell
# Windows
start index.html
```

```bash
# macOS
open index.html

# Linux
xdg-open index.html
```

### Cách 2 — Chạy local server (khuyến nghị khi phát triển)

```bash
python -m http.server 8080
# Mở http://localhost:8080
```

Không cần `npm install`, không cần build. Chỉ cần một trình duyệt hiện đại.

## 🧭 Hướng dẫn nhanh

1. **Nhập lương** — chọn `Gross → Net` hoặc `Net → Gross`, nhập thu nhập và các khoản thưởng/phụ cấp. Trạng thái nghiệm cho biết kết quả chính xác, xấp xỉ hay không tồn tại.
2. **Chọn bảo hiểm** — dùng mẫu tình huống hoặc tùy chỉnh tỷ lệ/trần đóng. Căn cứ tự động = lương cơ bản + phụ cấp thường xuyên.
3. **Xem kết quả** — Net, thuế TNCN, bảo hiểm NLĐ, chi phí DN, biểu đồ phân bổ, phiếu lương và Calculation Inspector.
4. **Quyết toán** — nhập bảng 12 tháng hoặc thêm nguồn thu nhập ngoài bảng; chọn gộp/tách quyết toán và kiểm tra chênh lệch nộp thêm/nộp thừa.
5. **Lưu & chia sẻ** — `Xuất JSON` để sao lưu, `Xuất CSV` để làm việc tiếp trong Excel, `In / PDF` để lưu hồ sơ.

> [!TIP]
> Dùng `Ctrl + K` để mở Command Palette, `Ctrl + Z` / `Ctrl + Y` để hoàn tác/làm lại (khi không đang gõ trong ô nhập). Nút **Gọn/Thoáng** trên thanh công cụ đổi mật độ hiển thị; lựa chọn được ghi nhớ cùng giao diện. Dùng `Xóa dữ liệu` ở góc trên bên phải khi làm việc trên máy dùng chung. Dữ liệu được lưu cục bộ theo khóa `taxlab-v1`; tùy chọn giao diện lưu riêng.

## ⌨️ Phím tắt

| Phím                                       | Thao tác                                                       |
| ------------------------------------------ | -------------------------------------------------------------- |
| <kbd>Ctrl</kbd> + <kbd>K</kbd>             | Mở Command Palette (tìm chức năng, trường dữ liệu, chính sách) |
| <kbd>Ctrl</kbd> + <kbd>Z</kbd>             | Hoàn tác                                                       |
| <kbd>Ctrl</kbd> + <kbd>Y</kbd>             | Làm lại                                                        |
| <kbd>Ctrl</kbd> + <kbd>S</kbd>             | Lưu kịch bản hiện tại                                          |
| <kbd>↑</kbd> <kbd>↓</kbd> <kbd>Enter</kbd> | Di chuyển và chọn trong Command Palette                        |
| <kbd>Esc</kbd>                             | Đóng hộp thoại                                                 |

> Trên macOS, dùng <kbd>⌘</kbd> thay cho <kbd>Ctrl</kbd>.

## 📌 Thông số chính sách

| Thông số                 |            2025 |                            2026 |
| ------------------------ | --------------: | ------------------------------: |
| Giảm trừ bản thân        |  11 triệu/tháng |                15,5 triệu/tháng |
| Người phụ thuộc          | 4,4 triệu/tháng |                 6,2 triệu/tháng |
| Biểu thuế lũy tiến       |           7 bậc |                           5 bậc |
| Trần BHXH / BHYT         |      46,8 triệu |               46,8 / 50,6 triệu |
| Ngưỡng khấu trừ 10%      |  từ 2 triệu/lần | 2 triệu → 5 triệu từ 01/07/2026 |
| Hưu trí đủ điều kiện     |   1 triệu/tháng |                   3 triệu/tháng |
| Giảm trừ y tế / giáo dục |               — |               23 / 24 triệu/năm |

> [!IMPORTANT]
> Trần bảo hiểm, ngưỡng khấu trừ và một số giảm trừ thay đổi từ **01/07/2026**. Ứng dụng tự chọn thông số theo kỳ tính và hiển thị nguồn tham chiếu trong tab **Chính sách**.

## 🔐 Quyền riêng tư và dữ liệu

- Toàn bộ phép tính chạy **client-side**; không có API, không telemetry, không cookie.
- Dữ liệu bảng lương, quyết toán, nguồn thu nhập, kịch bản, tiện ích và bảng lương hàng loạt được lưu trong `localStorage` của trình duyệt (`taxlab-v1`).
- `Xuất JSON` tạo bản sao lưu đầy đủ schema **v2** (vẫn nhập được bản v1 cũ); `Nhập` khôi phục lại trên máy khác.
- Nếu bộ nhớ trình duyệt bị chặn/đầy hoặc bản lưu hỏng, ứng dụng hiển thị lỗi rõ ràng và tiếp tục với dữ liệu mặc định thay vì im lặng.
- Mở bằng `file://` hoặc local server đều không gửi dữ liệu lên Internet.

## 🧱 Cấu trúc dự án

```text
vntax/
├── index.html          # Toàn bộ ứng dụng: UI, CSS, engine tính toán
├── README.md
└── assets/
    ├── banner.svg      # Banner README
    └── screenshot.png  # Ảnh giao diện
```

## 🛠️ Công nghệ

| Thành phần   | Lựa chọn                                                                    |
| ------------ | --------------------------------------------------------------------------- |
| Giao diện    | HTML5 + CSS thuần (Grid, Flexbox, CSS variables)                            |
| Logic        | Vanilla JavaScript (ES2020+), policy registry có phiên bản, không framework |
| Lưu trữ      | `localStorage` + JSON import/export (schema v2, tương thích v1)             |
| Xuất dữ liệu | CSV (Blob), Print / PDF bằng `window.print()`                               |
| Font         | System font stack tối ưu tiếng Việt, không tải web font                     |

## 🗺️ Định hướng

- [x] Gross ↔ Net, bảo hiểm, biểu thuế 2025–2026
- [x] Quyết toán năm, nhiều nguồn thu nhập, so sánh kịch bản, bảng lương hàng loạt
- [x] Chế độ Cơ bản/Chuyên gia, trợ giúp ngữ cảnh, hoàn tác/làm lại, Command Palette
- [x] Calculation Receipt, trạng thái nghiệm Net → Gross, sao lưu JSON v2
- [x] Giao diện V5: nhịp dọc gọn hơn, logo SVG, icon đồng bộ, dark mode tinh chỉnh
- [ ] Bổ sung thông số chính sách 2027 khi có đủ căn cứ
- [ ] Tùy chọn PWA để cài như ứng dụng desktop
- [ ] Kiểm thử tự động cho engine tính thuế (hiện kiểm tra thủ công theo bộ ca kiểm thử)

## 🤝 Đóng góp

Mọi góp ý, báo lỗi tính toán hoặc cập nhật chính sách đều được hoan nghênh:

1. Mở **Issue** mô tả trường hợp và kỳ tính thuế.
2. Fork repository, tạo nhánh `feat/ten-thay-doi`.
3. Gửi **Pull Request** kèm ví dụ số liệu trước/sau.

Khi báo lỗi, hãy kèm: phiên bản trình duyệt, năm/tháng tính, chế độ khấu trừ và các con số đầu vào (đã ẩn thông tin cá nhân).

## ⚠️ Miễn trừ trách nhiệm

TaxLab VN cung cấp **kết quả ước tính** dựa trên dữ liệu người dùng nhập và các thông số đã công bố tại thời điểm đối chiếu. Công cụ không tự xác định tình trạng cư trú, điều kiện miễn/giảm thuế, diện đóng bảo hiểm hay hồ sơ người phụ thuộc; không hỗ trợ đầy đủ hiệp định thuế, hộ kinh doanh, chế độ hưởng bảo hiểm và các trường hợp đặc thù. Vui lòng kiểm tra với cơ quan thuế, BHXH hoặc chuyên gia trước khi dùng cho mục đích chính thức.

---

<div align="center">
  <sub><b>TaxLab VN 4.0</b> · engine 4.0.0 · policy VN-PIT-2026.1 · đối chiếu 08/12/2026</sub><br /><br />
  <sub>Made with ❤️ in Vietnam · Nếu thấy hữu ích, hãy tặng dự án một ⭐</sub>
</div>
