# Đặc tả: Mở rộng câu ví dụ và hội thoại Nghe tới HSK 3 (tiếng Trung)

**Nhánh tính năng**: `013-chinese-hsk23-content` (làm trên nhánh git `001-chinese-language` như các spec trước)
**Ngày tạo**: 2026-12-08
**Trạng thái**: Chủ dự án đã yêu cầu ("làm full tới HSK 3", "cập nhật vào task 013")
**Yêu cầu gốc**: HSK 1 đã có câu ví dụ (spec 011) và hội thoại Nghe (spec 012). Chủ dự án muốn có đủ cả hai cho HSK 2 và HSK 3. Ngữ pháp chi tiết đã đủ 66 mẫu HSK 1–3 trong spec 012, không cần làm thêm.

**Phụ thuộc**: làm sau khi xong 012. Spec này chỉ nạp thêm dữ liệu và mở rộng phạm vi của trang Nghe mà 012 tạo ra. Không đổi giao diện.

**Dữ liệu đã soạn xong, chỉ cần nạp, không viết lại**:

| File | Nội dung |
|---|---|
| `data/examples-zh-hsk2.js` | 197 câu ví dụ, khớp đủ 200 từ HSK 2. Từ trùng với HSK 1 (ví dụ 点, 过) thì dùng câu đã có ở HSK 1. |
| `data/examples-zh-hsk3.js` | 491 câu ví dụ, khớp đủ 500 từ HSK 3. Từ trùng với cấp dưới (ví dụ 会, 还, 长, 站, 过去) thì dùng câu đã có. |
| `data/dialogs-zh-hsk2.js` | 15 hội thoại cho bài sách 2001–2015 (90 câu, 30 câu hỏi, 90 chỗ trống). |
| `data/dialogs-zh-hsk3.js` | 20 hội thoại cho bài sách 3001–3020 (120 câu, 40 câu hỏi, 120 chỗ trống). |

Định dạng giống hệt file HSK 1:
- Câu ví dụ: `window.ZH_EXAMPLES = Object.assign(window.ZH_EXAMPLES || {}, { "từ": [câu, pinyin, nghĩa] })`.
- Hội thoại: `window.ZH_DIALOGS = Object.assign(window.ZH_DIALOGS || {}, { 2001: {...} })`, cấu trúc xem spec 012 phần "Dữ liệu".

Các bài "mở rộng" theo chủ đề (2016–2019, 3021–3030) không có hội thoại, vì đó là danh sách từ, không phải bài sách.

Chỉ đổi chế độ tiếng Trung; tiếng Nhật giữ nguyên. Không đổi `SCHEMA_VERSION`.

## Thiết kế

1. **Câu ví dụ**:
   - Nạp `examples-zh-hsk2.js` và `examples-zh-hsk3.js` ngay sau `examples-zh-hsk1.js`, trước `vocab.js`.
   - `vocab.js` đã gắn `w.ex = ZH_EXAMPLES[chữ]` từ spec 011, nên màn Làm quen tự hiện câu ví dụ cho từ HSK 2–3. Không cần sửa giao diện.
2. **Hội thoại**:
   - Nạp `dialogs-zh-hsk2.js` và `dialogs-zh-hsk3.js` sau `dialogs-zh-hsk1.js`.
   - **Trang Nghe** (`js/views/listen-zh.js` từ 012):
     - Thêm hàng thẻ cấp "HSK 1 · 15 bài", "HSK 2 · 15 bài", "HSK 3 · 20 bài" ở đầu cột trái, cùng kiểu với thẻ cấp của trang Ngữ pháp.
     - Danh sách bài lấy theo cấp đang chọn (khoá 1001–1015, 2001–2015, 3001–3020).
     - Bỏ dòng "HSK 2 trở lên: sắp có".
     - Bài mặc định vẫn là bài đang học nếu bài đó có hội thoại.
   - **Trang Học** (FR-010 của 012): ô Nghe hiện cho mọi bài có hội thoại (`ZH_DIALOGS[bài]`), không chỉ HSK 1.
   - Tiến độ vẫn lưu bằng `recordListen('zhd:<bài>:<bước>')`, không đổi gì.
3. **Tên riêng** (`n`) trong hội thoại HSK 2–3 gồm 安, 李月, 王明, 北京 và 王 (trong 王经理). Tách từ theo `zhseg` của 012 như cũ.

## Kịch bản người dùng

### Câu chuyện 1: Học từ HSK 2–3 cũng có câu ví dụ (P1)
Người học đang ở HSK 2 bấm học nhóm mới. Ở màn Làm quen, mỗi từ có một câu ví dụ, từ đó được tô đậm, và có nút nghe câu.

### Câu chuyện 2: Luyện nghe theo bài ở HSK 2–3 (P1)
Người học mở thẻ Nghe, chọn thẻ HSK 3, chọn Bài 7 và học đủ 3 bước như ở HSK 1.

## Yêu cầu chức năng

- **FR-001**: nạp 4 file dữ liệu mới vào `index.html` và vào `loadApp()` trong `tests/core.test.js`.
- **FR-002**: trang Nghe có thẻ cấp HSK 1/2/3. Danh sách bài đổi theo cấp, và nhớ cấp đang xem vào config `zhListenLevel`.
- **FR-003**: ô Nghe trên trang Học hiện cho mọi bài có hội thoại.

## Tiêu chí thành công

- **SC-001**: test kiểm tra mọi từ HSK 1–3 (`Minna.core.vocab.all`, chỉ các bài 1001–3999) đều có `w.ex`.
- **SC-002**: test kiểm tra `ZH_DIALOGS` có đủ 50 bài: 1001–1015, 2001–2015, 3001–3020. Mỗi bài thoả các điều kiện của SC-004 trong 012 (4–8 câu, 2 câu hỏi, mỗi câu 3 lựa chọn, `fill` đủ số câu, đáp án xuất hiện đúng 1 lần trong câu, không trùng từ nhiễu).
- **SC-003**: test kiểm tra mỗi câu ví dụ có chứa từ của nó, bỏ ngoặc như `有时（候）` → `有时`.
- **SC-004**: `node tests/core.test.js` qua hết.
- **SC-005**: mở file:// thì màn Làm quen của một từ HSK 3 có câu ví dụ, và trang Nghe ở thẻ HSK 2 hoặc 3 chạy đủ 3 bước. Console không có lỗi.

## Làm rõ (đã tự quyết)

1. Từ có ở nhiều cấp thì chỉ có 1 câu ví dụ, của cấp thấp nhất. Lý do: `ZH_EXAMPLES` tra theo chữ Hán.
2. Bài mở rộng theo chủ đề không có hội thoại, nên trang Nghe chỉ liệt kê bài sách.
3. Một số từ nhiễu trong bài điền từ nằm ngoài danh sách từ (ví dụ 帽子, 到达). `speak()` tự đọc bằng giọng trình duyệt khi không có file người thật.
