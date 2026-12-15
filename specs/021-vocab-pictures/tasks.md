# Tasks 021: Hình minh hoạ cho từ vựng Minna bài 26–30 và từ vựng theo chủ đề (giao Antigravity)

Dữ liệu và hình đã có sẵn: xem bảng "Dữ liệu đã làm sẵn" trong spec.md. Commit nhỏ, mỗi commit một ý (`feat: …`).

## Đợt 1: Hình chủ đề (Claude đã làm, chưa commit)
- [x] T1 Đổi 341 hình chủ đề sang Fluent Emoji Flat trong `vendor/pics/` + `vendor/fluent-emoji.LICENSE`.
- [x] T2 `topicPic()` đọc `vendor/pics/`, dự phòng `vendor/twemoji/`.
- [x] T3 Vẽ lại 28 hình chưa rõ nghĩa (`ve-*.svg`), cột hình `topics-ja.js` ghi `ve-…`.
- [x] T4 `tools/topic-pics.js`, README, test.
- [x] T5 Dữ liệu bài 26–30: `data/vocab-pics.js` (83 từ), hình trong `vendor/pics/`, `vendor/mulberry.LICENSE`.

## Đợt 2: Code (Antigravity)
- [x] T6 `js/core/pics.js` (spec A) + nạp `data/vocab-pics.js`, `js/core/pics.js` trong `index.html` (có `?v=`).
- [x] T7 `js/core/topics.js` dùng `pics.fileName`, giữ `topics.twemojiName`; `tools/topic-pics.js` bỏ qua `mb-…` (spec A).
- [x] T8 `components.picImg()` + `components.vocabPic()`, `topicPic()` dùng `picImg()`, CSS `.vocab-pic` (spec B).
- [x] T9 Hình ở thẻ lật trang Thẻ và phiên Ôn tập/Học: `answerFace(..., { pic })` (spec C1, C2).
- [x] T10 Hình ở bước giới thiệu Học từ mới (spec C3).
- [x] T11 Cột hình ở danh sách từ trang Thẻ (spec C4).
- [x] T12 Nút "Hiện hình minh hoạ", `showPics` trong `defaultConfig()` (spec D).
- [x] T13 Test mục E trong `tests/core.test.js`; chạy `node tests/core.test.js`.
- [x] T14 README + ghi nguồn hình (spec F).
- [x] T15 Kiểm tra SC-001 → SC-007, chép file web đã đổi sang `C:\Users\HP\Downloads\minna-web` nếu làm ở bản repo khác (xem CLAUDE.md).

## Đợt 3: Thêm hình cho từ còn trống (Claude đã làm, chủ dự án đã duyệt, chưa commit)
- [x] T16 Thêm 277 hình: cả 196 từ chủ đề còn trống và 81 từ bài 26–30. Nguồn: 29 Fluent, 60 Mulberry, 176 hình tự vẽ `ve-…`, 12 hình dùng lại.
  - `vendor/pics/`: thêm 256 file SVG mới (434 → 690 file).
  - `data/topics-ja.js`: điền cột hình cho 196 dòng (577/577 từ chủ đề đã có hình). Chủ đề Màu sắc: 4 tính từ 赤い/青い/白い/黒い dùng emoji vật có màu đó (🍎 🐳 ☁️ 🐈‍⬛) thay vì mã màu.
  - `data/vocab-pics.js`: 83 → 164 từ. 66 từ bài 26–30 cố ý để trống (từ trừu tượng, thời gian, trợ từ như こんど, それで, 経験).
  - Một số hình dùng chung giữa Chủ đề và Minna (ví dụ `ve-dong-dat` cho 地震, `ve-gio-hoc` cho 授業). Trong cùng một chủ đề hoặc một bài không có hai từ trùng hình.
  - Đã chạy `node tests/core.test.js`: 88 bài qua; mọi tên hình trong 2 file dữ liệu đều có file SVG.

## Đợt 4: Kiểm tra và hoàn thiện (Antigravity)
Code không cần sửa: `js/core/pics.js` đã đọc được emoji, `ve-…` và `mb-…` cho cả Chủ đề lẫn Minna.
- [x] T17 Test mục E (`tests/core.test.js`): nâng `keys.length >= 83` lên `>= 164`; thêm kiểm tra không có hai từ trùng hình trong cùng một bài (theo phần đầu id `bài:`) và trong cùng một chủ đề (bỏ qua mã màu `#…`).
- [x] T18 Mở app bằng `file://` và xem tận mắt:
  - Chủ đề Màu sắc: 4 tính từ hiện hình emoji, 15 màu cũ vẫn hiện ô màu.
  - Bảng từ và 4 trò chơi của vài chủ đề có nhiều hình mới (Gia đình, IT, Nhà máy, Điều dưỡng): hình hiện đúng, trò *Nhìn hình chọn từ* và *Nghe chọn hình* có thêm từ.
  - Minna bài 26–30: thẻ lật, bước giới thiệu Học từ mới và cột hình ở danh sách từ hiện hình mới; tắt nút "Hiện hình minh hoạ" thì ẩn hết.
- [x] T19 Nếu `tools/topic-pics.js` báo cần tải hình cho emoji mới thì chạy lại; không được ghi đè file `ve-…`/`mb-…`.
- [x] T20 Commit riêng: `feat(021): thêm hình cho từ chủ đề và bài 26–30 còn trống` (gồm `vendor/pics/`, `data/topics-ja.js`, `data/vocab-pics.js`, `specs/021-vocab-pictures/tasks.md`).

## Ghi chú
