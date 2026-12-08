# Danh sách việc: Tên bài đồng nhất và nghĩa tiếng Việt

Commit nhỏ tiếng Việt. KHÔNG push. Chỉ tiếng Trung.

## Giai đoạn 1: Tên bài đồng nhất (US1)
- [x] T001 Định dạng mới cho `ZH_LESSON_TITLES` + hàm `vocab.lessonLabel`; test SC-001
- [x] T002 Đổi tên toàn bộ bài HSK 1–3 (dịch tên sách sang tiếng Việt, bài bổ sung thành "Mở rộng", số bài liên tục)
- [x] T003 Dùng `lessonLabel` ở Học, ô chọn bài, phiên học, Ngữ pháp, Hôm nay, Thống kê

## Giai đoạn 2: Nghĩa tiếng Việt HSK 4 (US2)
- [x] T004 `tools/hsk/translate-vi.py` với CC-CEDICT, dịch theo nghĩa cả từ
- [x] T005 Dịch 30 từ mẫu (10 HSK 4, 10 HSK 5, 10 HSK 6), gửi chủ dự án. **DỪNG, đợi đồng ý**
- [x] T006 Dịch toàn bộ HSK 4, rà tay; chia bài theo chủ đề 40–60 từ, đặt tên tiếng Việt
- [x] T007 Bảng chuyển id + bước chuyển tiến độ nếu id đổi; test SC-004

## Giai đoạn 3: HSK 5, 6 (US2)
- [x] T008 Dịch + chia bài HSK 5
- [x] T009 Dịch + chia bài HSK 6
- [x] T010 Test SC-002, SC-003

## Giai đoạn 4: HSK 7–9 (US2, ưu tiên thấp)
- [x] T011 Gắn nhãn "Đang dịch", ẩn khỏi Học tiếp; bỏ 15 từ trùng
- [ ] T012 Dịch + chia bài HSK 7–9 (có thể làm nhiều đợt, mỗi đợt báo cáo)

## Hoàn thiện
- [x] T013 README: nguồn CC-CEDICT, cách chạy script
- [x] T014 `node tests/core.test.js`; thử tay cả 2 ngôn ngữ
- [x] T015 Báo cáo cho chủ dự án. KHÔNG push
