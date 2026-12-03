# CLAUDE.md

Web học tiếng Nhật (Minna no Nihongo 1–50, N3, N2), chạy hoàn toàn phía trình duyệt.
Bản chạy thật: https://dangkhoaa28.github.io/minna-web/ (GitHub Pages, nhánh `main`).
Chủ dự án là người Việt, không chuyên kỹ thuật: trả lời và viết giao diện bằng tiếng Việt đơn giản.
Nguyên tắc chung: xem `.specify/memory/constitution.md`. README.md mô tả chi tiết từng tính năng.

## Cấu trúc

- `index.html`: khung HTML mọi trang; thứ tự thẻ `<script>` chính là thứ tự phụ thuộc.
- `js/core/`: lõi không đụng DOM (`storage`, `vocab`, `grammar`, `srs` FSRS, `progress`, `cloud` Supabase, `utils`).
- `js/ui/`: thành phần dùng chung (thẻ lật, phát âm, ô kanji, theme, ô Supabase).
- `js/views/`: mỗi trang một file, giao diện `{ init, render, onKey? }`; đăng ký trong `js/router.js` và `js/main.js`.
- `data/`: dữ liệu tĩnh `window.X = ...` (vocab, kanji, grammar, furigana, nghe, bộ thủ, hình).
- `vendor/`: thư viện chép sẵn (daisyUI 5, Tailwind browser, supabase-js, ts-fsrs, wanakana) kèm LICENSE.
- `tools/`: script sinh dữ liệu, không chạy trên web.
- `tests/core.test.js`: test lõi, chạy `node tests/core.test.js`.
- `specs/`: spec, plan, tasks của Spec Kit (lệnh `/speckit-*`).

## Quy ước

- Không dùng ES module, không build: trang phải chạy khi mở bằng `file://`.
- Mọi thứ nằm trong không gian tên `window.Minna` (`Minna.core`, `Minna.ui`, `Minna.views`).
- Tên biến, hàm tiếng Anh camelCase; chú thích, chữ trên giao diện tiếng Việt.
- Tiến độ lưu ở localStorage khoá `mnn-app`. Đổi định dạng thì tăng `SCHEMA_VERSION` trong `js/core/progress.js` và viết bước chuyển dữ liệu cũ.
- Id từ vựng là `bài:vị trí:cách đọc`: chỉ thêm từ ở cuối bài.
- Giao diện dùng lớp daisyUI/Tailwind; CSS riêng để trong `css/app.css`.

## Commit

- Commit nhỏ, tự nhiên, mỗi commit một ý: `feat: …`, `fix: …`, `style: …`, `docs: …`, `chore: …`, `test: …`, mô tả bằng tiếng Việt.
  Ví dụ: `feat: thêm nút đổi ngôn ngữ Nhật/Trung`.
- Đẩy thẳng lên `main` khi chủ dự án đã đồng ý; GitHub Pages tự cập nhật.

## Bản trên máy của chủ dự án

Chủ dự án giữ một bản ở `C:\Users\HP\Downloads\minna-web` (mở bằng nhấp đúp `index.html`).
Khi đổi file của web (html, css, js, data, vendor), nhớ chép các file đã đổi sang thư mục đó cho khớp với repo.
Không cần chép `.claude/`, `.specify/`, `specs/`, `tools/`, `tests/`.
