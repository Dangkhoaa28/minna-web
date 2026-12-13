# Đặc tả: Làm giao diện tiếng Nhật giống tiếng Trung (Bảng chữ Kana, Chữ, Ngữ pháp & Nghe, Hôm nay, Học, màn học từ mới, Tuỳ chọn)

**Nhánh tính năng**: `014-japanese-ui-like-chinese` (làm trên nhánh git `001-chinese-language` như các spec trước)
**Ngày tạo**: 2026-12-08
**Trạng thái**: Chủ dự án đã yêu cầu
**Yêu cầu gốc** (chủ dự án): "tiếng Nhật bổ sung thêm 2 bảng chữ hiragana katakana, cách đọc, âm ghép rồi các âm có dấu; gộp kanji với bộ thủ lại là 1 như bên chữ Hán; luyện nghe với ngữ pháp cũng gộp lại làm 1; sửa lại giao diện trang Hôm nay luôn giống bên tiếng Trung. Không đụng gì vào bên tiếng Trung." Sau đó chủ dự án bổ sung: "làm lại luôn đi, làm giống bên tiếng Trung", tức làm lại cả trang Học, màn học từ mới và Tuỳ chọn.

## Nguyên tắc số 1: không đổi gì ở chế độ tiếng Trung

- Chế độ tiếng Trung (zh) phải chạy y hệt trước khi làm 014: cùng giao diện, cùng dữ liệu, cùng hành vi.
- Được sửa file dùng chung (`today.js`, `kanji.js`, `grammar.js`, `router.js`, `lang.js`, `learnflow.js`, `session.js`), nhưng chỉ bằng cách **thêm nhánh cho ja**. Nhánh zh giữ nguyên từng dòng.
- Không sửa `listen-zh.js`, `pinyin.js`, `zhseg.js`, mọi file `data/*-zh*.js`, và các spec 008–013.
- Mọi test cũ trong `tests/core.test.js` phải qua mà không sửa test.

**Bản vẽ tham khảo** (thư mục `designs/`, chép từ spec 010 và 012 của tiếng Trung). Bản tiếng Nhật làm giống các ảnh này, chỉ khác nội dung:

| Ảnh | Dùng cho |
|---|---|
| `designs/muc-tieu-hom-nay-vong-tron-2-mau.png` | Hôm nay: Mục tiêu hôm nay |
| `designs/chang-duong-hoc-theo-bai.png` | Hôm nay: Chặng đường theo bài |
| `designs/tu-kho-hom-nay.png` | Hôm nay: Từ khó |
| `designs/ngu-phap-web.png` | Ngữ pháp (bố cục theo bài) |
| `designs/trang-hoc-web.png` | Trang Học (thẻ cấp, thẻ Bài đang học, dải bài lướt ngang) |
| `designs/man-hoc-tu-moi-web.png` | Màn học từ mới: Làm quen → Viết → Kiểm tra → Xong nhóm |
| `designs/man-hoc-tu-moi-dien-thoai.png` | Màn học từ mới trên màn hẹp |
| `designs/tuy-chon-hoc.png` | Bảng Tuỳ chọn 4 câu |

**Dữ liệu đã soạn sẵn, chỉ cần nạp, không viết lại**: `data/kana-ja.js` → `window.KANA_JA`, gồm:
- 46 âm cơ bản, 25 âm có dấu ゛゜, 33 âm ghép, 15 âm ghép Katakana mở rộng.
- 6 ghi chú phát âm: っ, trường âm, ん, trợ từ は/へ/を, dấu ゛゜, âm ghép.
- Mỗi ô có Hiragana, Katakana, romaji và mẹo đọc cho người Việt (nếu có).

## Hiện trạng (kiểm tra trong code)

- **`js/core/lang.js`**:
  - Gói `ja` có `nav: ['today','review','learn','cards','kanji','radicals','grammar','listen','stats']`, nhãn `kanjiNav: 'Kanji'` và `navGrammar: 'Ngữ pháp'`.
  - Gói `zh` gộp: `kanji` có thẻ Bộ thủ, `grammar` có thẻ Nghe.
- **`js/router.js`**: `ZH_REDIRECTS` chuyển `radicals → kanji:radicals` và `listen → grammar:listen`, chỉ khi ở zh.
- **`js/views/kanji.js`**: thẻ `#k-tabs` (Chữ / Bộ thủ) và việc dời `#r-browse` vào `#k-radicals-host` chỉ chạy khi `isZh`.
- **`js/views/grammar.js`**:
  - Thẻ `#g-tabs` (Ngữ pháp / Nghe) và bố cục mới theo bài (`#gz`) chỉ có ở zh.
  - Ở ja vẫn là danh sách chip `#g-chips` và `#g-list`, chia 4 bộ: `minna1` (Minna bài 1–25, 120 mẫu), `minna` (bài 26–50, 99 mẫu), `n3` (100 mẫu), `n2` (110 mẫu). Ví dụ có furigana, `ex = [câu, nghĩa]`.
- **`js/views/listen.js`**: còn lại toàn tiếng Nhật, gồm Luyện nghe JLPT N5 Mondai 3 (34 câu) và Mondai 4 (34 câu).
- **`js/views/today.js`**:
  - Các khối mới của zh: `renderGoalZh`, `renderWeekZh`, `renderRoadZh`, `renderHardZh`, nằm trong các hộp `data-lang-only="zh"`.
  - Ở ja vẫn là vòng `#t-ring` cũ, nút `#t-start` gọi `session.start('daily')`, và Từ khó bản cũ.
- **`js/core/learnflow.js`**: hàm thuần, đọc `progress.config.zhCurrent` / `zhLessons` / `zhChunk`. Mỗi thứ tiếng có kho lưu riêng (`mnn-app` và `mnn-app-zh`).
- **`js/views/session.js`**: `recordMistake` / `recordCorrect` (Từ khó, spec 010) chỉ gọi khi `isZh`.
- **Dữ liệu tiếng Nhật**:
  - Minna bài 1–50: 2.036 từ, mỗi dòng `kanji|kana|nghĩa`.
  - N3: 40 phần. N2: 33 phần.
  - `KANJI`: 1.681 chữ, có nét và cách nhớ. `RADICALS`: 214 bộ.
  - Chưa có bảng Kana.

## Thiết kế

### A. Trang "Chữ" của tiếng Nhật: gộp Kana, Kanji và Bộ thủ (chỉ ja)

- Thanh menu đổi `kanjiNav` thành **"Chữ"**.
- Đầu trang có 3 thẻ: **"Hiragana · Katakana"** (`#kanji/kana`), **"Kanji"** (`#kanji`), **"Bộ thủ"** (`#kanji/radicals`).
- Thẻ Kanji giữ nguyên trang Kanji hiện tại của ja.
- Thẻ Bộ thủ dời `#r-browse` vào `#k-radicals-host`, giống cách zh đang làm. Nội dung bộ thủ của ja giữ nguyên.
- `#radicals` ở ja chuyển sang `kanji:radicals`.

**Thẻ Hiragana · Katakana** (file mới `js/views/kana.js`, `Minna.views.kana`):

1. **Thanh điều khiển**:
   - 3 nút chọn: **Hiragana** / **Katakana** / **Cả hai**. "Cả hai" hiện cặp あ/ア trong cùng một ô.
   - Công tắc **"Ẩn romaji"**, để tự kiểm tra.
   - Nút **"Luyện nhận mặt chữ"**.
   - Lựa chọn lưu ở config `jaKanaScript` và `jaKanaHideRomaji`.
2. **Âm cơ bản (46)**: bảng 5 cột a / i / u / e / o, mỗi hàng là một dòng (あ か さ た な は ま や ら わ ん). Ô trống (`null`) vẽ thành ô mờ, không bấm được.
3. **Âm có dấu ゛ và ゜ (25)**: cũng 5 cột. Hàng ぱ có nhãn nhỏ "゜". Đầu khối có dòng giải thích lấy từ ghi chú `dakuten`.
4. **Âm ghép (33)**: bảng 3 cột ゃ / ゅ / ょ, mỗi hàng bắt đầu bằng chữ gốc (き し ち …). Đầu khối có ghi chú `yoon`.
5. **Katakana mở rộng (15)**: chỉ hiện khi đang chọn Katakana hoặc Cả hai. Ghi chú: "Dùng để viết từ mượn tiếng nước ngoài".
6. **Ghi chú phát âm**: 4 thẻ nhỏ cho っ, trường âm, ん và trợ từ đọc khác. Mỗi thẻ có giải thích và các ví dụ `[kana, romaji, nghĩa]`. Bấm ví dụ thì đọc.
7. **Mỗi ô chữ**:
   - Chữ to, romaji nhỏ ở dưới.
   - Bấm vào ô thì đọc bằng giọng tiếng Nhật của trình duyệt (`speak({ reading: kana })`). Đồng thời mở ô nhỏ gồm chữ to cả 2 bảng, romaji và mẹo đọc (nếu có).
   - Ô có mẹo đọc thì có chấm nhỏ ở góc.
8. **Luyện nhận mặt chữ**:
   - Chọn phạm vi: Cơ bản / Có dấu / Âm ghép / Tất cả. Chọn bảng: Hiragana / Katakana.
   - 10 câu, xen kẽ 2 kiểu:
     - (a) Hiện chữ, chọn romaji đúng trong 4 ô.
     - (b) Nghe âm (tự đọc, có nút nghe lại), chọn chữ đúng trong 4 ô.
   - Đáp án nhiễu lấy cùng phạm vi, ưu tiên chữ dễ nhầm cùng hàng hoặc cùng cột.
   - Đúng thì tô xanh; sai thì tô đỏ và chỉ đáp án đúng. Xong thì hiện "Đúng x/10" và nút "Luyện lại".
   - Đạt từ 8/10 ở phạm vi Cơ bản của bảng nào thì lưu `jaKanaDone[hira|kata] = true`.
   - Thẻ có dấu ✓ khi cả 2 bảng đều xong.
9. **Mời học Kana**: làm ở trang Học mới (phần E): hộp Bài 0 ở cột phải và thẻ Bài 0 đứng đầu dải bài N5.

### B. Trang "Ngữ pháp & Nghe" của tiếng Nhật (chỉ ja)

- Thanh menu đổi `navGrammar` thành **"Ngữ pháp & Nghe"**.
- Đầu trang có 2 thẻ **Ngữ pháp** / **Nghe**, giống zh (`#g-tabs`). `#listen` ở ja chuyển sang `grammar:listen`.
- **Thẻ Nghe**:
  - Dời `#li-inner` vào `#g-listen-host` rồi gọi `Minna.views.listen.render()`. Đây chính là cách zh làm trước spec 012.
  - Nội dung Luyện nghe JLPT N5 giữ nguyên.
- **Thẻ Ngữ pháp**: dùng bố cục theo bài của zh (`designs/ngu-phap-web.png`).
  - **Thẻ bộ**: "Minna 1–25 · 120 mẫu", "Minna 26–50 · 99", "N3 · 100", "N2 · 110".
  - **Cột trái**: các bài (Minna) hoặc phần (N3/N2), mỗi dòng ghi "k mẫu · đã thuộc j". Mở một bài ra thì thấy các mẫu, mẫu đã thuộc có chấm xanh.
  - **Thẻ mẫu**:
    - Gồm "Bài · Mẫu i/n", tên mẫu, nghĩa, nút Đánh dấu đã thuộc.
    - **Công thức**: hiện chuỗi `form` trong ô màu trung tính. Tiếng Nhật chưa có `detail`, nên không tô màu theo vai.
    - **Giải thích**: `note`.
    - **Ví dụ**: 1–2 câu có furigana (dùng `furigana()` như hiện nay), nghĩa, và nút ▶ đọc bằng giọng tiếng Nhật của trình duyệt.
    - Các khối 3 dạng câu, Lỗi hay gặp và Luyện xếp chữ: **ẩn** vì chưa có dữ liệu. Code để sẵn, sau này nạp `GRAMMAR_JA_DETAIL` thì tự hiện.
    - Chân thẻ có Mẫu trước / Mẫu sau. Giữ nút "Kiểm tra bài này" (bài kiểm tra cũ).
  - Giữ công tắc "Hiện furigana" (config `furigana`), đặt ở đầu thẻ mẫu.
  - **Cách làm**: tách các hàm vẽ của zh thành bản dùng chung, nhận tham số `{ rubyFn, speakLang, setsMeta }`. Nhánh zh gọi với tham số cũ nên kết quả HTML y hệt. Nếu tách thấy rủi ro thì được viết hàm riêng cho ja (`renderJaBrowse`) bắt chước giao diện zh.

### C. Trang Hôm nay của tiếng Nhật giống tiếng Trung (chỉ ja)

Các hộp `data-lang-only="zh"` đổi thành `data-lang-only="zh ja"` (hoặc thêm hộp ja tương đương), rồi vẽ bằng cùng các hàm với dữ liệu ja:

1. **Mục tiêu hôm nay** (`muc-tieu-hom-nay-vong-tron-2-mau.png`):
   - Vòng tròn 2 màu: Ôn từ và Học bài. Thẻ Bài đang học và nút hành động theo `todayGoal().action`.
   - **Khác zh**:
     - `lesson` → `session.start('learn')`.
     - `review-then-lesson` → `session.start('daily')`. Chế độ daily cũ của ja tự ôn rồi học mới.
     - `next-lesson` → thêm bài kế vào `learnLessons`, đặt `jaCurrent`, rồi `session.start('learn')`.
     - Ja chưa có phiên `guided`.
2. **Tuần này** và **Chặng đường theo bài** (`chang-duong-hoc-theo-bai.png`):
   - Tên bài lấy từ `vocab.lessonLabel` của ja ("Bài 12", "N3 · Phần 4").
   - Dòng phụ dưới tên bài: mẫu ngữ pháp đầu tiên của bài (lấy từ `grammar.byGroup`), ví dụ "～たら". Không có thì để trống.
3. **Từ khó** (`tu-kho-hom-nay.png`):
   - Bật `recordMistake` / `recordCorrect` cho ja trong `session.js`: bỏ điều kiện `isZh` ở các chỗ gọi, nhánh zh giữ nguyên.
   - Vẽ bằng `renderHardZh` (hoặc bản dùng chung của nó).
4. **Dự báo**, **Chuỗi ngày học**, **Ngữ pháp của ngày**, **Kanji của ngày**: giữ như hiện tại. Riêng Dự báo bật nhánh mới của zh cho ja nếu `forecast` chạy được với dữ liệu ja.

**Lõi** (`js/core/learnflow.js`):
- Thêm bảng khoá config theo thứ tiếng: zh dùng `zhCurrent` / `zhLessons`, ja dùng `jaCurrent` / `learnLessons`. Nhánh zh đọc đúng khoá cũ nên không đổi kết quả.
- `currentLesson()` của ja: lấy `jaCurrent` nếu hợp lệ, nếu không thì lấy bài đầu tiên còn từ mới trong `learnLessons`.

### D. Thanh menu tiếng Nhật

- `nav` của ja: `['today','review','learn','cards','kanji','grammar','stats']` (bỏ `radicals` và `listen`).
- Thêm `JA_REDIRECTS = { radicals: 'kanji:radicals', listen: 'grammar:listen' }` trong `router.js`.
- Nhãn mới: `kanjiNav: 'Chữ'`, `navGrammar: 'Ngữ pháp & Nghe'`, kèm các nhãn khác nếu cần.
- Dock trên điện thoại cũng đổi theo.


### E. Trang Học của tiếng Nhật giống tiếng Trung (`designs/trang-hoc-web.png`, chỉ ja)

Thay `#l-ja-wrap` (chip chọn bài, ô số từ, nút Bắt đầu) bằng bố cục của zh (`renderZh`). Chỉ khác nội dung:

1. **Hàng thẻ cấp**: N5 (Minna 1–24), N4 (Minna 25–50), N3, N2, lấy từ `vocab.groups` của ja.
2. **Thẻ "Bài đang học"**:
   - Có 3 trạng thái như zh, thanh tiến độ tính theo nhóm và hàng chữ của các từ trong nhóm.
   - Các ô phần: **Từ vựng**, **Ngữ pháp** (mở `#grammar` ở bài đó) và **Nghe**. Ô Nghe chỉ hiện ở N5 và mở thẻ Nghe JLPT.
   - Tên bài: "Bài 12". Dòng phụ là mẫu ngữ pháp đầu bài, như phần C.2.
3. **Cột phải**:
   - **Hộp Bài 0 "Hiragana & Katakana"**: hiện khi chưa đủ `jaKanaDone` và chưa `jaKanaSkipped`. Có 2 nút "Học bảng chữ" (`#kanji/kana`) và "Tôi biết rồi, ẩn đi" (đặt `jaKanaSkipped`).
   - **Luyện thêm**: Lật thẻ, Kiểm tra, Danh sách từ. Đây là các công cụ `cards` / `quiz` / `list` có sẵn, mở trong trang Học như zh.
4. **Dải bài lướt ngang**:
   - Có nút ‹ ›, "Bài N / tổng" và hàng chấm, tự cuộn tới bài đang học. Bấm thẻ thì chọn bài: đặt `jaCurrent` và thêm vào `learnLessons`.
   - Ở N5, **thẻ đầu tiên là Bài 0 Kana**, có nhãn "Xong" khi đủ `jaKanaDone`. Bấm thì mở `#kanji/kana`.
5. Nút chính của thẻ Bài đang học mở phiên **`guided`** (phần F) cho bài đó.
6. Tiến độ cũ được giữ: `learnLessons` cũ vẫn là danh sách bài đã chọn. Lần đầu mở trang mới, `jaCurrent` là bài đầu tiên còn từ mới trong danh sách đó.

### F. Màn học từ mới của tiếng Nhật (`designs/man-hoc-tu-moi-web.png`, màn hẹp theo `man-hoc-tu-moi-dien-thoai.png`, chỉ ja)

Dùng phiên `guided` của zh (`session.js`: khung chung, thanh tiến độ 4 đoạn, dòng bước, 2 cột, thanh nút cố định, phím tắt) với nội dung tiếng Nhật:

1. **Làm quen**
   - **Cột trái**:
     - Từ (`w.kanji`, hoặc kana nếu từ không có kanji).
     - Cách đọc kana to. Bên cạnh có romaji nhỏ (dùng `wanakana.toRomaji`, đã có trong `vendor/`).
     - Âm Hán Việt của các kanji trong từ (`KANJI[ch].hv`), nghĩa, nút 🔊 và nút Nghe chậm (giọng `ja-JP`, có `speak(word, { slow })` từ 011).
     - Tự đọc 1 lần khi đổi từ.
   - **Cột phải**:
     - Ô **Từng chữ**: mỗi kanji gồm chữ, Hán Việt, nghĩa, âm On / Kun (`KANJI[ch].on/kun`) và cách nhớ ngắn (`KANJI[ch].s`, cắt khoảng 120 ký tự).
     - Ô **Câu ví dụ**: ẩn, vì ja chưa có `w.ex`. Code để sẵn, sau này nạp `ZH_EXAMPLES` kiểu ja (`JA_EXAMPLES`) thì tự hiện.
     - Hàng **Nhóm này**. Nút **Từ trước**.
2. **Viết** (chỉ khi từ có kanji và `zhWriteStep !== false`)
   - Không dùng `hanziWriter`, vì thứ tự nét Nhật có thể khác Trung.
   - Dùng nét của `KANJI[ch].p` (path SVG kiểu KanjiVG, khung 109×109):
     - Nút **"Xem mẫu"** cho chạy từng nét bằng `stroke-dasharray`, kèm số thứ tự nét.
     - Ô 米 cho người học **viết theo bằng tay** trên `<canvas>`, với chữ mẫu mờ ở dưới.
     - Đếm "Nét a / b" theo số lần nhấc bút.
     - Nút **"Xong"** sáng khi số nét đã viết ≥ số nét mẫu. Có nút "Viết lại" và "Bỏ qua".
   - Không chấm tự động. Đây là luyện tay theo mẫu.
   - Từ chỉ có kana thì bỏ bước Viết.
3. **Kiểm tra**: 3 kiểu câu như zh.
   - `choice`: thấy từ, chọn nghĩa.
   - `reverse`: thấy nghĩa, chọn từ.
   - `type`: thấy nghĩa, gõ cách đọc bằng romaji và tự đổi sang kana bằng `kana.bind` có sẵn. Chấm theo `readingsOf(word)` như `quiz.js` của ja.
   - Câu sai được hỏi lại 1 lần ở cuối nhóm, phản hồi hiện ở thanh dưới.
4. **Xong nhóm**: giống zh (🎉, số đúng, nút học nhóm tiếp hoặc về trang Học). Chấm FSRS tự động bằng `learnflow.firstGrade` như zh.
5. **Nhớ phiên dở**: `guidedState` của ja lưu bằng một khoá riêng trong kho ja. Bỏ điều kiện `lang === 'zh'` ở chỗ khôi phục phiên (khoảng dòng 127), nhánh zh giữ nguyên.
6. **Từ khó**: `answerGuided` gọi `recordMistake` cho ja như zh.
7. Không tạo thẻ ôn kanji tự động (`zhAutoChars`) ở ja. Kanji vẫn ôn ở trang Chữ như hiện nay.

### G. Tuỳ chọn của tiếng Nhật (`designs/tuy-chon-hoc.png`, chỉ ja)

Bảng 4 câu giống zh, dùng `optionsPreview`, và lưu vào kho ja (các khoá giống zh: `newPerDay`, `zhChunk`, `zhQuizMode`, `zhWriteStep`; đây là kho riêng của ja nên không ảnh hưởng zh):

1. Mỗi ngày học bao nhiêu: Ít / Vừa / Nhiều = 5 / 10 / 20 từ.
2. Mỗi lần học mấy từ: 3 / 5 / 8.
3. Kiểm tra: Dễ (chỉ bấm chọn) / Vừa (chọn + tự gõ) / Khó (chỉ tự gõ cách đọc, gõ romaji thì tự ra kana).
4. Luyện viết kanji: bật / tắt.

Ô ví dụ "Bạn sẽ học thế này" dùng một từ tiếng Nhật, ví dụ 先生. Mặc định cho người mới là `zhQuizMode: 'choice'`. Với người dùng cũ thì giữ `newPerDay` đang có.

## Kịch bản người dùng

### Câu chuyện 1: Người mới học bảng chữ (P1)
Người học mở Chữ → Hiragana · Katakana. Họ xem bảng âm cơ bản, bấm từng chữ để nghe, xem âm có dấu và âm ghép, rồi làm "Luyện nhận mặt chữ" và đạt 9/10. Thẻ Hiragana có dấu ✓.

### Câu chuyện 2: Hôm nay biết làm gì (P1)
Người học mở trang Hôm nay của tiếng Nhật và thấy vòng tròn 2 màu, bài đang học, chặng đường các bài, cùng các từ hay sai, giống bên tiếng Trung.

### Câu chuyện 3: Ít trang hơn (P2)
Thanh menu tiếng Nhật còn 7 mục. Kanji, Kana và Bộ thủ nằm chung trang "Chữ"; Ngữ pháp và Nghe nằm chung một trang.

## Yêu cầu chức năng

- **FR-001**: nạp `data/kana-ja.js` và `js/views/kana.js`. Viết hàm thuần `Minna.core.kana` (file `js/core/kana.js`) gồm `cellsOf(scope)`, `makeQuiz(scope, script, n, rand)` và `distractors(cell, pool, k)` để test được.
- **FR-002**: trang Chữ của ja có 3 thẻ theo phần A. Thẻ Kana đủ 6 khối và bài luyện.
- **FR-003**: trang Học ja theo phần E, gồm hộp và thẻ Bài 0 Kana.
- **FR-004**: trang Ngữ pháp & Nghe của ja theo phần B. Thẻ Nghe chính là Luyện nghe JLPT cũ.
- **FR-005**: trang Hôm nay của ja theo phần C. `learnflow` có khoá theo thứ tiếng. `recordMistake` chạy cho ja.
- **FR-006**: thanh menu, chuyển hướng và nhãn theo phần D.
- **FR-008**: phiên `guided` cho ja theo phần F, gồm Làm quen, Viết theo nét `KANJI.p`, Kiểm tra (gõ romaji ra kana) và Xong nhóm.
- **FR-009**: Tuỳ chọn 4 câu cho ja theo phần G. Bỏ các điều khiển cũ `#l-chips`, `#l-np`, `#l-go`; ở ja, chọn bài bằng dải bài.
- **FR-007**: chế độ zh không đổi gì (xem "Nguyên tắc số 1").

## Tiêu chí thành công

- **SC-001**: test kiểm tra `KANA_JA`:
  - 46 ô cơ bản, 25 ô có dấu, 33 ô ghép.
  - Romaji không trùng trong phạm vi Cơ bản. Ngoại lệ: じ/ぢ (ji) và ず/づ (zu) trùng ở phạm vi Có dấu.
  - Mỗi ô có đủ Hiragana và Katakana.
- **SC-002**: test `makeQuiz` cho đúng 10 câu, mỗi câu 4 lựa chọn khác nhau, có đúng 1 đáp án đúng. Hai chữ trùng romaji (じ/ぢ, ず/づ) không bao giờ cùng xuất hiện trong một câu.
- **SC-003**: test `learnflow.currentLesson()`:
  - Trong kho ja: dùng `learnLessons`, `jaCurrent`.
  - Trong kho zh: kết quả y hệt trước khi sửa (test cũ của zh vẫn qua).
- **SC-004**: test ja: trả lời sai một từ đã học trong phiên `review` thì `mistakes` có từ đó, tức Từ khó chạy cho ja.
- **SC-005**: `node tests/core.test.js` qua hết, gồm cả mọi test cũ.
- **SC-006**: mở file:// ở chế độ ja thì kiểm tra được:
  - Menu còn 7 mục.
  - Trang Chữ có 3 thẻ, bảng Kana đúng, bấm vào chữ thì đọc.
  - Ngữ pháp & Nghe có 2 thẻ.
  - Hôm nay giống bố cục zh.
  - Console sạch.
- **SC-008**: test `learnflow.nextChunk` ở kho ja trả về từ của `jaCurrent`. Test `optionsPreview` với từ tiếng Nhật.
- **SC-009**: mở file:// ở ja và học trọn 1 nhóm Bài 1: Làm quen → Viết (bỏ qua nếu từ chỉ có kana) → Kiểm tra → Xong nhóm. Thẻ ôn được tạo, Hôm nay cập nhật vòng tròn.
- **SC-007**: mở file:// ở chế độ zh và đi qua Hôm nay, Học, Chữ Hán, Ngữ pháp & Nghe. Mọi thứ phải giống trước 014: chụp ảnh trước và sau để so.

## Làm rõ (đã tự quyết, chủ dự án có thể đổi)

1. Chưa có phần luyện viết Kana theo nét, vì chưa có dữ liệu nét cho Kana. Để task sau.
2. Bước Viết của tiếng Nhật là viết theo mẫu, không chấm tự động như `hanziWriter` của zh. Lý do: chưa có dữ liệu chấm nét cho kanji Nhật.
5. Tiếng Nhật chưa có câu ví dụ cho từng từ nên ô Câu ví dụ ẩn (đề xuất soạn ở task 015).
3. Ngữ pháp tiếng Nhật chưa có 3 dạng câu, lỗi hay gặp và bài xếp chữ. Các khối này ẩn cho tới khi soạn dữ liệu (đề xuất task 015).
4. Âm thanh tiếng Nhật dùng giọng trình duyệt (`ja-JP`), vì app chưa có file ghi âm tiếng Nhật.
