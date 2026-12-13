# Checklist: 010-chinese-today-goal-hard

- [x] Phạm vi đúng chốt của chủ dự án:
  - Mục tiêu hôm nay: vòng 2 màu + 1 nút, học theo bài, không ghi số từ mới, không ghi thời gian.
  - Chặng đường học theo bài.
  - Từ khó giữ chỗ cũ, có nút kiểm tra, tối đa 8 từ và có dòng tràn.
- [x] Có 3 bản vẽ đã duyệt trong `designs/`.
- [x] Hiện trạng được kiểm tra bằng code thật (commit 6901853):
  - `renderGoal()` và 3 nút `#t-start` / `#t-review` / `#t-learn`.
  - `renderRoadZh()` / `forecast.roadmap()`.
  - `hardestWords()` theo `card.l`.
  - Phiên `hard` có chấm FSRS.
  - Các điểm có câu trả lời sai: `answerGuided`, `answer`, `quiz.js`.
- [x] Mỗi câu chuyện kiểm tra độc lập được (hàm lõi có test).
- [x] Dữ liệu mới có chuyển đổi (v6 → v7), có `merge()`, có test không mất tiến độ.
- [x] Có bước gửi ảnh cho chủ dự án duyệt (T016).
- [x] Tiếng Nhật không đổi; khối Lịch ôn tuần này (009) không đổi.
- Đối chiếu FR → task:

  | FR | Task |
  |---|---|
  | FR-001 | T002 |
  | FR-002 | T006 |
  | FR-003 | T004 |
  | FR-004 | T005 |
  | FR-005 | T007, T008, T009 |
  | FR-006 | T010 |
  | FR-007 | T011, T012, T014 |
  | FR-008 | T013 |
  | FR-009 | T001, T003 |
  | FR-010 | T015, T018 |
