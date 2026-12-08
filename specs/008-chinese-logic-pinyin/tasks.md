# Danh sách việc: Sửa logic học tiếng Trung và thêm Bài 0

Commit nhỏ tiếng Việt (fix:/feat:/test:/docs:). KHÔNG push. Chỉ tiếng Trung. Không ghi đè thay đổi chưa commit ở `js/views/session.js`, `css/app.css` (commit chúng trước: "fix: sửa âm thanh khi chuyển từ Học sang Kiểm tra").

## Giai đoạn 0: Chuẩn bị
- [x] T001 Chạy `node tests/core.test.js`; commit thay đổi âm thanh đang dở nếu test qua

## Giai đoạn 1: "Bắt đầu hôm nay" đúng bài (US1, P1)
- [x] T002 `learnflow.todayPlan()` (due, newCount, lesson); test SC-002
- [x] T003 `today.js` dùng `todayPlan()` cho vòng tròn, dòng mô tả, nút; bố cục không đổi
- [x] T004 Nút `#t-start` ở zh: có đến hạn → phiên ôn + cờ "học tiếp"; `newWords`/`dailyCount` zh bỏ `learnLessons`
- [x] T005 `session.finish()`: nút "Học tiếp <bài> (n từ mới)" mở guided; test SC-001

## Giai đoạn 2: Sửa logic nhỏ (US2, US3, US4)
- [x] T006 Trang Học: nút "Ôn lại bài này" luôn hiện khi bài có từ đã học (FR-003)
- [x] T007 Trang Chữ Hán: tab HSK 4, 5, 6, 7–9; test SC-003 (FR-004)
- [x] T008 Màn Xong nhóm: ẩn "Ngữ pháp bài này" khi bài không có ngữ pháp (FR-005)
- [x] T009 Sửa chữ: tên app theo cấp, tiêu đề/mô tả trang Chữ Hán, câu ở Hôm nay, chân trang nguồn zh (FR-006)

## Giai đoạn 3: Bài 0 pinyin (US5, P1)
- [x] T010 `data/pinyin-zh.js`: 6 màn nội dung + 10–15 câu bài tập theo bảng trong spec; nạp khi zh; test SC-005
- [x] T011 `progress`: khoá `zhPinyinDone`, `zhPinyinSkipped`, `zhPinyinBest`, `zhOnboarded` + hàm chấm; test SC-004
- [x] T012 `js/views/pinyin.js`: các màn, nút 🔊, hình thanh SVG + màu, phím tắt; công cụ `#learn/pinyin`
- [x] T013 Bài tập cuối bài: chấm, ≥ 80% hoàn thành, sai thì hiện đáp án + nghe lại
- [x] T014 Thẻ mời Bài 0 trên trang Học + liên kết "Ôn lại Bài 0" trong "Luyện thêm"
- [x] T015 Hộp hỏi lần đầu "Bạn đã biết pinyin chưa?" (daisyUI dialog), chỉ hỏi một lần
- [ ] T016 Gửi chủ dự án ảnh chụp các màn Bài 0 (máy tính + điện thoại). **DỪNG, đợi đồng ý**

## Hoàn thiện
- [ ] T017 README.md phần tiếng Trung: Bài 0 và các sửa đổi
- [ ] T018 `node tests/core.test.js` qua hết; thử tay SC-006 cả 2 ngôn ngữ, theme sáng/tối
- [ ] T019 Báo cáo cho chủ dự án. KHÔNG push
