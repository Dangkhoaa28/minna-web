# Danh sách việc: Gộp và sắp xếp lại luồng học tiếng Trung

**Đầu vào**: [spec.md](./spec.md), [plan.md](./plan.md)
**Định dạng**: `[ID] [P?] [Câu chuyện] Mô tả`. `[P]` = làm song song được.
Mỗi việc một commit nhỏ tiếng Việt. KHÔNG push. Chỉ implement khi chủ dự án đồng ý. Tiếng Nhật không đổi.

## Giai đoạn 1: Nền tảng

- [x] T001 `js/core/progress.js`: cấu hình zh mới (`zhLessons`, `zhCurrent`, `zhChunk`, `zhWriteStep`, `zhQuizMode`), tăng `SCHEMA_VERSION`, bước chuyển gộp 3 danh sách bài cũ
- [x] T002 Test chuyển dữ liệu: thẻ từ, `k:`, `r:` và các danh sách bài cũ được giữ (SC-004)
- [x] T003 `js/core/learnflow.js`: `currentLesson`, `advanceIfDone`, `nextChunk`, `firstGrade`, `newCharsOf`, `addCharCards`, `lessonProgress`
- [x] T004 [P] Test `learnflow` (SC-003: 1 từ có 2 chữ mới → 1 thẻ từ + 2 thẻ chữ, chỉ tiêu giảm 1)
- [x] T005 `js/core/lang.js` + `js/router.js`: `nav` theo gói, hash có tham số (`#learn/quiz`…), đổi hướng đường cũ ở zh
- [x] T006 [P] Test router: 6 mục menu ở zh, đường cũ mở đúng trang/tab, hash tiếng Nhật không đổi (SC-002, SC-006)

## Giai đoạn 2: Trang Học có lộ trình (US1) 🎯

- [x] T007 [US1] `index.html` + `js/views/learn.js`: bố cục mới (chọn cấp/bài 1 dòng, thẻ Bài đang học, nút Học tiếp, khu Luyện thêm, popover tuỳ chọn)
- [x] T008 [US1] `js/views/session.js`: chế độ `guided` (thanh bước, Làm quen → Viết → Kiểm tra nhanh, nhóm N/M)
- [x] T009 [US1] Tách hàm tạo câu hỏi trong `js/views/quiz.js` để phiên guided dùng lại; kiểu trộn / chọn / gõ
- [x] T010 [US1] Kết thúc nhóm: ghi FSRS bằng `firstGrade`, `addCharCards`, lưu ngay; màn tóm tắt và các nút bước tiếp
- [x] T011 [US1] `js/views/cards.js`, `js/views/quiz.js`: nhận bài từ cấu hình chung, mở trong `#learn/cards`, `#learn/quiz`; thêm `#learn/list` (danh sách từ + trạng thái)
- [x] T012 [US1] `css/app.css`: bố cục trang Học trên máy tính và điện thoại

## Giai đoạn 3: Chữ Hán mở ngay trong từ (US2)

- [x] T013 [US2] `js/ui/components.js`: `clickableHanzi(word)` + hộp chi tiết chữ dùng `KanjiPanel`
- [x] T014 [US2] Gắn vào Làm quen, Lật thẻ, Danh sách từ, mặt sau thẻ Ôn tập

## Giai đoạn 4: Hàng ôn chung (US3)

- [x] T015 [US3] `js/core/progress.js`: hàng đến hạn zh = từ + `k:`, lọc `r:`, bỏ chỉ tiêu chữ/bộ thủ riêng ở zh
- [x] T016 [US3] `js/views/session.js`, `js/views/review.js`: hiển thị thẻ chữ (mặt sau: pinyin · Hán Việt · nghĩa · Cách nhớ)
- [x] T017 [US3] `js/views/today.js`, `js/views/stats.js`: một nút Bắt đầu hôm nay; Chữ của ngày theo bài đang học; bỏ số liệu bộ thủ mới ở zh

## Giai đoạn 5: Chữ Hán + Bộ thủ, Ngữ pháp + Nghe (US4, US5)

- [x] T018 [US4] `js/views/kanji.js`: tab Chữ | Bộ thủ, lọc trạng thái, ô tìm (chữ / pinyin không dấu / Hán Việt không dấu); bỏ nút học/ôn chữ riêng ở zh
- [x] T019 [US4] `js/views/radicals.js`: `render(container)` để chạy trong tab; bỏ học/ôn bộ thủ ở zh; bấm bộ thủ trong chi tiết chữ → mở đúng bộ
- [x] T020 [P] [US5] `js/views/grammar.js` + `js/views/listen.js`: tab Ngữ pháp | Nghe, ô chọn cấp/bài chung, Ngữ pháp mở bài đang học

## Giai đoạn 6: Sửa lỗi hiển thị (US6)

- [x] T021 [US6] Rà mọi chuỗi "kanji" trong `js/` và `index.html`, đưa qua `lang.t()`; test quét chuỗi zh (SC-005)
- [x] T022 [P] [US6] `css/kanji.css` (+ `js/ui/hanzi-writer.js` nếu cần): lưới 田 rõ ràng ở ô nét và ô luyện viết, cả theme sáng và tối

## Giai đoạn 7: Hoàn thiện

- [ ] T023 README: mục tiếng Trung theo bố cục mới
- [ ] T024 Chạy `node tests/core.test.js` (qua hết); mở `index.html` kiểm tra cả `ja` và `zh`, trên máy tính và điện thoại; kiểm tra SC-001 (2 lần bấm)
- [ ] T025 Báo cáo cho chủ dự án: đã xong gì, ảnh hoặc mô tả, việc còn lại. KHÔNG push

## Thứ tự

Giai đoạn 1 trước hết. Giai đoạn 2 là phần chính (MVP). Giai đoạn 3, 4 làm sau 2. Giai đoạn 5, 6 làm song song được. Giai đoạn 7 cuối cùng.
