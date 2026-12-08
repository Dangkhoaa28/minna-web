# Danh sách việc: Ngữ pháp chi tiết theo bài và Nghe hội thoại

- Commit nhỏ bằng tiếng Việt (feat:/style:/test:/docs:). KHÔNG push.
- Chỉ làm cho tiếng Trung; tiếng Nhật giữ nguyên.
- Bản vẽ đã duyệt nằm trong `designs/`.
- 2 file dữ liệu `data/grammar-zh-detail.js` và `data/dialogs-zh-hsk1.js` đã có sẵn. Chỉ nạp, KHÔNG viết lại. Thấy lỗi nội dung thì ghi vào phần "Ghi chú" cuối file này.

## Giai đoạn 1: Nạp dữ liệu và lõi
- [x] T001 Nạp 2 file dữ liệu mới vào `index.html` và `tests/core.test.js`; tăng `?v=`
- [x] T002 `grammar.js`: `item.detail`, `examplesOf`, `neighbors`; test SC-001, SC-002
- [ ] T003 `js/core/zhseg.js`: `segment`, `buildDict`, `checkOrder`, `stripPunct`; nạp vào `index.html` và test; test SC-003, SC-005
- [ ] T004 Test dữ liệu hội thoại SC-004

## Giai đoạn 2: Trang Ngữ pháp (US1)
- [ ] T005 Khung zh: thẻ cấp có số mẫu, lưới 2 cột, ẩn các điều khiển cũ ở zh (ja không đổi)
- [ ] T006 Cột bài: dòng bài kèm "k mẫu · đã thuộc j", mở bài ra thấy mẫu, chấm xanh, nút "Kiểm tra bài này" (dùng `startQuiz` cũ)
- [ ] T007 Thẻ mẫu, phần đầu: "Bài · Mẫu i/n", tên, nghĩa, nút Đánh dấu đã thuộc; Công thức tô màu theo vai (không có detail thì hiện `form` cũ)
- [ ] T008 3 dạng câu (ẩn dạng null, tô từ khoá, bấm thì đọc), Giải thích, Ví dụ (3 câu, ▶ và 🐢, pinyin, nghĩa)
- [ ] T009 Lỗi hay gặp (✗ / ✓ / lý do)
- [ ] T010 Luyện nhanh xếp chữ: chọn và trả ô, Kiểm tra, Làm lại, Câu khác; đúng thì đọc câu
- [ ] T011 Mẫu trước / Mẫu sau, phím ← →, nhớ `grammarItem`, tự mở theo bài đang học; CSS và màn hẹp

## Giai đoạn 3: Trang Nghe hội thoại (US2)
- [ ] T012 `js/views/listen-zh.js`: khung, cột bài có ✓, đầu bài (vai, mô tả), 3 thẻ bước; `grammar.js` gọi `listenZh.render()` / `stop()`; sửa ô Nghe ở trang Học theo FR-010
- [ ] T013 Giọng đọc theo vai: `voicesZh`, `sayLine`, `playAll` có huỷ; dừng khi đổi bước, bài hoặc trang; không có TTS thì hiện thông báo
- [ ] T014 Bước 1 Nghe hiểu: nghe cả đoạn, "Câu x/n", 🐢, đếm số lần nghe, 2 câu hỏi xáo đáp án, kết quả, lưu `zhd:N:1`
- [ ] T015 Bước 2 Nghe và đọc: lời thoại có nhãn vai, ▶ từng câu, Nghe cả bài tô câu đang đọc, Ẩn pinyin / Ẩn nghĩa, lưu `zhd:N:2`
- [ ] T016 Bấm từ: tách từ bằng `zhseg`, popover (chữ, pinyin, nghĩa, 🔊), `speak` giọng thật, tên riêng, nghĩa từng chữ khi không có trong từ điển
- [ ] T017 Bước 3 Nghe điền từ: lời thoại che câu chưa làm, chỗ trống, 4 ô xáo, Kiểm tra, đúng/sai (sai thì đọc lại câu), bấm đáp án để nghe giọng thật, tổng kết, lưu `zhd:N:3`
- [ ] T018 Phím tắt (Space, 1–4, Enter); CSS và màn hẹp

## Giai đoạn 4: Bỏ bài nghe cũ của zh (US3)
- [ ] T019 Gỡ `data/listening-zh.js` (thẻ script và file), xoá nhánh zh trong `js/views/listen.js`; kiểm tra Luyện nghe JLPT của tiếng Nhật vẫn chạy; SC-008

## Hoàn thiện
- [ ] T020 Chạy `node tests/core.test.js` cho mọi test qua (SC-006); mở file:// kiểm tra cả zh và ja, Console sạch (SC-007)
- [ ] T021 Cập nhật README (mục Ngữ pháp, Nghe) và đánh dấu xong spec

## Ghi chú
