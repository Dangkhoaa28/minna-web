# Kế hoạch: Trang Hôm nay học theo bài

**Nhánh**: `010-chinese-today-goal-hard` (git: `001-chinese-language`) | **Đặc tả**: [spec.md](./spec.md) | **Bản vẽ**: `designs/`

## Thiết kế kỹ thuật

1. **Dữ liệu** (`js/core/progress.js`)
   - `SCHEMA_VERSION = 7` (ghi chú: "7: thêm mistakes (từ khó) và log.ld (số bài xong)").
   - `emptyState()` thêm `mistakes: {}`.
   - `migrateShape`: giữ `mistakes` nếu có. Nếu bản lưu có `v < 7` thì gieo dữ liệu từ thẻ `l ≥ 2` và `lr` trong 30 ngày (spec, phần Dữ liệu).
   - `merge()`: thêm `'ld'` vào danh sách khoá log; với `mistakes`, lấy bản có `t` lớn hơn.
   - Hàm mới: `recordMistake`, `recordCorrect`, `hardList`, `mistakeOf`, `lessonDoneToday()` (đọc `log.ld`) và `markLessonDone()` (tăng `log.ld`).
   - Hằng số đặt đầu file.
   - Khi ghi lỗi thì tự cắt bỏ các lần sai cũ hơn 30 ngày.
2. **Phân loại lỗi gõ pinyin**: hàm `typeMistakeKind(word, typed)` → `'tone' | 'read'`.
   - Đặt trong `js/views/quiz.js` cạnh `checkTypeAnswer`, hoặc trong `js/core/pinyin.js` nếu đã có hàm bỏ thanh.
   - So sánh không phân biệt hoa thường và khoảng trắng.
3. **Điểm ghi lỗi** (chỉ zh; dùng `Minna.core.lang.getCode() === 'zh'`)
   - `session.js` `answerGuided`: khi `!ok` và `g.misses[w.id]` vừa thành 1.
   - `session.js` `answer()`:
     - AGAIN với từ có thẻ, lần đầu trong phiên → `recordMistake(id, 'forgot')`.
     - Không AGAIN và chưa từng `failed` trong phiên → `recordCorrect(id)`.
   - `quiz.js` tại 2 chỗ gọi `recordQuizAnswer`.
   - `completeGuidedChunk`: nếu `lessonProgress(g.lesson).remaining === 0` sau khi chấm (và trước đó > 0) → `progress.markLessonDone()`.
4. **Mục tiêu hôm nay**
   - Lõi: `learnflow.todayGoal()`.
     - Học bài xong khi `progress.lessonDoneToday() > 0 || progress.newLeftToday() === 0`.
     - Tỉ lệ ôn = `log.r / (log.r + due)`.
   - Giao diện:
     - `index.html` thêm `<div id="t-goal-zh" data-lang-only="zh" hidden>` trong thẻ mục tiêu.
     - Khối cũ (vòng, `#t-headline`, `#t-plan`, 3 nút) bọc trong `data-lang-only="ja"`, hoặc ẩn khi zh.
     - `today.js` `renderGoal()` tách nhánh zh → `renderGoalZh()`.
     - Một listener `[data-goal-act]` theo `action`.
   - CSS:
     - `.goal-ring` (SVG 2 cung, `stroke-dasharray`, màu `var(--color-info)` / `var(--color-warning)`, nền `var(--color-base-300)`).
     - `.goal-row`, `.goal-dot`.
5. **Chặng đường học**
   - `forecast.js` thêm `roadmapLessons`, `defaultLessonPace`, `LESSON_PACES`.
   - Số bài mỗi cấp lấy từ `vocab.groups[].lessons`; bài xong dùng `learnflow.lessonProgress`.
   - `today.js`:
     - `renderRoadZh()` dùng hàm mới.
     - Biến `roadPace` đổi nghĩa thành số bài/tuần.
     - Nút `[data-pace]` là 1/2/3/5.
     - Trong nút đang học ghi "x/y".
     - Dưới tên cấp ghi "N bài".
6. **Từ khó**
   - `today.js`: `renderHard()` tách nhánh zh → `renderHardZh()`.
   - Biến module:
     - `hardExpanded` (đang mở "Xem tất cả" hay không),
     - `hardResult` (`{ day, right, total, fixed: [id] }`; bỏ khi `day !== hôm nay`).
   - `index.html`:
     - Đổi tiêu đề thẻ ở zh thành "Từ khó" (qua `lang.t` hoặc phần tử `data-lang-only`).
     - Ẩn `#t-hard-go` ở zh.
   - Phiên kiểm tra:
     - Thêm kiểu `hardcheck` trong `session.js` (dùng lại cách vẽ câu chọn đáp án của phiên học theo bài), hoặc tạo `js/views/hardcheck.js`.
     - Các hàm tạo câu: `makeCharQuestion(word, confused)`, `makeToneQuestion(word)` (sinh biến thể thanh), `makeReadQuestion(word)` và `quiz.makeQuestion`.
     - Xong lượt: gọi `Minna.views.today.setHardResult(result)` rồi `router.go('today')`.
   - CSS:
     - `.hard-tile`, `.hard-chip-*`, `.hard-dots`, `.hard-more` (viền nét đứt), `.hard-result` (nền `success` nhạt).
7. **Test** (`tests/core.test.js`): SC-001 → SC-006 với tiến độ giả. Thêm `forecast.js` / `learnflow.js` vào phần nạp file của test nếu chưa có.

## Đối chiếu hiến pháp
- Không build, chạy `file://`: đạt.
- Không mất tiến độ: có chuyển đổi v6 → v7 và test SC-005; `merge` hiểu khoá mới.
- Tiếng Nhật không đổi: mọi nhánh mới bọc trong kiểm tra zh; phiên `hard` cũ giữ cho ja.
- Giao diện tiếng Việt, daisyUI/Tailwind, CSS riêng trong `css/app.css`.
