# Kế hoạch: Làm lại 2 khối cuối trang Hôm nay

**Nhánh**: `009-chinese-today-redesign` (git: `001-chinese-language`) | **Đặc tả**: [spec.md](./spec.md)

## Thiết kế

1. **Lõi** — file mới `js/core/forecast.js` (nạp sau `progress.js`, `learnflow.js`; thêm thẻ `<script>` đúng thứ tự trong `index.html`), không đụng DOM:
   - `weekLoad(days)`, `roadmap(pace, now)`, `defaultPace()` như FR-001 → FR-003. Hằng số: `SECONDS_PER_WORD = 8`, `LEVELS = { light: 2, heavy: 5 }` (phút), `PACES = [5, 10, 15, 20]`.
   - `overdue`: đếm thẻ ôn được (`isReviewableId`) có `due < todayKey()`; nếu `progress` chưa có hàm, thêm `overdueCount()` vào `js/core/progress.js`.
   - Số từ mỗi cấp: `vocab.groups` + `progress.statusOf` (như `renderForecast` cũ). Cấp đang học: `vocab.groupOf(learnflow.currentLesson())`.
2. **Giao diện** — `js/views/today.js`:
   - `renderForecast()` tách nhánh: `isZh` → `renderWeekZh()` + `renderRoadZh()`; ja giữ code cũ.
   - `index.html`: trong khối 5, thêm 2 vùng `#t-week` và `#t-road` (ẩn ở ja), ẩn `#t-fc`/`#t-pace`/`#t-eta` ở zh (hoặc thay nội dung thẻ khi zh). Giữ vị trí lưới `lg:grid-cols-2`.
   - Biến `roadPace` trong module (không lưu) giữ nút tốc độ đang chọn qua các lần vẽ lại mỗi phút.
   - Sự kiện: một listener trên `#t-week` (ô hôm nay → giống `#t-review`), một trên `#t-road` (`[data-pace]`).
3. **CSS** — `css/app.css`: lớp `.week-tile`, `.road`, `.road-line`, `.road-dot` (done/current/next), `.road-here`; màu qua biến daisyUI (`var(--color-primary)` …) để theo theme; hộp con đường `overflow-x: auto`, `min-width: 480px`.
4. **Test** — `tests/core.test.js`: SC-001 → SC-003 với tiến độ giả.

## Đối chiếu hiến pháp
- Không build, chạy `file://`: đạt.
- Không mất tiến độ: không đổi định dạng, không thêm khoá.
- Tiếng Nhật không đổi: nhánh mới bọc trong `isZh`.
- Giao diện tiếng Việt, daisyUI/Tailwind, CSS riêng trong `css/app.css`.
