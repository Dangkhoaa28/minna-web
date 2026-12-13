# Spec 016: Câu ví dụ và hội thoại nghe tiếng Nhật cho N4, N3, N2

**Nhánh**: `001-chinese-language` (làm tiếp trên nhánh hiện tại, không tạo nhánh mới)
**Ngày**: 2026-12-08
**Trạng thái**: Sẵn sàng làm
**Làm sau**: spec 015 (câu ví dụ và Nghe hội thoại cho N5, đã xong)

## Yêu cầu của chủ dự án (nguyên văn)

> trong lúc đó bạn làm lun data cho n4 n3 n2 đi trong khi chờ hoàn thiện task 15

## Nguyên tắc số 1: KHÔNG đổi gì ở chế độ tiếng Trung

- File dùng chung (`index.html`, `learn.js`, `vocab.js`...) chỉ được thêm nhánh cho tiếng Nhật. Nhánh tiếng Trung giữ nguyên từng dòng.
- KHÔNG sửa `js/views/listen-zh.js` và các file `data/*-zh*.js`.
- Không đổi `SCHEMA_VERSION`. Không làm mất tiến độ cũ. Khoá tiến độ nghe vẫn là `jad:<bài>:<bước>`, kết quả N5 đã làm phải còn nguyên.

## Dữ liệu đã soạn sẵn (chỉ nạp, KHÔNG viết lại)

Định dạng giống hệt hai file N5 của spec 015 (`data/examples-ja-n5.js`, `data/dialogs-ja-n5.js`). Mỗi file dùng `Object.assign(window.JA_EXAMPLES || {}, {...})` hoặc `Object.assign(window.JA_DIALOGS || {}, {...})`, nên nạp thêm file không đè mất dữ liệu N5.

| File | Nội dung |
|---|---|
| `data/examples-ja-n4.js` | 1.056 câu ví dụ, mọi từ của Minna bài 26–50 (`data/vocab.js`) |
| `data/examples-ja-n3.js` | 2.023 câu ví dụ, mọi từ của N3 bài 101–140 (`data/vocab-n3.js`) |
| `data/examples-ja-n2.js` | 1.652 câu ví dụ, mọi từ của N2 bài 201–233 (`data/vocab-n2.js`) |
| `data/dialogs-ja-n4.js` | 25 hội thoại, khoá là số bài 26–50 |
| `data/dialogs-ja-n3.js` | 40 hội thoại, khoá là số bài 101–140 |
| `data/dialogs-ja-n2.js` | 33 hội thoại, khoá là số bài 201–233 |

- Câu ví dụ: khoá là id từ `"bài:vị trí:cách đọc"`, giá trị `[câu, câu có furigana {漢字|かな}, nghĩa tiếng Việt]`.
- Hội thoại: `t, s, r, n, lines, q, fill` như N5. Mỗi bài 6 câu, 2 câu hỏi nghe hiểu, 6 chỗ trống.
- Câu N4 viết cách chữ kiểu sách Minna (giống N5). Câu N3, N2 viết liền, không cách chữ, giống sách thật ở trình độ này.

Đã kiểm tra bằng chính các file `data/vocab*.js` trên máy:
- Tổng 5.710 câu ví dụ, khoá nào cũng khớp đúng một từ trong app. Mọi từ N4, N3, N2 đều có câu.
- 98 hội thoại mới. Mỗi chỗ trống xuất hiện đúng 1 lần trong câu, từ nhiễu không có trong câu.
- Furigana tính bằng kuromoji rồi sửa tay (số đếm, 何, 方, 間, 行...).

Chỉ một từ N5 chưa có câu ví dụ: bài 25 "どうぞお元気で" (câu chào). Ô ví dụ của từ này ẩn như hiện nay, không cần sửa.

## A. Nạp dữ liệu

- `index.html`: nạp 6 file mới ngay sau `data/examples-ja-n5.js` và `data/dialogs-ja-n5.js`. File câu ví dụ phải nạp **trước** `js/core/vocab.js`, như file N5.
- Nếu `git status` cho thấy `data/examples-ja-n5.js`, `data/dialogs-ja-n5.js`, `data/kana-ja.js` chưa được commit (đang `??`), commit luôn cùng 6 file mới. App đang dùng các file này mà repo chưa có.

## B. Câu ví dụ ở mọi bài

- Không cần sửa code: `vocab.js` đã gán `word.ex = JA_EXAMPLES[word.id]`. Chỉ cần kiểm tra ô "Câu ví dụ" ở bước Làm quen hiện đúng cho một bài N4 (vd bài 30), một bài N3 (vd 115), một bài N2 (vd 220).
- Ở N3 và N2, câu không có dấu cách: kiểm tra chữ in đậm và furigana vẫn hiện đúng, câu dài xuống dòng gọn trên điện thoại (không tràn ngang).

## C. Nghe hội thoại theo cấp độ

Hiện `js/views/listen-ja.js` ghi cứng "HỘI THOẠI N5" và liệt kê mọi bài trong `JA_DIALOGS`. Với 123 bài, danh sách quá dài. Làm giống `listen-zh.js`, nơi có nút chọn cấp HSK:

- Thêm hàng nút chọn cấp phía trên danh sách: `N5 · 25 bài`, `N4 · 25 bài`, `N3 · 40 bài`, `N2 · 33 bài`. Chỉ hiện cấp có dữ liệu. Kiểu nút và cách lưu giống `listen-zh.js` (`gz-lv`, `role="tab"`).
- Cấp của một bài: 1–25 là N5, 26–50 là N4, 101–199 là N3, 201–299 là N2. Viết thành một hàm `levelOf(lesson)` nhỏ trong `listen-ja.js`.
- Tiêu đề cột trái: `HỘI THOẠI N5` đổi theo cấp đang chọn (`HỘI THOẠI N4`...).
- Nút "Bài sau →" chỉ đi tới bài tiếp theo trong **cùng cấp**.
- Lưu cấp đang chọn vào config `jaListenLevel` (giống `zhListenLevel`), không đồng bộ (`{ sync: false }`). Mở lại trang thì về đúng cấp và bài đã chọn. Bấm ô Nghe ở trang Học (đã lưu `jaListenLesson`) thì cấp tự theo bài đó.
- Sửa dòng chú thích đầu file: "Minna N5 bài 1–25" thành "N5–N2".
- Ô "Nghe · hội thoại của bài" ở trang Học (`learn.js`) đã dựa vào `JA_DIALOGS[lesson]`, nên tự hiện ở bài N4, N3, N2. Chỉ cần kiểm tra.

## D. Ngoài phạm vi

- **Chi tiết ngữ pháp N4, N3, N2**: chưa soạn trong spec này. Trang Ngữ pháp ja giữ nguyên như hiện nay.
- Âm thanh thật (mp3): vẫn dùng giọng trình duyệt ja-JP, đọc bản kana.
- Không sửa nội dung trong 6 file dữ liệu. Thấy lỗi (furigana sai, câu lạ) thì ghi vào "Ghi chú" cuối `tasks.md`.

## Tiêu chí kiểm tra

- **SC-001** (test): sau khi nạp dữ liệu, mọi từ của bài 26–50, 101–140, 201–233 có `word.ex` là mảng 3 phần tử, và chữ trong `ex[0]` không rỗng.
- **SC-002** (test): `Object.keys(JA_DIALOGS)` có đúng 123 bài (25 + 25 + 40 + 33). Bài nào cũng có `lines.length === 6`, `q.length === 2`, và mỗi `fill` có từ đúng xuất hiện đúng 1 lần trong `lines[i][1]`.
- **SC-003** (test): `levelOf(1) === 5`, `levelOf(26) === 4`, `levelOf(50) === 4`, `levelOf(101) === 3`, `levelOf(233) === 2` (xuất hàm ra `Minna.views.listenJa.levelOf` hoặc chỗ tương tự để test được).
- **SC-004** (tay, `file://`): ja, trang Nghe, chọn N3, làm đủ 3 bước bài 101; ✓ hiện trong danh sách; tải lại trang vẫn ở N3 bài 101. Chuyển sang N5: dấu ✓ của bài N5 đã làm trước đây còn nguyên.
- **SC-005** (tay): ô Câu ví dụ hiện đúng ở bài 30, 115, 220, cả máy tính và khổ điện thoại.
- **SC-006** (tay): chế độ tiếng Trung không đổi: trang Nghe, Học, màn học từ mới giống ảnh chụp trước khi làm.
- **SC-007**: `node tests/core.test.js` qua hết, kể cả test cũ.
