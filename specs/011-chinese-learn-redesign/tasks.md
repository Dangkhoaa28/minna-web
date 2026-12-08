# Danh sách việc: Làm lại trang Học, màn học từ mới và Tuỳ chọn

- Commit nhỏ bằng tiếng Việt (feat:/style:/test:/docs:). KHÔNG push.
- Chỉ làm cho tiếng Trung; tiếng Nhật giữ nguyên.
- Bản vẽ đã duyệt nằm trong `designs/`.

## Giai đoạn 1: Lõi
- [x] T001 `learnflow.lessonGroups`, `levelSummary`, `nextLessonAfter`; test SC-001, SC-002
- [x] T002 `optionsPreview(cfg)`; đổi mặc định `zhQuizMode` thành `'choice'`; test SC-004
- [x] T003 `speak(word, { slow })` (file âm thanh `playbackRate` 0.7, giọng đọc `rate` 0.6)
- [x] T003b Nạp `data/examples-zh-hsk1.js` (file đã có sẵn, không viết lại), gắn `w.ex` trong `vocab.js`; test SC-007

## Giai đoạn 2: Trang Học (US1)
- [x] T004 Hàng thẻ cấp HSK (thay 2 ô chọn) + nút Tuỳ chọn
- [x] T005 Thẻ "Bài đang học": thanh theo nhóm, hàng chữ Hán, 3 ô phần (ẩn ô không có), 3 trạng thái nút
- [x] T006 Cột phải: hộp Bài 0 (thêm dòng nhắc) + Luyện thêm dạng danh sách SVG; bỏ thẻ "Ôn lại Bài 0" cũ
- [x] T007 Dải bài lướt ngang:
  - Bài 0 đứng đầu ở HSK 1.
  - Có các nhãn Xong / Đang học / Đang dịch.
  - Nút ‹ › trượt đúng 1 thẻ.
  - Lướt được bằng cảm ứng và chuột; phím ← →.
  - Tự cuộn tới bài đang học.
  - Có chữ "Bài N / tổng" và hàng chấm.
  - Bấm thẻ thì chọn bài.

## Giai đoạn 3: Màn học từ mới (US2)
- [x] T008 Khung chung: thanh trên có ✕, thanh tiến độ 4 đoạn, dòng bước to, 2 cột (1 cột trên màn hẹp), thanh nút cố định, phím tắt
- [x] T009 Làm quen: pinyin tô màu, Hán Việt, tự đọc, Nghe chậm, Từng chữ, câu ví dụ (chữ của từ tô đậm, có nút nghe câu; ẩn khi không có `w.ex`), Nhóm này, Từ trước
- [x] T010 Viết: ô 米, "Nét a / b", lời khen, Xem mẫu, Bỏ qua, nút Tiếp mờ khi chưa xong
- [x] T011 Kiểm tra: ô đáp án dọc 1–4, phản hồi ở thanh dưới, hỏi lại câu sai 1 lần ở cuối nhóm; test SC-003
- [x] T012 Xong nhóm: vòng ✓, "Đúng x/y câu", tiến độ bài theo nhóm, danh sách Nhớ / Ôn sớm, các nút

## Giai đoạn 4: Tuỳ chọn (US3)
- [x] T013 Bảng trượt phải với 4 câu × 3 lựa chọn, ô "Bạn sẽ học thế này", lưu ngay, "✓ Đã lưu"
- [x] T014 Xử lý giá trị cũ (không tự đổi, có ghi "cài đặt cũ"); chân bảng gồm "Hiện lại hộp Bài 0" (chỉ khi đã ẩn) và "Về mặc định"
- [x] T015 Chuyển công tắc `zhAutoChars` sang trang Chữ Hán; xoá các mục cũ trong `#lz-cfg`

## Hoàn thiện
- [x] T016 CSS cho theme sáng / tối / Mùa thu, trên máy tính và điện thoại; so khớp 4 ảnh (SC-005)
- [x] T017 Gửi chủ dự án ảnh chụp:
  - trang Học,
  - 4 màn học (web và điện thoại),
  - bảng Tuỳ chọn.

  **DỪNG, đợi đồng ý.**
- [x] T018 Cập nhật README.md: phần trang Học và phần Tuỳ chọn (tiếng Trung)
- [x] T019 Chạy `node tests/core.test.js`, phải qua hết; kiểm tra tiếng Nhật không đổi; mở bằng `file://`
- [x] T020 Báo cáo cho chủ dự án. KHÔNG push
