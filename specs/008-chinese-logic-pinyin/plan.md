# Kế hoạch: Sửa logic học tiếng Trung và thêm Bài 0

**Nhánh**: `008-chinese-logic-pinyin` (git: `001-chinese-language`) | **Đặc tả**: [spec.md](./spec.md)

## Thiết kế

1. **Phiên "Bắt đầu hôm nay" (FR-001, FR-002)**
   - `js/views/today.js`: nút `#t-start` ở zh: có từ đến hạn → `session.start('review', [], { thenGuided: true })` (hoặc kind mới `zh-daily`); không có → `start('guided', …)` như cũ.
   - `js/views/session.js`: `finish()` khi phiên có cờ `thenGuided` và `learnflow.nextChunk(...)` còn từ → nút chính "Học tiếp <vocab.title(lesson)> (n từ mới)" gọi `startGuided`. `newWords`/`dailyCount` ở zh không dùng `learnLessons`.
   - Tách hàm lõi `learnflow.todayPlan()` trả `{ due, newCount, lesson }` (newCount tính như `startGuided`: `min(remaining, newLeftToday())`), dùng chung cho `renderGoal` và nút để hai con số khớp; dễ viết test.
2. **Trang Học (FR-003)**: `js/views/learn.js` hiện `#lz-practice` khi `learnedInLesson.length > 0`, nhãn "Ôn lại bài này".
3. **Trang Chữ Hán (FR-004)**: `js/views/kanji.js` thêm `hsk4..hsk6` (lv 4–6) và `hsk7-9` (lv 7) vào `LEVELS` zh; kiểm tra thanh tab cuộn ngang được trên điện thoại.
4. **Màn Xong nhóm (FR-005)**: `finishGuided` kiểm tra `Minna.core.grammar.byGroup[\`hsk${lv}-${num}\`]`.
5. **Chữ (FR-006)**: `js/ui/lang-switch.js` lấy cấp từ `vocab.groupOf(learnflow.currentLesson())` (lang-switch chạy sau khi lõi nạp; nếu chưa có learnflow thì dùng "HSK"); `js/core/lang.js` đổi `kanjiHeading`, `kanjiDesc` thành hàm/chuỗi có chỗ điền số; `today.js` sửa câu; chân trang: thêm `<p data-lang-only="zh">` và `data-lang-only="ja"`, ẩn theo ngôn ngữ.
6. **Bài 0 (FR-007 – FR-011)**
   - `data/pinyin-zh.js`: `screens: [{ title, body (HTML an toàn, tự soạn), examples: [{ zh, py, vi }] }]`, `quiz: [{ type: 'tone' | 'pick', zh, py, options, answer }]`.
   - `js/views/pinyin.js` (mới, đăng ký trong `index.html`, không thêm vào router VIEWS): `render(host)`, `onKey(e)`; được `learn.js` gọi khi `tool === 'pinyin'`. Dùng `components.speak({ kanji: zh, reading: py })` để tự chọn file mp3 hoặc giọng trình duyệt.
   - Hình thanh: SVG nhỏ vẽ đường cao độ 5 mức (55, 35, 214, 51, nhẹ), màu theo `py-t1..5`.
   - `js/core/progress.js`: thêm 4 khoá mặc định vào config zh; hàm `pinyinResult(correct, total)` cập nhật `zhPinyinDone`/`zhPinyinBest`.
   - Hộp hỏi lần đầu: trong `learn.js` hoặc `main.js` khi zh và `!config.zhOnboarded` và chưa có thẻ nào.
7. **Test** (`tests/core.test.js`): SC-001 → SC-005, chạy bằng Node với DOM giả như các test hiện có.

## Đối chiếu hiến pháp
- Không build, chạy `file://`: đạt (file data dạng `window.X = …`).
- Không mất tiến độ: chỉ thêm khoá config có mặc định; không đổi id thẻ.
- Tiếng Nhật không đổi: mọi nhánh mới bọc trong `isZh`.
- Giao diện tiếng Việt, lớp daisyUI/Tailwind, CSS riêng trong `css/app.css`.
