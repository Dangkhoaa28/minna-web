# Đặc tả: Tên bài đồng nhất và nghĩa tiếng Việt cho mọi cấp HSK

**Nhánh tính năng**: `006-chinese-lessons-meanings`
**Ngày tạo**: 2026-12-03
**Trạng thái**: Chờ chủ dự án duyệt
**Yêu cầu gốc**: "nội dung các bài học của tôi ko được mạch lạc… bài 1 tên chữ Hán… có thêm bài bổ sung tiếng Việt, làm sao cho nó đồng nhất đi; HSK 1 đến 3 có dịch nghĩa còn HSK 3 trở lên nghĩa toàn tiếng Anh phải không".
**Phạm vi**: chỉ dữ liệu và cách hiển thị tên bài/nghĩa ở chế độ tiếng Trung. Tiếng Nhật không đổi.

## Hiện trạng (đếm trên bản ở Downloads\minna-web)

| Cấp | Số bài | Số từ | Nghĩa tiếng Việt | Tên bài |
|---|---|---|---|---|
| HSK 1 | 21 | 300 | ✅ 300 | 15 bài "Bài N · 你好…" (chữ Hán) + 6 bài "HSK 1 bổ sung k · <tiếng Việt>" |
| HSK 2 | 19 | 200 | ✅ 200 | 15 bài chữ Hán + 4 bài bổ sung tiếng Việt |
| HSK 3 | 30 | 500 | ✅ 500 | 20 bài chữ Hán + 10 bài bổ sung tiếng Việt |
| HSK 4 | 20 | 1.000 | ❌ ~982 tiếng Anh | không có tên |
| HSK 5 | 32 | 1.600 | ❌ ~1.596 tiếng Anh | không có tên |
| HSK 6 | 36 | 1.800 | ❌ ~1.799 tiếng Anh | không có tên |
| HSK 7–9 | 112 | 5.600 | ❌ 5.600 tiếng Anh | không có tên |

Thêm: nghĩa tiếng Anh ở HSK 4 trở lên nhiều chỗ **sai**, vì bị ghép nghĩa từng chữ thay vì nghĩa của cả từ: 按摩 "to check · to scour" (đúng: xoa bóp), 暗示 "dark · altar" (đúng: ám chỉ), 安检 "peaceful · to check" (đúng: kiểm tra an ninh). HSK 7–9 có 15 từ bị trùng (ví dụ 挨 xuất hiện 2 lần).

## Kịch bản người dùng

### Câu chuyện 1: Tên bài cùng một kiểu (P1)

Mọi bài ở mọi cấp hiện theo **một** mẫu:

- Dòng chính: `HSK <cấp> · Bài <số> · <tên tiếng Việt>`
- Dòng phụ (nhỏ, mờ): tên chữ Hán của bài + pinyin (nếu bài theo sách), hoặc "Mở rộng" (nếu bài bổ sung)

Ví dụ:
- `HSK 1 · Bài 3 · Bạn tên là gì?` — phụ: `你叫什么名字 · Nǐ jiào shénme míngzi`
- `HSK 1 · Bài 16 · Đại từ & từ chỉ định` — phụ: `Mở rộng (từ HSK 1 không có trong sách)`
- `HSK 4 · Bài 5 · Công việc & văn phòng` — phụ: `Chủ đề`

1. Số bài liên tục trong mỗi cấp (bài bổ sung không đánh số lại từ 1, không dùng chữ "bổ sung" ở đầu tên).
2. Chỗ nào có không gian hẹp (ô chọn bài, tab, Thống kê) chỉ hiện dòng chính rút gọn `Bài 3 · Bạn tên là gì?`.
3. HSK 4 trở lên: nhóm lại theo chủ đề, khoảng 40–60 từ mỗi bài, sắp xếp từ dễ/phổ biến trước; tên bài là chủ đề tiếng Việt.

### Câu chuyện 2: Mọi từ đều có nghĩa tiếng Việt đúng (P1)

1. 100% từ HSK 4, 5, 6 có nghĩa tiếng Việt, dịch theo nghĩa **của cả từ** (không ghép nghĩa từng chữ).
2. Nguồn tra nghĩa: CC-CEDICT (giấy phép CC BY-SA 4.0) theo từng từ, rồi dịch sang tiếng Việt; từ có nhiều nghĩa ghi 1–3 nghĩa chính, ngăn bằng dấu phẩy.
3. HSK 7–9: làm sau cùng (khối lượng 5.600 từ). Trong lúc chưa dịch xong, bài HSK 7–9 hiện nhãn "Đang dịch" và tạm ẩn khỏi Học tiếp (vẫn xem được danh sách).
4. Bỏ từ trùng (giữ 1 bản, gộp nghĩa).
5. Không làm mất tiến độ: id từ hiện dùng `bài:vị trí:cách đọc`; nếu đổi cách chia bài HSK 4 trở lên thì phải có bảng chuyển id (giống `data/vocab-idmap.js` bên tiếng Nhật) cho thẻ đã học.

### Câu chuyện 3: Kiểm tra chất lượng (P2)

Gửi chủ dự án 30 từ mẫu (10 HSK 4, 10 HSK 5, 10 HSK 6) để duyệt cách dịch trước khi dịch hàng loạt.

## Yêu cầu chức năng

- **FR-001**: `ZH_LESSON_TITLES` đổi sang dạng đối tượng `{ vi, zh?, py?, kind: 'sach' | 'mo-rong' | 'chu-de' }` cho mọi bài HSK 1 → 7–9; số bài liên tục trong mỗi cấp.
- **FR-002**: Hàm hiển thị tên bài (`vocab.title` hoặc hàm mới `vocab.lessonLabel(l, { short })`) dùng chung ở mọi nơi (Học, ô chọn bài, phiên học, Ngữ pháp, Thống kê, Hôm nay).
- **FR-003**: Ngữ pháp HSK dùng cùng tên bài.
- **FR-004**: HSK 4, 5, 6: nghĩa tiếng Việt cho mọi từ, dịch theo nghĩa cả từ từ CC-CEDICT; script `tools/hsk/translate-vi.py` + file rà tay `tools/hsk/meanings-override.json`.
- **FR-005**: HSK 4 trở lên chia bài theo chủ đề, 40–60 từ, có tên tiếng Việt.
- **FR-006**: HSK 7–9: làm theo cùng quy trình, ưu tiên thấp nhất; trước khi xong thì gắn nhãn "Đang dịch", ẩn khỏi Học tiếp.
- **FR-007**: Bỏ 15 từ trùng ở HSK 7–9 (và kiểm tra trùng ở các cấp khác).
- **FR-008**: Nếu id từ thay đổi, có bảng chuyển id và bước chuyển tiến độ, tăng `SCHEMA_VERSION`; có test.
- **FR-009**: README ghi nguồn CC-CEDICT (CC BY-SA 4.0).

## Tiêu chí thành công

- **SC-001**: Test: mọi bài zh có tên theo mẫu FR-001; không còn tên bắt đầu bằng "HSK n bổ sung".
- **SC-002**: Test: HSK 4–6 có 0 nghĩa không có dấu tiếng Việt (trừ danh sách ngoại lệ như "ai", "mua", "cao"… được ghi rõ).
- **SC-003**: Test: không còn nghĩa dạng ghép "A · B" kiểu nghĩa từng chữ ở HSK 4–6.
- **SC-004**: Test: tiến độ cũ của các từ đã học (nếu có) vẫn còn sau khi chia lại bài.
- **SC-005**: Chủ dự án duyệt 30 từ mẫu trước khi dịch hàng loạt.
- **SC-006**: `node tests/core.test.js` qua hết; tiếng Nhật không đổi.
