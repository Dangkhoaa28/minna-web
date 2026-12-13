# Kế hoạch: Mở rộng câu ví dụ và hội thoại Nghe tới HSK 3

**Nhánh**: `013-chinese-hsk23-content` (git: `001-chinese-language`) | **Đặc tả**: [spec.md](./spec.md)

## Thiết kế kỹ thuật

1. **`index.html`**
   - Sau `data/examples-zh-hsk1.js`, thêm `data/examples-zh-hsk2.js` và `data/examples-zh-hsk3.js`.
   - Sau `data/dialogs-zh-hsk1.js`, thêm `data/dialogs-zh-hsk2.js` và `data/dialogs-zh-hsk3.js`.
   - Tăng `?v=`.
2. **`tests/core.test.js`**
   - Thêm 4 file vào `loadApp()`.
   - Viết test SC-001, SC-002, SC-003. Tái dùng hàm kiểm hội thoại của 012 và cho nó chạy trên cả 50 bài.
3. **`js/views/listen-zh.js`**
   - Thêm `levelOf(lesson) = Math.floor(lesson / 1000)`.
   - `lessonsOfLevel(lv)` trả về các khoá `ZH_DIALOGS` thuộc cấp đó, đã sắp xếp.
   - Thêm hàng thẻ cấp `[data-lzh-level]` vào `sideHtml()`.
   - Thêm config `zhListenLevel`. Khi chưa có thì lấy theo cấp của `zhListenLesson` hoặc của bài đang học.
   - Bỏ dòng "sắp có".
4. **`js/views/learn.js`**: điều kiện hiện ô Nghe đổi thành `window.ZH_DIALOGS && ZH_DIALOGS[lesson]`.

## Đối chiếu hiến pháp

- Chạy bằng file://, dữ liệu là file `.js` gán vào `window`.
- Tiếng Nhật giữ nguyên.
- Không đổi schema, không mất tiến độ.
- Commit nhỏ, viết tiếng Việt. Không push.
- Không sửa spec 008–012.
