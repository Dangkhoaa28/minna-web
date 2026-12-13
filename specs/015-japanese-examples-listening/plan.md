# Kế hoạch kỹ thuật: Spec 015

## Bối cảnh

- Vanilla JS, không build, không module, chạy bằng `file://`. Mọi thứ nằm trong `window.Minna`.
- Dữ liệu mới đã có trên máy: `data/examples-ja-n5.js`, `data/dialogs-ja-n5.js`. Chỉ nạp, không sửa. Thấy lỗi thì ghi vào "Ghi chú" cuối `tasks.md`.
- Tiếng Nhật đọc bằng giọng trình duyệt `ja-JP` qua `speechSynthesis` (không có mp3).

## Các bước

1. **Mốc so sánh**: chụp ảnh zh (Hôm nay, Học, màn học từ mới, Ngữ pháp, Nghe) và ja (menu, trang Học, màn học từ mới, Nghe cũ).
2. **Menu** (`lang.js`, `router.js`, `index.html`):
   - `ja.nav = ['today','learn','review','kanji','grammar','stats']`, `ja.ui.navLearn = 'Học'`.
   - `JA_REDIRECTS` thêm `cards: 'learn:cards'`, `quiz: 'learn:quiz'`.
   - Tìm `#cards`, `go('cards')`, `data-view="cards"` trong các view ja và đổi sang `#learn/cards`. Kiểm tra dock điện thoại ẩn mục Thẻ ở ja.
3. **Tiện ích furigana** (`utils.js`): thêm `rubyMarked(marked, bold)` và `kanaOf(marked)`. Không sửa `furigana()`.
4. **Câu ví dụ** (`index.html`, `vocab.js`, `session.js`):
   - Nạp `data/examples-ja-n5.js` trước `js/core/vocab.js`.
   - `vocab.js` gán `word.ex = JA_EXAMPLES[word.id] || null` ở ja.
   - `session.js` bước Làm quen: nhánh ja vẽ ô Câu ví dụ bằng `rubyMarked`, nghĩa tiếng Việt, nút 🔊 đọc `kanaOf(ex[1])`; tôn trọng `config.furigana`.
   - Nếu zh hiện câu ví dụ ở chỗ khác (thẻ Ôn tập, Lật thẻ) thì ja làm theo.
5. **Bỏ nghe cũ**: gỡ `listening-n5.js`, `listen-scenes.js`, `listen.js` khỏi `index.html` và `git rm`. Sửa `grammar.js`, `main.js`, `router.js` (mảng `VIEWS` vẫn giữ `listen` để chuyển hướng) và test cho hết chỗ gọi tới `Minna.views.listen`.
6. **Nghe hội thoại ja** (`js/views/listen-ja.js` mới, `index.html`, `grammar.js`, `css/app.css`):
   - Nạp `data/dialogs-ja-n5.js` và `js/views/listen-ja.js`.
   - Dựng theo `listen-zh.js`: danh sách bài, đầu bài, 3 bước, giọng `ja-JP`, khoá `jad:<bài>:<bước>`, config `jaListenLesson`, `jaListenHideFuri`, `jaListenHideVi`.
   - Bước 2 không tra từ. Furigana bằng `rubyMarked`, ẩn được.
   - `grammar.js`: nhánh ja của thẻ Nghe gọi `listenJa.render(lHost)` / `listenJa.stop()`.
7. **Trang Học** (`learn.js`): ô "Nghe" ja theo `JA_DIALOGS[lesson]`, dòng phụ "hội thoại của bài", bấm thì lưu `jaListenLesson`.
8. **Test** (`tests/core.test.js`): SC-001 đến SC-005; cập nhật test cũ có `cards` trong nav ja hoặc nói tới `listen.js`.
9. **Kiểm tra tay**: SC-006 (ja), SC-007 (zh so với ảnh bước 1).
10. **README**: ghi phần mới của tiếng Nhật.

## Rủi ro

- `session.js` dùng chung với zh: chỉ thêm nhánh `if (!isZh)` quanh phần vẽ ô ví dụ, giữ nguyên chuỗi HTML của zh.
- Bỏ `listen.js` có thể làm hỏng chỗ khác đang gọi `Minna.views.listen` (ví dụ `main.js` duyệt danh sách view): tìm bằng `grep -rn "views.listen\b"` trước khi xoá.
- Giọng `ja-JP` trên Windows có thể chưa cài: hiện lời nhắc như zh, không báo lỗi.
