# Checklist: 011-chinese-learn-redesign

- [x] Phạm vi đúng với những gì chủ dự án đã chốt:
  - Trang Học có dải bài lướt ngang với nút ‹ ›, Bài 0 luôn là thẻ đầu.
  - 4 màn học: Làm quen / Viết / Kiểm tra / Xong nhóm, làm bản web trước.
  - Tuỳ chọn gồm 4 câu hỏi đời thường, có ô "Bạn sẽ học thế này", không có phần Nâng cao.
- [x] Có đủ 4 ảnh đã duyệt trong `designs/`.
- [x] Hiện trạng đã đối chiếu với code thật:
  - `learn.js` `renderZh()`, `#lz-cfg` (5 mục), `#lz-pinyin-card`.
  - `session.js`: `renderGuided`, `finishGuided`, `answerGuided`.
  - Dữ liệu từ không có câu ví dụ.
  - Các giá trị cấu hình mặc định.
- [x] Câu ví dụ: chỉ để sẵn chỗ, ẩn khi không có dữ liệu, không soạn dữ liệu trong spec này.
- [x] Mỗi câu chuyện người dùng kiểm tra độc lập được (hàm lõi đều có test).
- [x] Có bước gửi ảnh cho chủ dự án duyệt (T017).
- [x] Không đổi định dạng tiến độ, không đổi lịch ôn. Tiếng Nhật giữ nguyên.
- Ánh xạ FR → task:

  | FR | Task |
  |---|---|
  | FR-001 | T001 |
  | FR-002 | T004, T005, T006, T007 |
  | FR-003 | T008 |
  | FR-004 | T003, T009 |
  | FR-005 | T010 |
  | FR-006 | T011 |
  | FR-007 | T012 |
  | FR-008 | T002, T013, T014 |
  | FR-009 | T015 |
  | FR-010 | T016, T019 |
