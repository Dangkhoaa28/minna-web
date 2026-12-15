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

## Đợt 3: Từ chủ đề còn trống hình (Claude + chủ dự án duyệt)
- [ ] T16 196 từ chủ đề còn trống hình: thêm hình Mulberry hoặc tự vẽ cho từ vẽ được.

## Ghi chú
