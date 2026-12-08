# Danh sách việc: Trang Hôm nay học theo bài

Commit nhỏ tiếng Việt (feat:/style:/test:/docs:). KHÔNG push. Chỉ tiếng Trung; tiếng Nhật giữ nguyên. Bản vẽ đã duyệt nằm trong `designs/`.

## Giai đoạn 1: Dữ liệu và lõi
- [x] T001 `progress.js`:
  - `SCHEMA_VERSION` 7, `mistakes` trong `emptyState`, chuyển đổi v6 → v7 có gieo từ thẻ `l ≥ 2`.
  - `merge()` hiểu `mistakes` và `log.ld`.
  - Test SC-005.
- [x] T002 `progress.js`: `recordMistake`, `recordCorrect`, `hardList`, `mistakeOf` cùng các hằng số. Test SC-004.
- [x] T003 `progress.js` `markLessonDone` / `lessonDoneToday`; gọi `markLessonDone` trong `completeGuidedChunk` khi bài vừa hết từ mới.
- [x] T004 `learnflow.todayGoal()`; test SC-001.
- [x] T005 `forecast.roadmapLessons()` và `defaultLessonPace()`; test SC-002, SC-003.

## Giai đoạn 2: Ghi lỗi (US3)
- [x] T006 `typeMistakeKind()` (tone/read) + ghi lỗi và lần đúng trong `answerGuided`, `answer()` và `quiz.js` (chỉ zh, mỗi phiên 1 lần cho mỗi từ).

## Giai đoạn 3: Mục tiêu hôm nay (US1)
- [x] T007 Khung `#t-goal-zh`, ẩn vòng cũ và 3 nút cũ ở zh.
- [x] T008 Vòng SVG 2 màu với "x/2 việc", 2 dòng ôn / học bài, tiêu đề "Hôm nay có 2 việc / Còn 1 việc / Xong việc hôm nay!".
- [x] T009 Một nút với 5 trạng thái theo `action`, nối đúng phiên (ôn rồi tự sang bài).

## Giai đoạn 4: Chặng đường học theo bài (US2)
- [x] T010 `renderRoadZh()`:
  - Câu to và dòng nhỏ theo bài.
  - Nút cấp đang học ghi "x/y".
  - Mỗi cấp ghi "N bài".
  - Nút 1/2/3/5 bài mỗi tuần (xem thử, giữ lựa chọn khi tự vẽ lại mỗi phút).

## Giai đoạn 5: Từ khó (US3)
- [x] T011 `renderHardZh()`:
  - Tiêu đề "Từ khó" kèm tổng số.
  - Lưới ô gồm chữ, pinyin tô màu, nghĩa, chip lý do và 3 chấm.
  - Bấm ô để nghe.
  - Trạng thái trống.
- [x] T012 Tràn trên 8 từ: dòng "+N từ khác đang chờ · Xem tất cả T từ ›" / "Thu gọn"; nút "Kiểm tra N từ khó" / "Kiểm tra 8 từ khó nhất".
- [x] T013 Phiên `hardcheck`: 4 dạng câu, hỏi lại câu sai, chỉ tính lần đầu, không đổi lịch ôn. Test SC-006.
- [x] T014 Hộp kết quả sau khi kiểm tra ("đúng a / b", "k từ được khắc phục: …") và nút xám "Kiểm tra lại".

## Hoàn thiện
- [x] T015 CSS theme sáng/tối, máy tính/điện thoại; so khớp 3 bản vẽ (SC-007).
- [ ] T016 Gửi chủ dự án ảnh chụp 3 khối (máy tính + điện thoại, sáng + tối). **DỪNG, đợi đồng ý**
- [ ] T017 README.md, phần trang Hôm nay (tiếng Trung).
- [ ] T018 `node tests/core.test.js` qua hết; kiểm tra tiếng Nhật không đổi; mở bằng `file://` với một bản tiến độ v6 cũ để chắc không mất dữ liệu.
- [ ] T019 Báo cáo cho chủ dự án. KHÔNG push.
