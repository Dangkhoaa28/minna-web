# Kế hoạch kỹ thuật: Spec 016

## Bối cảnh

- Vanilla JS, không build, không module, chạy bằng `file://`. Mọi thứ nằm trong `window.Minna`.
- 6 file dữ liệu mới đã nằm trong `data/`. Chỉ nạp, không sửa.
- Spec 015 đã làm xong: ô Câu ví dụ (`session.js`), trang Nghe ja (`js/views/listen-ja.js`), ô Nghe ở trang Học (`learn.js`).

## Các bước

1. **Mốc so sánh**: chụp ảnh zh (Nghe, Học, màn học từ mới) và ja (Nghe N5, màn học từ mới bài 1).
2. **Nạp dữ liệu** (`index.html`): thêm 6 thẻ `<script>` sau hai file N5, cùng kiểu `?v=` mới. File `examples-ja-*` phải đứng trước `js/core/vocab.js`. Commit cả các file data ja còn `??` trong `git status`.
3. **Test dữ liệu** (`tests/core.test.js`): SC-001, SC-002. Nạp file như các test N5 hiện có.
4. **Chọn cấp ở trang Nghe** (`listen-ja.js`):
   - `levelOf(lesson)`: `<=25 → 5`, `<=50 → 4`, `<200 → 3`, còn lại `→ 2`.
   - `state.level`, `lessonsOfLevel(lv)`, hàng nút cấp, tiêu đề cột theo cấp, "Bài sau" trong cùng cấp. Chép cách làm từ `listen-zh.js` (dòng có `levelOf`, `lessonsOfLevel`, `data-lzh-level`), đổi tiền tố thành `lja`.
   - Config `jaListenLevel` lưu bằng `progress.updateConfig(..., { sync: false })`.
   - Xuất `levelOf` để test SC-003.
5. **CSS**: dùng lại class `gz-lv` có sẵn. Kiểm tra câu N3/N2 dài trong ô ví dụ và trong Bước 2 Nghe và đọc xuống dòng được (`overflow-wrap: anywhere` nếu cần, chỉ cho class `lja-*` hoặc ô ví dụ ja).
6. **Kiểm tra tay**: SC-004, SC-005, SC-006.
7. **README**: ghi tiếng Nhật đã có câu ví dụ và hội thoại cho N5 đến N2.

## Rủi ro

- Nạp thêm khoảng 1 MB dữ liệu: kiểm tra trang vẫn mở nhanh bằng `file://` trên máy yếu. Nếu chậm rõ rệt, ghi vào Ghi chú, không tự tách file.
- Bài N3, N2 có câu dài: giọng ja-JP đọc lâu hơn, nút đọc chậm vẫn phải dừng được giữa chừng.
- Không đổi khoá `jad:` để không mất ✓ của N5.
