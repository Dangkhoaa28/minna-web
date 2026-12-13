# Đặc tả: Làm lại 2 khối cuối trang Hôm nay (Lịch ôn tuần này + Chặng đường học)

**Nhánh tính năng**: `009-chinese-today-redesign` (làm trên nhánh git `001-chinese-language` như các spec trước)
**Ngày tạo**: 2026-12-08
**Trạng thái**: Chờ chủ dự án duyệt
**Yêu cầu gốc**: chủ dự án muốn thiết kế lại 2 khối "Số từ cần ôn trong 7 ngày tới" và "Bao giờ học xong?" cho đẹp và dễ hiểu hơn với người mới. Chủ dự án hỏi: số từ ôn có chia đều không, bỏ một ngày thì có dồn sang hôm sau không. Đã xem 2 phương án vẽ thử và chốt:
- **Lịch ôn**: dùng **Phương án A** (nói bằng lời, ít số: câu to + 7 ô ngày Nhẹ/Vừa/Nặng + 2 hộp giải thích).
- **Chặng đường học**: dùng **Phương án B** (con đường các cấp HSK, có "Bạn ở đây", nút xem thử tốc độ).

Bản vẽ: https://claude.ai/artifact/1Zs2mSwXjyzggJKZVpAwHj (artboard "Phương án A" lấy khối trái, artboard "Phương án B" lấy khối phải). Số liệu trong bản vẽ là minh hoạ.

**Liên quan**: sau 008 (đã có `learnflow.todayPlan()`). Chỉ chế độ tiếng Trung; tiếng Nhật giữ nguyên 2 khối cũ. Các khối khác trên trang Hôm nay (vòng mục tiêu, chuỗi ngày, lịch nhiệt, huy hiệu, từ hay quên, ngữ pháp/chữ Hán của ngày) không đổi.

## Hiện trạng

- `index.html` (khối 5 của `#v-today`): thẻ "Số từ cần ôn trong 7 ngày tới" (`#t-fc`, biểu đồ cột `components.barChart`) và thẻ "Bao giờ học xong?" (`#t-pace`, `#t-eta`).
- `js/views/today.js` `renderForecast()`: cột = `progress.dueCountOn(ngày, i === 0)` (hôm nay gồm cả từ quá hạn); "Bao giờ học xong" = một thanh tiến độ cho **mỗi** cấp trong `vocab.groups` (7 cấp HSK), tốc độ = `progress.averageNewPerDay(14)` hoặc `config.newPerDay`.
- Vấn đề: chỉ có số, không giải thích vì sao ngày nhiều ngày ít, không thấy từ bị dồn; 7 thanh tiến độ dài, cấp HSK 7–9 "còn 560 ngày" làm người mới nản.

## Thiết kế

### Khối trái: "Lịch ôn tuần này" (Phương án A)

Từ trên xuống, trong một thẻ:
1. Nhãn nhỏ "Lịch ôn tuần này".
2. Câu to: "Hôm nay cần ôn **N từ**" (N tô màu chính). Không có từ nào: "Hôm nay không có từ nào cần ôn".
3. Dòng nhỏ: "Khoảng M phút." + nếu có từ quá hạn K > 0: " Trong đó có **K từ của những ngày trước** chưa ôn." (K tô đỏ). M = làm tròn lên (N × 8 giây / 60), tối thiểu 1 khi N > 0.
4. Hàng 7 ô ngày (lưới 7 cột, trên điện thoại vẫn 7 cột, chữ nhỏ lại): mỗi ô có tên ngày ("Hôm nay", "Thứ 4", …, "CN"), ngày/tháng, số từ to, chữ "từ", nhãn mức:
   - **Nhẹ** (xanh lá): dưới 2 phút (N < 15)
   - **Vừa** (xanh dương): 2 đến dưới 5 phút (15 ≤ N < 35)
   - **Nặng** (cam): từ 5 phút (N ≥ 35)
   - Ngày 0 từ: số "0", nhãn "Nghỉ" (xám).
   - Ô "Hôm nay" có viền và nền màu chính.
   Mức dựa trên số phút nên ngưỡng ghi một chỗ (hằng số) để chỉnh sau.
5. Hộp giải thích 1 (nền xám nhạt, biểu tượng lịch): **"Vì sao ngày nhiều, ngày ít?"** — "Mỗi từ có ngày hẹn ôn riêng. Từ nhớ tốt được hẹn xa hơn, từ hay quên được hẹn gần hơn. Hôm nào học nhiều từ mới thì vài hôm sau sẽ có nhiều từ cần ôn."
6. Hộp giải thích 2 (nền đỏ nhạt, biểu tượng mũi tên): **"Bỏ một ngày thì sao?"** — "Từ chưa ôn không mất. Chúng dồn sang hôm sau và hiện màu đỏ. Ôn mỗi ngày một chút sẽ nhẹ hơn để dồn."
7. Bấm vào ô "Hôm nay" (khi N > 0) → bắt đầu phiên ôn như nút "Chỉ ôn". Các ô khác chỉ để xem (không bấm được, không có hiệu ứng nút).

### Khối phải: "Chặng đường học" (Phương án B)

1. Nhãn nhỏ "Chặng đường học".
2. Câu to: "Xong **<cấp đang học>** vào khoảng **d/m/yyyy**". Cấp đang học = cấp chứa `learnflow.currentLesson()`. Đã học hết mọi cấp: "Bạn đã học hết từ vựng HSK!".
3. Dòng nhỏ: "Đã học x / y từ · học p từ mới mỗi ngày thì còn n ngày." (x, y của cấp đang học; p = tốc độ đang chọn ở mục 5).
4. Con đường (ngang): một đường xám nối 7 nút tròn HSK 1, 2, 3, 4, 5, 6, 7–9; đoạn đường từ đầu tới nút đang học tô màu chính.
   - Cấp đã xong (mọi từ đã học): nút xanh lá có dấu ✓, dưới ghi "Đã xong".
   - Cấp đang học: nút viền màu chính, trong ghi phần trăm đã học (ví dụ "40%"), phía trên có nhãn "Bạn ở đây", dưới ghi ngày đầy đủ d/m/yyyy.
   - Cấp chưa tới: nút viền xám, dưới ghi tháng dự kiến "m/yyyy".
   - Trên điện thoại: con đường giữ bề rộng tối thiểu ~480px và cuộn ngang trong hộp riêng (trang không bị tràn).
5. Hộp "Kéo nhanh hơn hay chậm lại? Chọn số từ mới mỗi ngày:" với 4 nút 5 / 10 / 15 / 20 từ (cao ≥ 44px). Mặc định chọn nút gần tốc độ thật nhất. Bấm nút → câu to, dòng nhỏ và ngày trên con đường đổi ngay. Dòng chú thích: "Hiện bạn học khoảng p₀ từ mỗi ngày." (p₀ = `averageNewPerDay(14)` làm tròn 1 chữ số thập phân, hoặc "Chưa đủ dữ liệu, tạm tính theo mục tiêu <newPerDay> từ mỗi ngày."). Nút chỉ để **xem thử**: không lưu, không đổi `newPerDay`; tải lại trang thì về mặc định.
6. Cách tính ngày: với tốc độ p, các cấp chưa xong xếp theo thứ tự; ngày xong cấp k = hôm nay + ceil(tổng từ chưa học của cấp đang học tới cấp k / p) ngày. Cấp có nhãn "Đang dịch"/`pending` (008/006) vẫn tính số từ như bình thường.

### Chung

- Dùng lớp daisyUI/Tailwind (màu `primary`, `success`, `warning`, `error`, `base-200`…) để đúng ở theme sáng và tối; không ghi cứng mã màu trừ trong CSS riêng ở `css/app.css`.
- Không dùng emoji trong 2 khối; biểu tượng là SVG nét mảnh nhúng thẳng.
- Hai khối vẫn đứng cạnh nhau ở màn rộng (`lg:grid-cols-2`) và xếp dọc trên điện thoại, ở đúng vị trí cũ.
- Cập nhật mỗi phút như trang Hôm nay đang làm, nhưng giữ nút tốc độ đang chọn.

## Kịch bản người dùng

### Câu chuyện 1: Hiểu ngay hôm nay phải ôn bao nhiêu (P1)
Người học mở Hôm nay, đọc được "Hôm nay cần ôn 24 từ · khoảng 3 phút · 6 từ của những ngày trước chưa ôn", thấy tuần này ngày nào nặng.
**Kiểm tra độc lập**: test hàm tính 7 ngày với tiến độ giả (có từ quá hạn, có ngày 0 từ, có ngày ≥ 35 từ).

### Câu chuyện 2: Hiểu vì sao ngày nhiều ngày ít và chuyện dồn bài (P1)
Đọc 2 hộp giải thích, không cần hỏi thêm.

### Câu chuyện 3: Biết mình đang ở đâu và bao giờ xong (P1)
Thấy "Bạn ở đây" trên HSK 2, ngày xong HSK 2, tháng dự kiến các cấp sau; bấm 15 từ thì các ngày sớm lên.
**Kiểm tra độc lập**: test hàm tính con đường với các tốc độ 5/10/15/20.

## Yêu cầu chức năng

- **FR-001**: Hàm lõi (không đụng DOM) `weekLoad(days = 7)` trả `[{ day, label, date, n, overdue, minutes, level }]`; `n` = `dueCountOn(day, i === 0)`; `overdue` (chỉ hôm nay) = số thẻ có `due < hôm nay`; `level` ∈ `rest | light | medium | heavy` theo ngưỡng phút trong spec.
- **FR-002**: Hàm lõi `roadmap(pace, now)` trả `{ current, nodes: [{ key, name, total, learned, pct, state: 'done'|'current'|'next', finish }] , daysLeft }`; tính theo mục 6 khối phải.
- **FR-003**: Hàm lõi `defaultPace()` trả `{ actual, pick }`: `actual` = `averageNewPerDay(14)` hoặc `null`; `pick` = nút gần nhất trong [5, 10, 15, 20] với `actual` (hoặc `newPerDay`).
- **FR-004**: Giao diện khối trái theo "Khối trái"; ô Hôm nay bấm được khi N > 0 (gọi như nút `#t-review`).
- **FR-005**: Giao diện khối phải theo "Khối phải"; nút tốc độ chỉ đổi hiển thị, không ghi `progress`.
- **FR-006**: Chỉ ở zh. Tiếng Nhật giữ nguyên `#t-fc`/`#t-eta` và `renderForecast()` cũ.
- **FR-007**: Không đổi định dạng tiến độ, không thêm khoá config. Chạy `file://`.

## Tiêu chí thành công

- **SC-001**: Test `weekLoad`: tiến độ giả có 6 thẻ quá hạn + 18 thẻ hạn hôm nay → hôm nay n = 24, overdue = 6, minutes = 4 (ceil(24×8/60) = 4); ngày có 42 thẻ → `heavy`; ngày 0 thẻ → `rest`; ngày 12 thẻ → `light`; 20 thẻ → `medium`.
- **SC-002**: Test `roadmap`: HSK 1 học hết → `done`; cấp đang học `current` với `pct` đúng; với pace 10 và 460 từ còn lại → `daysLeft` = 46; pace 20 → 23; ngày cấp sau luôn ≥ ngày cấp trước.
- **SC-003**: Test `defaultPace`: actual 9,6 → pick 10; actual 3 → pick 5; null và newPerDay 15 → pick 15.
- **SC-004**: Thử tay: so khớp với bản vẽ (A trái, B phải) ở máy tính và điện thoại, theme sáng và tối; con đường cuộn ngang được trên điện thoại; tiếng Nhật không đổi.
- **SC-005**: `node tests/core.test.js` qua hết.

## Làm rõ

- Q: Có chia đều số từ ôn ra các ngày không? → A: Không. Lịch ôn giữ nguyên thuật toán FSRS (`enable_fuzz: false`); spec này chỉ đổi cách hiển thị và giải thích.
- Q: Tiếng Nhật có dùng thiết kế mới không? → A: Chưa, giữ nguyên. Nếu chủ dự án muốn, làm spec riêng (cấp N5–N2).
- Q: Nút tốc độ có đổi mục tiêu từ mới mỗi ngày không? → A: Không, chỉ xem thử.
