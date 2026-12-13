# Kế hoạch: Ngữ pháp chi tiết theo bài và Nghe hội thoại

**Nhánh**: `012-chinese-grammar-listening` (git: `001-chinese-language`) | **Đặc tả**: [spec.md](./spec.md) | **Bản vẽ**: `designs/`

## Thiết kế kỹ thuật

1. **Nạp file** (`index.html`)
   - Sau `data/grammar-zh.js`, thêm `data/grammar-zh-detail.js` và `data/dialogs-zh-hsk1.js`.
   - Sau `js/core/grammar.js`, thêm `js/core/zhseg.js`. Trước `js/views/listen.js`, thêm `js/views/listen-zh.js`.
   - Gỡ `data/listening-zh.js`.
   - Tăng `?v=` của mọi file vừa đổi.
   - `tests/core.test.js` `loadApp()`: thêm 2 file dữ liệu mới và `js/core/zhseg.js`.
2. **Lõi**
   - `js/core/grammar.js`:
     - Trong `add()`, thêm `detail: isZh ? (window.GRAMMAR_ZH_DETAIL || {})[id] || null : null`.
     - Thêm `examplesOf(item)`: chép `examples`, áp `detail.fix`, rồi nối `detail.x`.
     - Thêm `lessonsOf(set)`, trả về danh sách nhóm của bộ đó. Có thể dùng thẳng `sets[set]`.
     - Thêm `neighbors(id)`, trả về `{ prev, next }` trong cùng bộ.
   - `js/core/zhseg.js` (`Minna.core.zhseg`):
     - `segment(text, dict, names)`.
     - `buildDict()`: lấy chữ Hán từ `Minna.core.vocab.all` (bỏ phần trong ngoặc như `没（有）` → `没有`, `没`), cộng `AUDIO_ZH.words`. Tính một lần rồi nhớ lại.
     - `checkOrder(picked, ord)`: so chuỗi đã bỏ dấu câu `，。？！、—` và khoảng trắng.
     - `stripPunct(s)`.
3. **Trang Ngữ pháp** (`js/views/grammar.js`, chỉ nhánh `isZh`)
   - **HTML**: thêm khung `#gz` trong `#g-browse`, gồm `#gz-levels`, `#gz-side` và `#gz-main`. Ở zh thì ẩn `#g-set`, `#g-furi`, `#g-chips`, `#g-count`, `#g-onlyU`, `#g-list` và `#g-quiz` cũ. Ở ja vẫn dùng khung cũ.
   - **Hàm vẽ**:
     - `renderZhBrowse()` vẽ 3 phần.
     - `patternHtml(item)` vẽ 6 khối.
     - `formulaHtml(f)`, `formsHtml(forms, kw)`, `markKw(text, kw)` (escape trước rồi bọc `<b class="gz-kw">`), `errHtml(err)`, `orderHtml(ord, state)`.
   - **Trạng thái trong module**: `orderState = { idx, pool:[{t,i}], picked:[...], result:null }`. Tạo lại mỗi khi đổi mẫu.
   - **Sự kiện** (uỷ quyền trên `#gz`):
     - `data-gz-level`
     - `data-gz-lesson`
     - `data-gz-item`
     - `data-gz-known`
     - `data-gz-say` (đọc câu; có `data-slow` thì đọc chậm)
     - `data-gz-tile` / `data-gz-back` / `data-gz-check` / `data-gz-redo` / `data-gz-other`
     - `data-gz-prev` / `data-gz-next`
     - `data-gz-quiz` (gọi `startQuiz()` của nhóm đó)
   - **Đọc câu**: `speak({ kanji: câu }, { slow })`. Câu không có trong `AUDIO_ZH.words` nên tự dùng giọng trình duyệt.
   - **Config**: `grammarItem` dùng `updateConfig(..., { sync: false })` giống `grammarGroup`.
   - **CSS** (`css/app.css`):
     - `.gz-wrap` là lưới `300px 1fr`, dưới 900px còn 1 cột.
     - `.gz-lesson`, `.gz-item`, `.gz-dot`.
     - `.gz-formula` với `.gz-part.s` / `.k` / `.o`, dùng màu `oklch` dựa trên biến theme để hợp cả theme sáng và tối.
     - `.gz-forms` (3 cột, 1 cột trên màn hẹp), `.gz-kw` (màu `--color-primary`, đậm).
     - `.gz-ex`, `.gz-err`.
     - `.gz-order` với `.gz-tile`, `.gz-slot`, `.is-ok`, `.is-bad`.
4. **Trang Nghe** (`js/views/listen-zh.js`, file mới)
   - **Export**: `Minna.views.listenZh = { render, stop }`. `grammar.js` gọi `render()` vào `#g-listen-host` (không dời `#li-inner` ở zh nữa), và gọi `stop()` khi rời thẻ Nghe.
   - **Trạng thái**: `{ lesson, step, s1: { plays, answers }, s3: { i, picked, results[] }, playing }`.
   - **Hàm vẽ**:
     - `sideHtml()`
     - `headHtml(d)`
     - `step1Html(d)`, `step2Html(d)`, `step3Html(d)`
     - `wordsHtml(line, names)` bọc mỗi token loại word, name hoặc char trong `<button class="lz-w" data-w>`.
     - `popHtml(token)`
   - **Giọng đọc**:
     - `voicesZh()` (có lắng nghe `voiceschanged`).
     - `sayLine(text, role, { slow })` trả về Promise.
     - `playAll(d, { from, onLine })` đọc nối các câu, dùng một biến `token` để huỷ chuỗi đang đọc. Giữ tham chiếu utterance như `listen.js` đang làm.
   - **Tra từ**: tra `Map` dựng từ `Minna.core.vocab.all` (chữ → pinyin, nghĩa). Không có thì lấy `HANZI_ZH` theo từng chữ.
   - **Tiến độ**: `progress.recordListen('zhd:'+lesson+':'+step, ok)`. Dùng `listenResult` để vẽ ✓.
   - **Config mới** (chỉ zh, không cần migrate vì đọc kiểu `config.x === true`): `zhListenHidePy`, `zhListenHideVi`, `zhListenLesson`.
   - **CSS**: `.lzh-*` (danh sách bài, thẻ bước, câu thoại có nhãn vai A/B, câu đang đọc, ô điền từ, popover từ, ô câu bị che).
5. **Bỏ phần nghe cũ của zh** (`js/views/listen.js`)
   - Xoá các nhánh `isZh` (`MONDAI` zh, `LISTEN_ZH`, `NUM` zh).
   - Bỏ hẳn hằng `isZh`, để file chỉ còn tiếng Nhật. Nếu có chỗ khác gọi `Minna.views.listen.render()` ở zh thì đổi sang `listenZh`.
   - Xoá file `data/listening-zh.js`.
   - Kiểm tra `js/ui/listen-scenes.js` còn cảnh nào chỉ zh dùng. Cảnh nào còn dùng chung thì giữ, không bắt buộc dọn.

## Đối chiếu hiến pháp

- Chạy bằng file://: không có module, CDN hay fetch. Dữ liệu là file `.js` gán vào `window`.
- Tiếng Nhật giữ nguyên.
- Không mất tiến độ cũ: không đổi schema, không xoá `state.grammar` hay `state.listen`.
- Commit nhỏ, viết tiếng Việt. Không push.
- Không sửa spec 008–011.
