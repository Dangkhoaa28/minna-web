# Kế hoạch: Sửa lỗi phiên "Học tiếp" tiếng Trung

**Nhánh**: `004-chinese-learn-fixes` | **Đặc tả**: [spec.md](./spec.md)

## Đối chiếu hiến pháp
- Không build, chạy `file://`: đạt.
- Không mất tiến độ: không xoá thẻ; thêm `zhAutoChars` có mặc định và bước chuyển.
- Lõi có test: logic chọn bài cho nút, lọc thẻ chữ, lưu/khôi phục phiên nằm ở `js/core/` (learnflow/progress hoặc file mới `js/core/guided-state.js`).
- Tiếng Nhật không đổi.

## File sẽ sửa
```
js/views/session.js     nút tóm tắt theo g.lesson; bỏ addCharCards mặc định; nút ✕ + hộp xác nhận; lưu/khôi phục phiên; bỏ nút Xem chữ; bố cục thẻ
js/views/grammar.js     đọc bài từ router.param
js/views/cards.js       đọc bài từ router.param
js/core/learnflow.js    addCharCards chỉ khi zhAutoChars; hàm bổ sung thẻ chữ cho từ đã học
js/core/progress.js     zhAutoChars, lọc k: khỏi hàng ôn khi tắt, SCHEMA_VERSION
js/core/guided-state.js mới (tuỳ chọn): save/load/clear phiên guided ở sessionStorage
js/router.js            khôi phục #session từ sessionStorage
js/ui/kanji-panel.js    bộ thủ hiện tại chỗ khi đang trong phiên/hộp
js/ui/components.js     kiểu chữ bấm được (bỏ viền nút)
js/views/learn.js       công tắc "Thêm chữ Hán vào ôn tập" trong ⚙
index.html, css/app.css, css/kanji.css  bố cục phiên học, cỡ chữ, nút ✕, overscroll/touch-action
tests/core.test.js      test SC-001, SC-002, SC-003
specs/003-chinese-learning-flow/spec.md  ghi chú FR-006 đã đổi theo spec 004
```
