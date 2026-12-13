# Spec 015: Tiếng Nhật bỏ Flashcard, thêm câu ví dụ, làm lại phần Nghe theo bài

**Nhánh**: `001-chinese-language` (làm tiếp trên nhánh hiện tại, không tạo nhánh mới)
**Ngày**: 2026-12-08
**Trạng thái**: Sẵn sàng làm
**Làm sau**: spec 014 (giao diện tiếng Nhật giống tiếng Trung, đã xong)

## Yêu cầu của chủ dự án (nguyên văn)

> bây giờ bỏ mục flash card ở tiếng nhật đi làm lại cho nó đồng nhất với bên tiếng trung ở trên chỉ có mục hôm nay, học, ôn tập, chữ, ngữ pháp & nghe, thống kê thui rùi thêm ví dụ gì dô như nãy bạn nói vid chưa có ví dụ đồng thời làm lại phần nghe bỏ phần nghe cũ soạn phần nghe mới làm giống bên tiếng trung hội thoại á

## Nguyên tắc số 1: KHÔNG đổi gì ở chế độ tiếng Trung

- File dùng chung (`lang.js`, `router.js`, `vocab.js`, `utils.js`, `session.js`, `learn.js`, `grammar.js`, `main.js`, `index.html`) chỉ được **thêm nhánh cho tiếng Nhật** hoặc **thêm hàm mới**. Nhánh tiếng Trung giữ nguyên từng dòng.
- KHÔNG sửa `js/views/listen-zh.js`, `data/*-zh*.js`, `js/core/pinyin.js`, `js/core/zhseg.js`.
- Không đổi `SCHEMA_VERSION`. Không làm mất tiến độ cũ (kể cả kết quả luyện nghe JLPT cũ trong kho `mnn-app`: để nguyên, chỉ không hiện nữa).

## Dữ liệu đã soạn sẵn (chỉ nạp, KHÔNG viết lại)

| File | Nội dung |
|---|---|
| `data/examples-ja-n5.js` | `window.JA_EXAMPLES`: 980 câu ví dụ, mỗi từ của Minna bài 1–25 một câu. Khoá là id từ (`"bài:vị trí:cách đọc"`, đúng như `js/core/vocab.js` tạo). Giá trị `[câu, câu có furigana, nghĩa tiếng Việt]`. |
| `data/dialogs-ja-n5.js` | `window.JA_DIALOGS`: 25 hội thoại, khoá là số bài 1–25. Cấu trúc giống `ZH_DIALOGS` (`t, s, r, n, lines, q, fill`), chỉ khác: mỗi câu là `[vai, câu tiếng Nhật, câu có furigana, nghĩa tiếng Việt]` (ô thứ 3 là furigana thay cho pinyin). |

Furigana viết dạng `{漢字|かんじ}`, giống `data/furigana.js`. Ví dụ: `{毎朝|まいあさ} 6{時|じ}に {起|お}きます。`

Khi đọc bằng giọng máy (ja-JP), đọc **bản kana**: thay mỗi `{漢字|かな}` bằng `かな`. Như vậy máy đọc đúng 一日 (ついたち), 何時 (なんじ), 3階 (さんがい)...

Đã kiểm tra: 980/980 từ bài 1–25 có câu, câu nào cũng chứa từ đó (hoặc dạng chia của từ); 25/25 hội thoại có 2 câu hỏi; mỗi chỗ trống xuất hiện đúng 1 lần trong câu.

Bài 26–50 và N3, N2 **chưa có** câu ví dụ và hội thoại: ở các bài này ô ví dụ và phần Nghe ẩn đi (không báo lỗi).

## Bản vẽ tham khảo (thư mục `designs/`)

| Ảnh | Dùng cho |
|---|---|
| `designs/nghe-hoi-thoai-web.png` | Trang Nghe hội thoại 3 bước (chép từ spec 012) |
| `designs/man-hoc-tu-moi-web.png` | Ô "Câu ví dụ" trong bước Làm quen (chép từ spec 011) |

## A. Thanh menu tiếng Nhật giống tiếng Trung

### A.1 Mục menu

- `js/core/lang.js`, gói `ja`: `nav` đổi thành `['today', 'learn', 'review', 'kanji', 'grammar', 'stats']` (bỏ `cards`, thứ tự giống hệt `zh`).
- Nhãn `ui.navLearn` của ja: `'Học mới'` → `'Học'` (giống zh).
- Menu trên máy tính và thanh dock điện thoại ở ja chỉ còn 6 mục: Hôm nay, Học, Ôn tập, Chữ, Ngữ pháp & Nghe, Thống kê.

### A.2 Flashcard không mất, chỉ dời vào trang Học

- `router.js`, `JA_REDIRECTS` thêm `cards: 'learn:cards'` và `quiz: 'learn:quiz'` (giống `ZH_REDIRECTS`). Link cũ `#cards` vẫn mở được Lật thẻ trong trang Học.
- Hộp "Luyện thêm" ở cột phải trang Học ja đã có dòng "Lật thẻ" (`#learn/cards`) từ spec 014: giữ nguyên, kiểm tra mở được.
- Tìm mọi chỗ ở ja còn trỏ tới `#cards` hoặc `go('cards')` (trang Hôm nay, Ôn tập, Thống kê...) và đổi thành `#learn/cards`. Nhánh zh không đụng.

## B. Câu ví dụ cho từ tiếng Nhật

### B.1 Nạp dữ liệu

- `index.html`: nạp `data/examples-ja-n5.js` **trước** `js/core/vocab.js`.
- `js/core/vocab.js`: thêm nhánh ja, nhánh zh giữ nguyên:
  ```js
  const jaExamples = isZh ? {} : (window.JA_EXAMPLES || {});
  // trong vòng lặp:
  if (isZh) word.ex = zhExamples[kanji] || null;
  else word.ex = jaExamples[word.id] || null;
  ```

### B.2 Hàm hiển thị furigana từ chuỗi đã đánh dấu

- `js/core/utils.js`: thêm hàm mới `rubyMarked(marked, bold)`. Hàm đổi `{漢字|かな}` thành `<ruby>漢字<rt>かな</rt></ruby>` (đã thoát HTML). Nếu có `bold`, in đậm đoạn chứa từ đang học. Thêm hàm `kanaOf(marked)` trả bản kana để đọc. KHÔNG sửa `furigana()` và `pinyinRuby()` đang có.

### B.3 Ô "Câu ví dụ" trong màn học từ mới (bước Làm quen)

- `session.js`: spec 014 đang ẩn ô này ở ja. Nay ở ja, khi `w.ex` có dữ liệu thì hiện ô giống zh (`designs/man-hoc-tu-moi-web.png`):
  - Dòng 1: câu tiếng Nhật có furigana (`rubyMarked(ex[1])`), từ đang học in đậm khi tìm thấy trong câu (theo `w.kanji` bỏ `～` và `[..]`, không thấy thì theo `w.reading`).
  - Dòng 2: nghĩa tiếng Việt `ex[2]`.
  - Không có dòng pinyin ở ja.
  - Nút 🔊 đọc `kanaOf(ex[1])` bằng giọng ja-JP.
  - Nếu cài đặt furigana của trang Ngữ pháp (`config.furigana`) đang tắt thì ẩn `<rt>` (giống trang Ngữ pháp).
- Nhánh zh (`tonedPinyinHtml`) giữ nguyên.

### B.4 Chỗ khác có hiện câu ví dụ

- Nếu ở zh câu ví dụ còn hiện ở mặt sau thẻ Ôn tập hoặc Lật thẻ, ja hiện giống vậy (dùng `rubyMarked`). Nếu zh không hiện ở đó thì ja cũng không thêm.

## C. Phần Nghe mới theo bài (giống tiếng Trung)

### C.1 Bỏ phần nghe cũ

- Thẻ "Nghe" trong trang "Ngữ pháp & Nghe" ở ja **không còn** hiện Luyện nghe JLPT cũ (`js/views/listen.js`, Mondai 3 và 4).
- `index.html`: bỏ nạp `data/listening-n5.js`, `js/ui/listen-scenes.js`, `js/views/listen.js`. Bỏ mục "Luyện nghe" (`#listen`) và dock "Nghe" cũ nếu còn hiện. `#listen` vẫn chuyển về `grammar:listen` (đã có trong `JA_REDIRECTS`).
- Xoá 3 file trên bằng `git rm` (vẫn còn trong lịch sử git). Nếu `tests/` hoặc file khác còn gọi tới chúng thì sửa cho hết lỗi.
- Kết quả luyện nghe cũ trong kho `mnn-app`: để nguyên, không xoá.

### C.2 Trang Nghe hội thoại tiếng Nhật

- File mới `js/views/listen-ja.js` (`Minna.views.listenJa`), làm theo `listen-zh.js` (đọc để học cách làm, KHÔNG sửa file zh). Giao diện giống `designs/nghe-hoi-thoai-web.png`:
  - Cột trái: danh sách bài 1–25 ("Bài 1 · Làm quen ở lớp"...), dấu ✓ khi xong cả 3 bước. Chỉ một cấp N5, không cần thẻ chọn cấp.
  - Đầu bài: tên tình huống `t`, mô tả `s`, hai vai `r` (tên tiếng Nhật và tên tiếng Việt).
  - **Bước 1 Nghe hiểu**: nút Nghe cả bài (đọc lần lượt từng câu, hai vai khác giọng hoặc khác cao độ nếu máy có), chưa hiện chữ. Trả lời 2 câu hỏi `q` (đáp án xáo ngẫu nhiên, đúng luôn là ô đầu trong dữ liệu).
  - **Bước 2 Nghe và đọc**: hiện từng câu có furigana và nghĩa; bấm câu để nghe lại câu đó; dòng đang đọc được tô sáng. Hai công tắc "Ẩn furigana" và "Ẩn nghĩa". Ở ja **không** tra từ khi bấm vào chữ (khác zh).
  - **Bước 3 Nghe điền từ**: mỗi câu một chỗ trống theo `fill`. Nghe câu, chọn 1 trong 4 từ (từ đúng và 3 từ nhiễu, xáo ngẫu nhiên). Đúng sai hiện ngay, cuối bước có tổng kết.
  - Đọc bằng giọng trình duyệt `ja-JP`, đọc `kanaOf(câu có furigana)`. Có nút đọc chậm. Máy không có giọng ja thì hiện thông báo nhỏ như zh.
  - Lưu kết quả: `progress.recordListen('jad:<bài>:<bước>', đúng)` (giống `zhd:` của zh). Nhớ bài đang mở bằng config `jaListenLesson`, công tắc bằng `jaListenHideFuri`, `jaListenHideVi`.
  - Phím tắt giống zh (nếu zh có).
- `grammar.js`: thẻ "Nghe" ở ja gọi `Minna.views.listenJa.render(lHost)`, rời thẻ thì gọi `listenJa.stop()`. Nhánh zh giữ nguyên.
- CSS: dùng lại các class `lzh-*` của zh nếu được. Cần thêm thì đặt tên `lja-*` trong `css/app.css`, không sửa class zh.

### C.3 Nối từ trang Học

- `learn.js`, thẻ "Bài đang học": ô "Nghe" ở ja hiện khi `window.JA_DIALOGS[lesson]` có dữ liệu (thay cho điều kiện cũ `lesson <= 24`). Dòng phụ đổi từ "JLPT N5" thành "hội thoại của bài".
- Bấm ô "Nghe" ở ja: lưu `jaListenLesson = lesson` rồi mở `grammar/listen` (giống zh dùng `zhListenLesson`).

## Yêu cầu chức năng

- **FR-001**: Ở ja, menu và dock chỉ có 6 mục theo đúng thứ tự của zh. `#cards` mở Lật thẻ trong trang Học.
- **FR-002**: Ở ja, mọi từ bài 1–25 có câu ví dụ trong bước Làm quen (có furigana, nghĩa, nút đọc). Từ không có dữ liệu thì không hiện ô.
- **FR-003**: Ở ja, thẻ Nghe hiện trang hội thoại theo bài 1–25, 3 bước như zh. Không còn Luyện nghe JLPT cũ.
- **FR-004**: Giọng đọc dùng bản kana để đọc đúng số đếm và chữ nhiều cách đọc.
- **FR-005**: Kết quả nghe lưu với khoá `jad:` và ✓ hiện đúng trong danh sách bài.
- **FR-006**: Chế độ zh không đổi gì (menu, Học, màn học từ mới, Nghe, dữ liệu).
- **FR-007**: Không đổi `SCHEMA_VERSION`, không mất tiến độ cũ, vẫn chạy khi nhấp đúp `index.html`.

## Tiêu chí thành công

- **SC-001**: Test: gói `ja` có `nav` bằng đúng `['today','learn','review','kanji','grammar','stats']`; `zh` không đổi.
- **SC-002**: Test: `router` ở ja chuyển `cards` → `learn` (tham số `cards`), `quiz` → `learn` (`quiz`), `listen` → `grammar` (`listen`).
- **SC-003**: Test: dựng vocab ja có `JA_EXAMPLES` thì từ `1:0:わたし` có `ex[0] === 'わたしは アンです。学生です。'`; mọi từ bài 1–25 có `ex`; từ bài 26 có `ex === null`.
- **SC-004**: Test: `rubyMarked('{毎朝|まいあさ} 6{時|じ}に')` cho `<ruby>毎朝<rt>まいあさ</rt></ruby> 6<ruby>時<rt>じ</rt></ruby>に`; `kanaOf` của chuỗi đó là `まいあさ 6じに`; ký tự `<` trong câu bị thoát.
- **SC-005**: Test: với mọi bài trong `JA_DIALOGS`, mỗi `fill` có từ đúng nằm đúng 1 lần trong câu, 3 từ nhiễu khác từ đúng; mỗi bài có 2 câu hỏi 3 đáp án.
- **SC-006**: Mở `file://` ở ja: menu 6 mục; học từ mới bài 1 thấy ô Câu ví dụ có furigana; thẻ Nghe mở bài 1, làm đủ 3 bước, ✓ hiện ở danh sách; trang Học bài 3 có ô "Nghe · hội thoại của bài".
- **SC-007**: Mở `file://` ở zh: menu, Học, màn học từ mới, Nghe giống ảnh chụp T000 trước khi sửa.
- **SC-008**: `node tests/core.test.js` qua hết, kể cả test cũ (sửa các test cũ nói về `cards` trong nav ja hoặc về `listen.js` cho khớp yêu cầu mới, không xoá test zh).

## Ngoài phạm vi

- Câu ví dụ và hội thoại cho bài 26–50, N3, N2 (có thể làm ở spec sau).
- Chi tiết ngữ pháp tiếng Nhật (thẻ cấu trúc, lỗi hay gặp, sắp xếp câu) như `GRAMMAR_ZH_DETAIL`.
- File âm thanh người thật cho tiếng Nhật.
- Tra từ khi bấm vào chữ trong hội thoại tiếng Nhật.
