# Danh sách việc: MP3 câu ví dụ + Hôm nay theo bài đang học

- Commit nhỏ bằng tiếng Việt (feat:/fix:/test:/docs:). KHÔNG push.
- File `audio/ex/**`, `data/audio-examples.js`, `tools/tts_examples.py`, `tools/tts-examples-cache.json` đã có sẵn: commit nguyên trạng, KHÔNG sửa.

## Giai đoạn 0: Commit phần có sẵn
- [x] T000 Commit `js/views/session.js` đã sửa sẵn (`fix: nút nghe câu ví dụ và ẩn nút nghe dưới cùng ở màn học từ mới`)
- [x] T001 Commit file âm thanh + manifest + script có sẵn (`chore: thêm file MP3 câu ví dụ`)

## Giai đoạn 1: MP3 câu ví dụ
- [x] T002 `index.html` nạp `data/audio-examples.js`
- [x] T003 `fnv1a`, `exampleAudioUrl`, `speakExample` trong `js/ui/components.js`; test SC-001, SC-002, SC-003
- [x] T004 Nút 🔊 câu ví dụ (session.js và chỗ khác nếu có) dùng `speakExample`

## Giai đoạn 2: Hôm nay theo bài đang học (tiếng Nhật)
- [x] T005 `session.js`: `newWords`, `dailyCount`, `thenGuided` dùng `learnflow.currentLesson()` / `todayPlan()` cho cả hai thứ tiếng; test SC-004
- [x] T006 `today.js`: nút Mục tiêu, `#t-start`, `#t-learn`, chữ kế hoạch dùng chung nhánh tiếng Trung

## Hoàn thiện
- [ ] T007 Kiểm tra tay SC-005, SC-006, SC-007 (máy tính + khổ điện thoại)
- [ ] T008 `node tests/core.test.js` qua hết; cập nhật README; đánh dấu xong spec

## Ghi chú
