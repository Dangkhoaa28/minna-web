# Danh sách việc: Mở rộng câu ví dụ và hội thoại Nghe tới HSK 3

- Làm SAU khi xong spec 012.
- Commit nhỏ bằng tiếng Việt (feat:/test:/docs:). KHÔNG push.
- 4 file dữ liệu đã có sẵn trong `data/`. Chỉ nạp, KHÔNG viết lại. Thấy câu sai thì ghi vào mục "Ghi chú" cuối file này.

## Giai đoạn 1: Nạp dữ liệu
- [x] T001 Nạp `examples-zh-hsk2.js` và `examples-zh-hsk3.js` (trước `vocab.js`) vào `index.html` và `tests/core.test.js`; test SC-001, SC-003
- [x] T002 Nạp `dialogs-zh-hsk2.js` và `dialogs-zh-hsk3.js` vào `index.html` và `tests/core.test.js`; test SC-002 cho cả 50 bài

## Giai đoạn 2: Trang Nghe nhiều cấp
- [x] T003 `listen-zh.js`: thẻ cấp HSK 1/2/3, danh sách bài theo cấp, config `zhListenLevel`, bỏ dòng "sắp có"
- [x] T004 `learn.js`: ô Nghe hiện cho mọi bài có hội thoại

## Hoàn thiện
- [ ] T005 `node tests/core.test.js` qua hết; mở file:// kiểm tra 1 từ HSK 3 ở màn Làm quen và 1 bài Nghe HSK 2 hoặc 3 (SC-005); cập nhật README

## Ghi chú
