# Danh sách việc: Giao diện tiếng Nhật giống tiếng Trung

- Commit nhỏ bằng tiếng Việt (feat:/style:/test:/docs:). KHÔNG push.
- **KHÔNG thay đổi hành vi chế độ tiếng Trung.** File dùng chung chỉ được thêm nhánh ja.
- Dữ liệu `data/kana-ja.js` đã có sẵn: chỉ nạp, KHÔNG viết lại. Thấy lỗi thì ghi vào "Ghi chú".

## Giai đoạn 0: Chụp mốc
- [x] T000 Chụp ảnh chế độ zh (Hôm nay, Học, Chữ Hán, Ngữ pháp, Nghe) và ja (các trang hiện tại) làm mốc so sánh

## Giai đoạn 1: Lõi
- [x] T001 Nạp `data/kana-ja.js`; viết `js/core/kana.js` (`cellsOf`, `distractors`, `makeQuiz`); test SC-001, SC-002
- [x] T002 `learnflow.js`: khoá config theo thứ tiếng (ja: `jaCurrent` / `learnLessons`); test SC-003 (gồm cả trường hợp zh không đổi)
- [x] T003 `session.js`: bật `recordMistake` / `recordCorrect` cho ja; test SC-004

## Giai đoạn 2: Thanh menu (US3)
- [x] T004 `lang.js` nav và nhãn ja ("Chữ", "Ngữ pháp & Nghe"); `router.js` `JA_REDIRECTS`; dock điện thoại

## Giai đoạn 3: Trang Chữ (US1)
- [x] T005 `kanji.js`: 3 thẻ cho ja (Hiragana · Katakana / Kanji / Bộ thủ), dời Bộ thủ như zh
- [x] T006 `js/views/kana.js`: thanh điều khiển (Hiragana / Katakana / Cả hai, Ẩn romaji), bảng âm cơ bản, âm có dấu, âm ghép, Katakana mở rộng, ghi chú phát âm; bấm để đọc và mở ô nhỏ; CSS
- [x] T007 Luyện nhận mặt chữ (2 kiểu câu, chọn phạm vi và bảng, kết quả, lưu `jaKanaDone`)

## Giai đoạn 3b: Trang Học, màn học từ mới, Tuỳ chọn
- [x] T008 Trang Học ja: thẻ cấp N5/N4/N3/N2, thẻ Bài đang học (3 trạng thái, ô phần), cột phải (hộp Bài 0 Kana + Luyện thêm), dải bài lướt ngang có Bài 0 Kana đứng đầu ở N5; zh không đổi
- [x] T008b Tuỳ chọn 4 câu cho ja (ô ví dụ 先生, chữ "tự gõ cách đọc"); bỏ chip, ô số từ và nút cũ ở ja; test SC-008
- [x] T008c Phiên `guided` ja, bước Làm quen (kana, romaji, Hán Việt, Từng chữ có On/Kun và cách nhớ, Nghe chậm, Nhóm này, Từ trước; ẩn ô ví dụ)
- [x] T008d `js/ui/kanji-trace.js` và bước Viết ja (ô 米, chữ mẫu mờ, Xem mẫu chạy nét, viết tay, đếm nét, Xong / Viết lại / Bỏ qua; bỏ bước khi từ chỉ có kana)
- [x] T008e Bước Kiểm tra ja (choice / reverse / type gõ romaji ra kana), hỏi lại câu sai, Xong nhóm, chấm FSRS, nhớ phiên dở, Từ khó; SC-009

## Giai đoạn 4: Ngữ pháp & Nghe (US3)
- [x] T009 `grammar.js`: 2 thẻ cho ja; thẻ Nghe dùng Luyện nghe JLPT cũ
- [x] T010 Bố cục theo bài cho ja (thẻ bộ, cột bài, thẻ mẫu, furigana, ▶ đọc, Mẫu trước / Mẫu sau, giữ "Kiểm tra bài này"); ẩn các khối chưa có dữ liệu

## Giai đoạn 5: Hôm nay (US2)
- [ ] T011 Mục tiêu hôm nay 2 màu cho ja, nút hành động gọi `learn` / `daily` theo spec C.1
- [ ] T012 Tuần này và Chặng đường theo bài cho ja (dòng phụ là mẫu ngữ pháp đầu bài)
- [ ] T013 Từ khó cho ja; Dự báo bản mới nếu chạy được

## Hoàn thiện
- [ ] T014 `node tests/core.test.js` qua hết; mở file:// ở ja (SC-006) và zh (SC-007, so với ảnh T000); gửi ảnh cho chủ dự án
- [ ] T015 Cập nhật README và đánh dấu xong spec

## Ghi chú
