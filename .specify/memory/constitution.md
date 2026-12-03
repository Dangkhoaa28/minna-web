# Hiến pháp dự án minna-web

## Nguyên tắc cốt lõi

### I. Chạy được không cần cài đặt
Web phải mở được bằng cách nhấp đúp `index.html` (giao thức `file://`) và chạy trên GitHub Pages.
Không dùng ES module, không bước build, không server. Thư viện ngoài chép vào `vendor/` kèm file LICENSE.

### II. Không làm mất tiến độ người học
Tiến độ (localStorage `mnn-app` và bảng Supabase `study_progress`) là dữ liệu quý nhất.
Mọi thay đổi định dạng phải có bước chuyển dữ liệu cũ, tăng `SCHEMA_VERSION`, và có test cho việc chuyển đó.
Id thẻ gắn với vị trí từ trong bài: chỉ thêm từ ở cuối bài, không chèn hay đổi thứ tự.

### III. Lõi tách khỏi giao diện
`js/core/` không đụng DOM và phải có test trong `tests/core.test.js` (`node tests/core.test.js`).
Mỗi trang là một file trong `js/views/` với giao diện `{ init, render, onKey? }`.

### IV. Dữ liệu là file tĩnh, nguồn rõ ràng
Dữ liệu học nằm trong `data/*.js` dạng `window.X = ...`. Ghi nguồn và giấy phép trong README.
Không chép nguyên nội dung sách có bản quyền; chỉ dùng danh sách từ công khai và tự soạn ví dụ.

### V. Đơn giản, tiếng Việt dễ hiểu
Người dùng chính là người Việt không chuyên kỹ thuật. Chữ trên giao diện, README và commit viết bằng tiếng Việt đơn giản.
Chỉ thêm độ phức tạp khi có lý do rõ ràng.

## Quy trình

- Commit nhỏ, mỗi commit một ý, tiền tố `feat:`, `fix:`, `style:`, `docs:`, `chore:`, `test:` và mô tả tiếng Việt.
- Chạy `node tests/core.test.js` trước khi commit thay đổi ở `js/core/`.
- Tính năng lớn đi theo Spec Kit: spec → plan → tasks trong `specs/`, rồi mới viết code khi chủ dự án đồng ý.

## Quản trị

Hiến pháp này đứng trên các thói quen khác của dự án. Sửa đổi phải ghi lại ở đây và tăng phiên bản.

**Version**: 1.0.0 | **Ratified**: 2026-12-03 | **Last Amended**: 2026-12-03
