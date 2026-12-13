# Kế hoạch triển khai: Gộp và sắp xếp lại luồng học tiếng Trung

**Nhánh**: `003-chinese-learning-flow` | **Ngày**: 2026-12-03 | **Đặc tả**: [spec.md](./spec.md)

## Tóm tắt

Ở chế độ tiếng Trung: gộp 9 mục menu còn 6, thay 3 trang Học mới/Kiểm tra/Flashcard bằng một trang Học có lộ trình (Làm quen → Kiểm tra nhanh → lịch ôn tự động) và khu Luyện thêm, mở chi tiết chữ ngay trong từ, gộp hàng ôn từ + chữ, đưa Bộ thủ vào trang Chữ Hán, gộp Ngữ pháp và Nghe. Tiếng Nhật không đổi.

## Bối cảnh kỹ thuật

- JavaScript thuần (script thường), daisyUI 5 + Tailwind browser, không build, chạy `file://`.
- Lõi liên quan: `js/core/progress.js` (thẻ, chỉ tiêu, cấu hình, `SCHEMA_VERSION`), `js/core/srs.js` (FSRS), `js/core/lang.js` (gói ngôn ngữ, `t()`, `disabledViews`), `js/router.js`.
- Trang liên quan: `learn.js`, `quiz.js`, `cards.js`, `session.js`, `review.js`, `today.js`, `kanji.js`, `radicals.js`, `grammar.js`, `listen.js`, `stats.js`; `ui/kanji-panel.js`, `ui/hanzi-writer.js`, `ui/components.js`.
- Test: `node tests/core.test.js`.

## Đối chiếu hiến pháp

- I. Không build: đạt.
- II. Không mất tiến độ: chuyển `learnLessons/quizLessons/cardLessons` → `zhLessons` (hợp nhất), giữ thẻ `r:` và `k:`; tăng `SCHEMA_VERSION`; test chuyển dữ liệu.
- III. Lõi tách DOM: logic nhóm từ, chấm tự động, tạo thẻ chữ, chọn bài đang học nằm ở `js/core/` (file mới `js/core/learnflow.js`), có test.
- IV. Không thêm nguồn dữ liệu mới.
- V. Đơn giản: dùng lại các trang cũ làm "tab"/"công cụ" thay vì viết lại; tiếng Nhật đi đường cũ.

## Thiết kế

### 1. Menu và router (`index.html`, `js/core/lang.js`, `js/router.js`, `js/ui/lang-switch.js`)
- `lang.js` gói zh: `nav: ['today','learn','review','kanji','grammar','stats']`, nhãn qua `t()`: Hôm nay, Học, Ôn tập, Chữ Hán, Ngữ pháp & Nghe, Thống kê. Gói ja: `nav` như cũ.
- Menu render theo `nav` của gói (ẩn mục không có trong danh sách).
- Router: bảng đổi hướng cho zh: `quiz → learn?tool=quiz`, `cards → learn?tool=cards`, `radicals → kanji?tab=radicals`, `listen → grammar?tab=listen`. Dùng hash dạng `#learn/quiz`, `#kanji/radicals`, `#grammar/listen` (router tách phần sau `/` thành tham số).

### 2. Lõi lộ trình học (`js/core/learnflow.js` mới)
- `currentLesson()`: bài đầu tiên chưa xong của cấp thấp nhất trong `zhLessons` (hoặc `config.zhCurrent` nếu đã đặt); `advanceIfDone()`.
- `nextChunk(size)`: lấy tối đa `size` từ mới của bài đang học (tôn trọng chỉ tiêu `newPerDay`; cho phép "vượt chỉ tiêu" khi người học chọn).
- `firstGrade(result)`: `{ firstTry: true } → Good`, `{ missesBeforeCorrect: 1 } → Hard`, `≥2 → Again`.
- `newCharsOf(word)`: chữ trong từ có trong `HANZI_ZH` và chưa có thẻ `k:`; `addCharCards(word)`.
- `lessonProgress(lesson)`: `{ total, learned, known }` cho thanh tiến độ.

### 3. Trang Học (`js/views/learn.js` viết lại nhánh zh; `index.html` khu `#v-learn`)
- Bố cục:
  - Hàng trên: ô chọn cấp (select) + ô chọn bài (select) + nút ⚙ tuỳ chọn (popover: số từ/nhóm, bước viết, kiểu kiểm tra, từ mới/ngày).
  - Thẻ "Bài đang học": tên bài, thanh tiến độ (đã học / đã thuộc / tổng), chỉ tiêu hôm nay còn bao nhiêu, nút lớn **Học tiếp** (hoặc "Học thêm" / "Ôn trước" khi hết chỉ tiêu).
  - Khu **Luyện thêm** (3 thẻ nhỏ): Lật thẻ · Kiểm tra · Danh sách từ, mở công cụ tương ứng ngay trong trang (`#learn/cards`, `#learn/quiz`, `#learn/list`), có nút quay lại.
- Phiên Học tiếp chạy trong `#v-session` với chế độ mới `guided`:
  - Thanh bước (daisyUI `steps`): Làm quen · Viết · Kiểm tra; chỉ số nhóm "Nhóm 2/3".
  - Làm quen: thẻ từ (chữ có thể bấm từng chữ, pinyin, nghĩa, 🔊), nút "Tiếp"; phím Space/→.
  - Viết: `Minna.ui.hanziWriter` cho từng chữ mới, nút "Bỏ qua".
  - Kiểm tra nhanh: dùng lại câu hỏi của `quiz.js` (tách hàm tạo câu ra `learnflow` hoặc `quiz.js` export), câu sai đưa xuống cuối.
  - Kết thúc nhóm: ghi FSRS bằng `firstGrade`, `addCharCards`, lưu ngay.
  - Màn tóm tắt: số từ, chữ mới, câu sai; nút "Ngữ pháp bài này" (`#grammar` mở đúng bài), "Lật thẻ bài này", "Học tiếp".
- Flashcard (`cards.js`) và Kiểm tra (`quiz.js`) ở zh nhận bài từ cấu hình chung, không còn ô chọn bài riêng.

### 4. Chi tiết chữ trong từ (`js/ui/components.js`, `js/ui/kanji-panel.js`)
- Hàm `clickableHanzi(word)` bọc từng chữ có trong `HANZI_ZH` bằng nút; bấm → mở `dialog.modal` chứa `KanjiPanel` cho chữ đó (dùng lại panel của 002: Cách nhớ, Xem nét, Luyện viết, bộ thủ).
- Dùng ở Làm quen, Lật thẻ, Danh sách từ, phiên Ôn tập (mặt sau thẻ).

### 5. Hàng ôn chung (`js/core/progress.js`, `js/views/session.js`, `js/views/review.js`, `js/views/today.js`)
- Ở zh: hàng đến hạn = thẻ từ + thẻ `k:`; bỏ `kanjiNewLeftToday`, `radicalNewLeftToday` khỏi luồng zh; thẻ `r:` lọc ra.
- Session hiển thị thẻ chữ: mặt trước chữ, mặt sau pinyin · Hán Việt · nghĩa + Cách nhớ.
- Today: một nút "Bắt đầu hôm nay" (ôn đến hạn rồi Học tiếp); bỏ ô "Kanji/Chữ của ngày" riêng nếu trùng, hoặc đổi thành "Chữ của ngày" lấy từ bài đang học.

### 6. Trang Chữ Hán có tab Bộ thủ (`js/views/kanji.js`, `js/views/radicals.js`, `index.html`)
- `#v-kanji` thêm tablist Chữ | Bộ thủ; tab Bộ thủ render nội dung `radicals.js` vào vùng con (tách `radicals.render(container)`).
- Tab Chữ: lọc theo cấp, trạng thái (đã học/chưa), ô tìm (chữ, pinyin không dấu, Hán Việt không dấu).
- Bỏ nút "Học chữ mới"/"Ôn chữ" riêng ở zh (đã vào hàng ôn chung); giữ xem chi tiết và luyện viết.

### 7. Ngữ pháp & Nghe (`index.html`, `js/views/grammar.js`, `js/views/listen.js`)
- `#v-grammar` thêm tablist Ngữ pháp | Nghe; tab Nghe gọi `listen.render(container)` (tách khỏi `#v-listen`).
- Ô chọn cấp/bài dùng chung; Ngữ pháp mặc định mở bài đang học.

### 8. Sửa lỗi hiển thị (`js/core/lang.js`, mọi view, `css/kanji.css`)
- Rà mọi chuỗi có "kanji"/"Kanji" trong `js/` và `index.html`; đưa qua `lang.t()` với bản zh "chữ Hán".
- Lưới 田: `border: 2px solid` viền ngoài; 2 đường giữa `border-dashed 1.5px` màu `--color-base-content` độ mờ 25–30%; áp dụng cho ô nét tĩnh và ô hanzi-writer (vẽ lưới bằng SVG nền hoặc `background` gradient dày hơn).

### 9. Chuyển dữ liệu (`js/core/progress.js`)
- `SCHEMA_VERSION + 1`. Trạng thái zh: `zhLessons = hợp nhất(learnLessons, quizLessons, cardLessons)`; `zhCurrent = null` (tính lúc chạy); tuỳ chọn mặc định `zhChunk: 5`, `zhWriteStep: true`, `zhQuizMode: 'mix'`. Không xoá khoá cũ.

## Cấu trúc thay đổi

```
index.html                 sửa: menu theo gói, tab trong #v-learn, #v-kanji, #v-grammar
js/core/lang.js            sửa: nav theo gói, chuỗi zh
js/core/learnflow.js       mới: bài đang học, nhóm từ, chấm tự động, thẻ chữ
js/core/progress.js        sửa: cấu hình zh, hàng ôn chung, SCHEMA_VERSION
js/router.js               sửa: hash có tham số, đổi hướng đường cũ
js/ui/components.js        sửa: clickableHanzi + hộp chi tiết chữ
js/ui/kanji-panel.js       sửa nhỏ: dùng trong hộp
js/views/learn.js          sửa lớn: trang Học mới (nhánh zh)
js/views/session.js        sửa: chế độ guided, thẻ chữ
js/views/quiz.js           sửa: tách hàm tạo câu, nhận bài từ cấu hình chung
js/views/cards.js          sửa: nhận bài từ cấu hình chung, chữ bấm được
js/views/review.js         sửa: hàng ôn chung ở zh
js/views/today.js          sửa: một nút bắt đầu, Chữ của ngày theo bài
js/views/kanji.js          sửa: tab Chữ | Bộ thủ, tìm kiếm
js/views/radicals.js       sửa: render vào vùng con, bỏ học/ôn bộ thủ ở zh
js/views/grammar.js        sửa: tab Ngữ pháp | Nghe
js/views/listen.js         sửa: render vào vùng con
js/views/stats.js          sửa nhỏ: không còn cột "bộ thủ mới" ở zh
css/app.css, css/kanji.css sửa: bố cục Học, lưới 田
tests/core.test.js         thêm test
README.md                  sửa: mục tiếng Trung
```

## Rủi ro

- Thay đổi nhiều trang cùng lúc: làm theo giai đoạn, mỗi giai đoạn chạy test và mở thử cả 2 ngôn ngữ.
- Router thêm tham số có thể ảnh hưởng tiếng Nhật: test riêng các hash cũ ở `ja`.
- Chấm tự động lần đầu có thể khác thói quen cũ: chỉ áp dụng ở zh và chỉ cho lần đầu.
