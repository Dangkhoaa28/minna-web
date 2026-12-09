# Danh sách việc: Câu ví dụ và hội thoại nghe N4, N3, N2

- Commit nhỏ bằng tiếng Việt (feat:/style:/test:/docs:). KHÔNG push.
- **KHÔNG thay đổi hành vi chế độ tiếng Trung.**
- 6 file `data/examples-ja-n4|n3|n2.js`, `data/dialogs-ja-n4|n3|n2.js` đã có sẵn: chỉ nạp, KHÔNG viết lại. Thấy lỗi thì ghi vào "Ghi chú".

## Giai đoạn 0: Chụp mốc
- [x] T000 Chụp ảnh zh (Nghe, Học, màn học từ mới) và ja (Nghe N5, màn học từ mới bài 1)

## Giai đoạn 1: Nạp dữ liệu (A, B)
- [x] T001 `index.html` nạp 6 file mới (câu ví dụ trước `vocab.js`); commit cả file data ja còn chưa commit
- [x] T002 Test SC-001, SC-002 trong `tests/core.test.js`
- [ ] T003 Kiểm tra ô Câu ví dụ ở bài 30, 115, 220 (máy tính và điện thoại); sửa CSS xuống dòng nếu câu N3/N2 tràn (SC-005)

## Giai đoạn 2: Nghe theo cấp (C)
- [ ] T004 `listen-ja.js`: `levelOf`, hàng nút N5/N4/N3/N2, tiêu đề theo cấp, "Bài sau" trong cùng cấp, lưu `jaListenLevel`; test SC-003
- [ ] T005 Kiểm tra ô Nghe ở trang Học bài N4/N3/N2 mở đúng bài và đúng cấp; kiểm tra tay SC-004

## Hoàn thiện
- [ ] T006 `node tests/core.test.js` qua hết; so zh với ảnh T000 (SC-006); gửi ảnh cho chủ dự án
- [ ] T007 Cập nhật README và đánh dấu xong spec

## Ghi chú
