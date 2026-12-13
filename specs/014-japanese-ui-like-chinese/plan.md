# Kế hoạch: Giao diện tiếng Nhật giống tiếng Trung

**Nhánh**: `014-japanese-ui-like-chinese` (git: `001-chinese-language`) | **Đặc tả**: [spec.md](./spec.md) | **Bản vẽ**: `designs/`

## Thiết kế kỹ thuật

1. **Nạp file** (`index.html`)
   - `data/kana-ja.js` (có sẵn).
   - `js/core/kana.js` nạp sau `utils.js`.
   - `js/views/kana.js` nạp trước `kanji.js`.
   - Tăng `?v=`. `tests/core.test.js` `loadApp()`: thêm `data/kana-ja.js` và `js/core/kana.js`.
2. **`js/core/kana.js`** (thuần, không đụng DOM)
   - `cellsOf(scope)` trả về các ô `{ h, k, r, tip, group }`. `scope` là `'basic' | 'voiced' | 'yoon' | 'all'`. Bỏ ô `null`.
   - `distractors(cell, pool, k)`: ưu tiên ô cùng hàng hoặc cùng cột, bỏ ô trùng romaji với đáp án.
   - `makeQuiz(scope, script, n = 10, rand = Math.random)` trả về `[{ type: 'see'|'hear', cell, options:[cell...], answer }]`.
3. **`js/views/kana.js`** (`Minna.views.kana = { render(host, sub), onKey }`)
   - Vẽ thanh điều khiển, 4 khối bảng, ghi chú và ô nhỏ chi tiết.
   - Bài luyện là trạng thái trong module: `{ scope, script, items, i, correct, picked }`.
   - Đọc chữ: `Minna.ui.components.speak({ reading: kana })`. Ở ja, hàm này tự dùng `ja-JP`.
   - CSS `.kn-*` trong `css/app.css`:
     - `.kn-grid` có 5 cột (3 cột với âm ghép).
     - `.kn-cell` cao ít nhất 64px, chữ khoảng 2rem, `font-family` lấy từ `.jp`.
     - Thêm `.kn-cell.is-empty`, `.kn-dot` và `.kn-pop`.
4. **`js/views/kanji.js`**
   - Thêm `isJa`. Ở ja, hiện `#k-tabs` với 3 thẻ:
     - `data-ktab="kana"`: `#kanji/kana`, vẽ vào `#k-kana-host` mới.
     - `chars`.
     - `radicals`: dời `#r-browse` như nhánh zh.
   - Các thẻ trong `index.html` vẫn giữ `hidden` mặc định. Ở zh, thẻ `kana` bị ẩn bằng JS.
   - Nhánh zh không đổi.
5. **`js/views/learn.js`**
   - Ở ja, `render()` gọi bố cục mới. Cách làm ưu tiên: cho `renderZh` (đổi tên nội bộ thành `renderNew`) nhận `isJa`, và tách các phần khác nhau:
     - nhãn cấp;
     - thẻ Bài 0 (Pinyin hay Kana);
     - các ô phần;
     - ô ví dụ trong Tuỳ chọn (`谢谢` hay `先生`);
     - chữ "pinyin" hay "cách đọc".
   - Nhánh zh phải cho ra HTML y hệt cũ. Nếu khó thì viết `renderJaNew()` riêng, bắt chước.
   - Ẩn `#l-ja-wrap` cũ ở ja, nhưng giữ trong HTML.
   - Bảng Tuỳ chọn (`#lz-opts`) dùng chung. Ô ví dụ và chữ Khó ("tự gõ pinyin" hay "tự gõ cách đọc") theo thứ tiếng.
6. **`js/views/session.js`**: phiên `guided` cho ja.
   - `startGuided` dùng `learnflow.nextChunk` (lấy bài theo khoá ja).
   - **Làm quen**: thêm `introJaHtml(w)`, gồm kana, romaji (`wanakana.toRomaji`), Hán Việt, Từng chữ lấy từ `KANJI`.
   - **Viết**: thêm `Minna.ui.kanjiTrace` (file mới `js/ui/kanji-trace.js`):
     - `mount(el, ch, { onDone })` vẽ ô 米, chữ mẫu mờ từ `KANJI[ch].p`, và canvas để viết tay.
     - Đếm nét bằng `pointerdown` / `pointerup`. Có `play()` chạy nét mẫu.
     - Ở ja, `hasData(ch)` = có `KANJI[ch].p`.
   - **Kiểm tra**: kiểu `type` ở ja dùng `kana.bind` và `readingsOf` như `quiz.js`.
   - Khôi phục phiên dở: bỏ điều kiện chỉ zh ở `resume`.
7. **`js/views/grammar.js`**
   - Thêm `isJa`.
   - `#g-tabs` hiện cho cả ja. Thẻ Nghe ở ja dời `#li-inner` vào `#g-listen-host` rồi gọi `Minna.views.listen.render()`.
   - Bố cục theo bài cho ja: dùng lại các hàm `#gz` của zh nếu tách được tham số, nếu không thì viết `renderJaBrowse()` riêng.
   - Ẩn các khối không có `detail`. Ví dụ dùng `furigana(ex[0])` và nghĩa `ex[1]`.
   - Thẻ bộ đọc từ `grammar.sets` (`minna1`, `minna`, `n3`, `n2`).
8. **`js/views/today.js`**
   - Đổi các điều kiện `isZh && learnflow...` ở `renderGoal`, `renderHard`, `renderForecast` và `init` thành `(isZh || isJa)`. Các lời gọi `session.start('guided', …)` tách nhánh: ja dùng `'learn'`, `'daily'`.
   - `index.html`: các hộp `data-lang-only="zh"` của Hôm nay (`#t-goal-zh`, `#t-hard-zh-head`, `#t-week`, `#t-road`) đổi thành cho cả ja. Nếu cơ chế `data-lang-only` chỉ nhận một giá trị thì sửa hàm áp dụng để nhận danh sách cách nhau bằng dấu cách.
   - Dòng phụ trên thẻ bài: `grammar.byGroup['m'+lesson]?.items[0]?.pattern` (Minna). Với N3/N2 thì dùng nhóm `n3-u` / `n2-u` tương ứng.
9. **`js/core/learnflow.js`**
   - Thêm `const K = lang.getCode() === 'ja' ? { cur: 'jaCurrent', lessons: 'learnLessons' } : { cur: 'zhCurrent', lessons: 'zhLessons' }`.
   - Thay các chỗ đọc và ghi `zhCurrent` / `zhLessons` bằng `K.cur` / `K.lessons`. Với zh, khoá giữ nguyên nên kết quả không đổi.
   - `zhChunk` dùng cho cả ja. Đây chỉ là khoá trong kho riêng của ja, không ảnh hưởng zh.
10. **`js/views/session.js`** (Từ khó): ở các chỗ `isZh && … recordMistake/recordCorrect`, bật cả ja. Không đổi gì khác.
11. **`js/core/lang.js`**: sửa `nav` và nhãn của gói `ja`. **`js/router.js`**: thêm `JA_REDIRECTS`.

## Đối chiếu hiến pháp

- Chạy bằng file://: không module, CDN hay fetch.
- **Không đổi hành vi tiếng Trung.** Chụp ảnh zh trước và sau để so.
- Không đổi `SCHEMA_VERSION`. Config mới (`jaKanaScript`, `jaKanaHideRomaji`, `jaKanaDone`, `jaKanaSkipped`, `jaCurrent`) có giá trị mặc định khi đọc, nên không cần migrate.
- Không mất tiến độ cũ của ja (`learnLessons`, thẻ ôn, `grammar`, `listen`).
- Commit nhỏ, viết tiếng Việt. Không push. Không sửa spec 008–013.
