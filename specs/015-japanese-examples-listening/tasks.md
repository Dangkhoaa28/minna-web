# Danh sách việc: Tiếng Nhật bỏ Flashcard, thêm câu ví dụ, làm lại phần Nghe

- Commit nhỏ bằng tiếng Việt (feat:/style:/test:/docs:/refactor:). KHÔNG push.
- **KHÔNG thay đổi hành vi chế độ tiếng Trung.** File dùng chung chỉ được thêm nhánh ja hoặc thêm hàm mới.
- Dữ liệu `data/examples-ja-n5.js` và `data/dialogs-ja-n5.js` đã có sẵn: chỉ nạp, KHÔNG viết lại. Thấy lỗi thì ghi vào "Ghi chú".

## Giai đoạn 0: Chụp mốc
- [x] T000 Chụp ảnh zh (Hôm nay, Học, màn học từ mới, Ngữ pháp, Nghe) và ja (menu, Học, màn học từ mới, thẻ Nghe cũ)

## Giai đoạn 1: Menu giống tiếng Trung (A)
- [x] T001 `lang.js`: nav ja 6 mục theo thứ tự zh, `navLearn` = "Học"; `router.js`: `JA_REDIRECTS` thêm `cards`, `quiz`; test SC-001, SC-002
- [x] T002 Đổi mọi link `#cards` ở ja sang `#learn/cards`; kiểm tra menu máy tính và dock điện thoại ở ja chỉ còn 6 mục

## Giai đoạn 2: Câu ví dụ (B)
- [x] T003 `utils.js`: thêm `rubyMarked`, `kanaOf`; test SC-004
- [x] T004 Nạp `data/examples-ja-n5.js`; `vocab.js` gán `ex` cho từ ja; test SC-003
- [ ] T005 `session.js`: ô Câu ví dụ ở bước Làm quen cho ja (furigana, in đậm từ, nghĩa, 🔊 đọc bản kana, theo `config.furigana`); chỗ khác có câu ví dụ ở zh thì ja làm theo

## Giai đoạn 3: Phần Nghe mới (C)
- [ ] T006 Gỡ Luyện nghe JLPT cũ: bỏ nạp và `git rm` `data/listening-n5.js`, `js/ui/listen-scenes.js`, `js/views/listen.js`; sửa mọi chỗ còn gọi tới; giữ nguyên dữ liệu cũ trong kho
- [ ] T007 Nạp `data/dialogs-ja-n5.js`; viết `js/views/listen-ja.js`: danh sách bài 1–25, đầu bài, Bước 1 Nghe hiểu, giọng `ja-JP` đọc bản kana, nút đọc chậm
- [ ] T008 Bước 2 Nghe và đọc (furigana, nghĩa, bấm câu để nghe, tô dòng đang đọc, Ẩn furigana / Ẩn nghĩa) và Bước 3 Nghe điền từ (4 lựa chọn, tổng kết); lưu `jad:`, ✓ trong danh sách; test SC-005
- [ ] T009 `grammar.js`: thẻ Nghe ja gọi `listenJa`; `learn.js`: ô "Nghe · hội thoại của bài" theo `JA_DIALOGS`, lưu `jaListenLesson`; CSS `lja-*` nếu cần

## Hoàn thiện
- [ ] T010 `node tests/core.test.js` qua hết; mở `file://` ở ja (SC-006) và zh (SC-007, so với ảnh T000); gửi ảnh cho chủ dự án
- [ ] T011 Cập nhật README và đánh dấu xong spec

## Ghi chú
- `data/examples-ja-n5.js` có 980 câu (từ bài 1 đến `25:15:がんばります`), thiếu từ cuối bài 25 (`25:16:どうぞおげんきで`). Giữ nguyên file dữ liệu theo quy định; giao diện tự ẩn ô ví dụ khi `w.ex === null`.
