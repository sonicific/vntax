<div align="center">
  <img src="assets/banner.svg" alt="TaxLab VN — Lương, Thuế TNCN và Bảo hiểm" width="100%" />

  <h1>TaxLab VN</h1>

  <p><strong>Công cụ tính lương, thuế thu nhập cá nhân và bảo hiểm cho Việt Nam.</strong><br />
  Một tệp HTML duy nhất · Không phụ thuộc · Chạy offline · Dữ liệu chỉ nằm trên máy bạn.</p>

  <p>
    <img alt="HTML5" src="https://img.shields.io/badge/HTML5-single%20file-E34F26?style=flat-square&logo=html5&logoColor=white" />
    <img alt="Vanilla JavaScript" src="https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black" />
    <img alt="Zero dependencies" src="https://img.shields.io/badge/dependencies-0-176b5b?style=flat-square" />
    <img alt="Offline first" src="https://img.shields.io/badge/offline-first-0b7a63?style=flat-square" />
    <img alt="Privacy first" src="https://img.shields.io/badge/privacy-data%20stays%20local-3569bd?style=flat-square" />
    <img alt="Policy 2025–2026" src="https://img.shields.io/badge/policy-2025%E2%80%932026-c27b24?style=flat-square" />
  </p>

  <p>
    <img alt="Last commit" src="https://img.shields.io/github/last-commit/sonicific/vntax?style=flat-square&color=176b5b" />
    <img alt="Repo size" src="https://img.shields.io/github/repo-size/sonicific/vntax?style=flat-square&color=3569bd" />
    <img alt="GitHub stars" src="https://img.shields.io/github/stars/sonicific/vntax?style=flat-square&color=c27b24" />
  </p>
</div>

---

## 📖 Giới thiệu

**TaxLab VN** là studio tính lương & thuế gọn nhẹ dành cho người lao động, kế toán và nhà tuyển dụng. Toàn bộ công cụ nằm trong **một tệp `index.html`**: mở là chạy, không cần cài đặt, không cần mạng, không gửi dữ liệu đi đâu.

- ⚡ **Tức thì** — không build, không dependency, không backend.
- 🔒 **Riêng tư** — dữ liệu lưu bằng `localStorage` trên đúng thiết bị đang dùng.
- 🎯 **Bám sát chính sách** — thông số 2025–2026, có dẫn nguồn pháp lý ngay trong ứng dụng.
- 🧮 **Minh bạch** — từng dòng Gross → Net, bậc thuế, trần bảo hiểm và chi phí doanh nghiệp đều được bóc tách.

> [!NOTE]
> Đây là công cụ **ước tính độc lập**, không thay thế bảng lương chính thức, quyết toán của cơ quan thuế hay tư vấn thuế chuyên nghiệp.

## 🖼️ Giao diện

<p align="center">
  <img src="assets/screenshot.png" alt="Giao diện TaxLab VN" width="100%" />
</p>

<p align="center"><sub>Tab <b>Lương & Thuế</b> — Gross → Net, phân bổ thu nhập và chi phí doanh nghiệp trong một màn hình.</sub></p>

## ✨ Tính năng

| Nhóm | Chức năng |
| --- | --- |
| 💰 **Lương & thuế** | Chuyển đổi **Gross ↔ Net**, 3 chế độ khấu trừ (cư trú HĐ ≥ 3 tháng, cư trú HĐ ngắn/dịch vụ, không cư trú 20%), biểu thuế lũy tiến 5 bậc (2026) và 7 bậc (2025) |
| 🏥 **Bảo hiểm & DN** | BHXH, BHYT, BHTN, TNLĐ-BNN, kinh phí công đoàn; tùy chỉnh tỷ lệ, trần đóng và căn cứ đóng; tính chi phí phía doanh nghiệp |
| 📅 **Quyết toán năm** | Bảng thu nhập 12 tháng, nhiều nguồn thu, tháng-người phụ thuộc, giảm trừ y tế/giáo dục, thuế nước ngoài, đối chiếu số đã nộp |
| 📊 **So sánh kịch bản** | Lưu nhiều offer, so sánh Gross/Net/thuế/chi phí DN, đối chiếu chính sách 2025 và 2026 |
| 🧾 **Thu nhập khác** | Chứng khoán, bất động sản, đầu tư vốn, quỹ, trúng thưởng, thừa kế/quà tặng, bản quyền, nhượng quyền — theo mốc trước/sau 01/07/2026 |
| 🛠️ **Tiện ích lao động** | Lương theo ngày công & giờ, tăng ca/ làm đêm, trợ cấp thất nghiệp |
| 📋 **Bảng lương hàng loạt** | Dán dữ liệu TSV/CSV từ Excel, tính tối đa 500 nhân sự, xuất CSV |
| 📚 **Chính sách** | Bảng tham số theo năm, cách tính và danh mục nguồn pháp lý có liên kết |
| 🎛️ **Trải nghiệm** | Dark mode, trợ giúp theo ngữ cảnh, lưu/khôi phục JSON, xuất CSV, in / lưu PDF |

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

1. **Nhập lương** — chọn chế độ `Gross → Net` hoặc `Net → Gross`, nhập thu nhập và các khoản thưởng/phụ cấp.
2. **Chọn bảo hiểm** — dùng mẫu tình huống hoặc tùy chỉnh tỷ lệ/trần đóng.
3. **Xem kết quả** — Net, thuế TNCN, bảo hiểm NLĐ, chi phí DN, biểu đồ phân bổ và phiếu lương chi tiết.
4. **Lưu & chia sẻ** — `Xuất JSON` để sao lưu, `Xuất CSV` để làm việc tiếp trong Excel, `In / PDF` để lưu hồ sơ.

> [!TIP]
> Dùng `Xóa dữ liệu` ở góc trên bên phải khi làm việc trên máy dùng chung. Dữ liệu chỉ được lưu cục bộ theo khóa `taxlab-v1`.

## 📌 Thông số chính sách

| Thông số | 2025 | 2026 |
| --- | ---: | ---: |
| Giảm trừ bản thân | 11 triệu/tháng | 15,5 triệu/tháng |
| Người phụ thuộc | 4,4 triệu/tháng | 6,2 triệu/tháng |
| Biểu thuế lũy tiến | 7 bậc | 5 bậc |
| Trần BHXH / BHYT | 46,8 triệu | 46,8 / 50,6 triệu |
| Ngưỡng khấu trừ 10% | từ 2 triệu/lần | 2 triệu → 5 triệu từ 01/07/2026 |
| Hưu trí đủ điều kiện | 1 triệu/tháng | 3 triệu/tháng |
| Giảm trừ y tế / giáo dục | — | 23 / 24 triệu/năm |

> [!IMPORTANT]
> Trần bảo hiểm, ngưỡng khấu trừ và một số giảm trừ thay đổi từ **01/07/2026**. Ứng dụng tự chọn thông số theo kỳ tính và hiển thị nguồn tham chiếu trong tab **Chính sách**.

## 🔐 Quyền riêng tư & dữ liệu

- Toàn bộ phép tính chạy **client-side**; không có API, không telemetry, không cookie.
- Dữ liệu kịch bản được lưu trong `localStorage` của trình duyệt (`taxlab-v1`).
- `Xuất JSON` tạo bản sao lưu đầy đủ; `Nhập` khôi phục lại trên máy khác.
- Bảng lương hàng loạt và dữ liệu tiện ích **không** tự lưu — hãy xuất CSV nếu cần giữ kết quả.
- Mở bằng `file://` hoặc local server đều không gửi dữ liệu lên Internet.

## 🧱 Cấu trúc dự án

```
vntax/
├── index.html          # Toàn bộ ứng dụng: UI, CSS, engine tính toán
├── README.md
└── assets/
    ├── banner.svg      # Banner README
    └── screenshot.png  # Ảnh giao diện
```

## 🛠️ Công nghệ

| Thành phần | Lựa chọn |
| --- | --- |
| Giao diện | HTML5 + CSS thuần (Grid, Flexbox, CSS variables) |
| Logic | Vanilla JavaScript (ES2020+), không framework |
| Lưu trữ | `localStorage` + JSON import/export |
| Xuất dữ liệu | CSV (Blob), Print / PDF bằng `window.print()` |
| Font | System font stack tối ưu tiếng Việt, không tải web font |

## 🗺️ Định hướng

- [x] Gross ↔ Net, bảo hiểm, biểu thuế 2025–2026
- [x] Quyết toán năm, so sánh kịch bản, bảng lương hàng loạt
- [x] Dark mode, trợ giúp ngữ cảnh, sao lưu JSON
- [ ] Bổ sung thông số chính sách 2027 khi có đủ căn cứ
- [ ] Tùy chọn PWA để cài như ứng dụng desktop
- [ ] Kiểm thử tự động cho engine tính thuế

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
  <sub>Made with ❤️ in Vietnam · Nếu thấy hữu ích, hãy tặng dự án một ⭐</sub>
</div>
