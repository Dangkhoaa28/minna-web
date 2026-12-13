# Kế hoạch: Làm lại trang Học, màn học từ mới và Tuỳ chọn

**Nhánh**: `011-chinese-learn-redesign` (git: `001-chinese-language`) | **Đặc tả**: [spec.md](./spec.md) | **Bản vẽ**: `designs/`

## Thiết kế kỹ thuật

1. **Lõi**
   - `js/core/learnflow.js`: thêm `lessonGroups`, `levelSummary`, `nextLessonAfter`.
   - `optionsPreview(cfg)` đặt trong `js/core/learnflow.js`, hoặc file mới `js/core/learnopts.js` nạp sau `learnflow.js`. Không đụng DOM.
   - Hằng số: `DAY_PACE = { 5: 0.5, 10: 1, 20: 2 }`, `CHUNKS = [3, 5, 8]`, `QUIZ_LEVELS = ['choice', 'mix', 'type']`.
   - `progress.js` `defaultConfig()`: đổi `zhQuizMode` thành `'choice'`.
2. **Phát âm**: `js/ui/components.js` `speak(word, opts = {})`.
   - Khi `opts.slow` là true: file âm thanh đặt `playbackRate = 0.7`; giọng trình duyệt đặt `rate = 0.6`.
   - Gọi `speak` không kèm `opts` thì hành vi giữ nguyên như cũ.
3. **Trang Học**: `js/views/learn.js` `renderZh()`.
   - Thay `topBar` bằng `levelTabsHtml()`. Biến module `viewLevel` (cấp đang xem trên dải, không lưu).
   - `heroHtml()` có 3 trạng thái. `sideHtml()` gồm hộp Bài 0 và Luyện thêm. `lessonRailHtml(groupKey)`.
   - Giữ nhánh công cụ (`cards` / `quiz` / `list` / `pinyin`) như cũ, chỉ đổi thanh trên.
   - Sự kiện:
     - `[data-level]` → đổi `viewLevel`, vẽ lại dải.
     - `[data-lesson-pick]` → chọn bài (giống `#lz-lesson`).
     - `[data-rail-prev]` / `[data-rail-next]` → `scrollBy`.
     - Lắng nghe `scroll` (có throttle) để cập nhật "Bài N / tổng" và độ mờ của nút ‹ ›.
   - Sau khi vẽ, gọi `requestAnimationFrame(() => cur.scrollIntoView({ inline: 'center', block: 'nearest' }))`.
   - CSS: `.lz-levels`, `.lz-rail`, `.lz-rail-track` (`scroll-snap-type: x mandatory; overflow-x: auto; scrollbar-width: none`), `.lz-card` (`scroll-snap-align: start`), `.lz-card.is-done`, `.lz-card.is-cur`, `.lz-card.is-b0`, `.lz-rail-btn`, `.lz-dots`, cùng `mask-image` mờ mép phải.
4. **Tuỳ chọn**: `js/views/learn.js`.
   - Thay `#lz-cfg` bằng `<dialog id="lz-opts" class="modal">`, bảng nội dung là `.lz-drawer` trượt từ phải (CSS `transform`).
   - `renderOptions()` vẽ 4 câu từ `optionsPreview(progress.config)`.
   - Một listener `[data-opt]` gọi `updateConfig`, vẽ lại bảng và hiện "Đã lưu".
   - Xoá các id cũ `#lz-chunk`, `#lz-qmode`, `#lz-np`, `#lz-write`, `#lz-autochars` cùng các nhánh `change` tương ứng.
   - `js/views/kanji.js` (chỉ zh): thêm công tắc `zhAutoChars` ở đầu trang. Khi bật thì gọi `learnflow.backfillLearnedChars()` như code cũ.
5. **Phiên học**: `js/views/session.js`.
   - `renderGuidedFrame(g, { left, right, foot })` dựng khung chung: thanh trên, dòng bước, 2 cột, thanh nút.
   - `renderGuidedSteps()` được thay.
   - `intro`:
     - Cột trái gồm chữ, pinyin (`tonedPinyinHtml`), Hán Việt, nghĩa, nút nghe; cột phải gồm Từng chữ, câu ví dụ (nếu có `w.ex`), Nhóm này.
     - Tự `speak(w)` khi đổi từ, chỉ 1 lần cho mỗi từ.
     - Thêm `data-g="prev-intro"`.
   - `write`:
     - Ô 米 vẽ bằng CSS nền quanh `#g-hw-box`.
     - Đếm nét qua callback `onCorrectStroke` của `hanziWriter` (thêm vào `Minna.ui.hanziWriter.startQuiz` nếu chưa có).
     - Thêm `data-g="show-write"` → `writer.animateCharacter()` rồi `quiz` lại.
   - `quiz`:
     - Ô đáp án dọc có `kbd`; phản hồi được vẽ vào `#s-btns` thành thanh màu.
     - Hỏi lại: trong `advanceGuidedQuiz`, nếu câu sai và `!q.retry` thì `g.quizQueue.push({ ...q, retry: true })`.
     - Câu hỏi lại không cộng `misses`, cũng không gọi `recordMistake` của 010.
   - `finishGuided()` vẽ lại theo B.4: danh sách từ lấy từ `g.chunk`, nhãn dựa vào `g.misses`. Nút gọi lại các hành động `data-gfin` sẵn có, thêm `data-gfin="next-lesson"`.
   - Phím tắt: mở rộng listener `keydown` sẵn có (Space / Enter / 1–4); bỏ qua khi `e.target` là `input`.
   - CSS: `.gs-top`, `.gs-bar`, `.gs-steps`, `.gs-cols` (grid 2 cột từ `lg`), `.gs-foot` (dính đáy), `.gs-opt`, `.gs-fb-ok`, `.gs-fb-bad`, `.gs-mi-grid`, `.tone1` … `.tone5` (nếu chưa có).
6. **Câu ví dụ**
   - `index.html`: thêm `<script src="data/examples-zh-hsk1.js"></script>`, đặt trước `js/core/vocab.js`.
   - `js/core/vocab.js` (nhánh zh): khi dựng từ, đặt `w.ex = (window.ZH_EXAMPLES || {})[kanji] || null`.
   - Cột phải bước Làm quen hiển thị câu ví dụ:
     - Tô đậm chữ của từ trong câu (bỏ phần trong ngoặc như `（有）` trước khi tìm).
     - Có nút nghe câu: `speak({ kanji: câu, reading: câu })`, cùng cách trang Hôm nay đọc ví dụ ngữ pháp.
7. **Test** (`tests/core.test.js`): SC-001 → SC-004 và SC-007. Nạp thêm `data/examples-zh-hsk1.js` vào phần nạp file của test.
8. **Giữ nguyên các phần của 010**: `hardcheck.js`, các lời gọi `recordMistake` / `recordCorrect`. Câu được hỏi lại trong bước Kiểm tra (T011) không gọi `recordMistake` lần nữa.

## Đối chiếu hiến pháp
- Không build, chạy được qua `file://`: đạt.
- Không mất tiến độ: không đổi định dạng, không nâng schema. Giá trị cấu hình cũ được giữ nguyên.
- Tiếng Nhật không đổi: mọi nhánh mới được bọc trong kiểm tra zh.
- Giao diện tiếng Việt, dùng daisyUI/Tailwind, CSS riêng đặt trong `css/app.css`.
