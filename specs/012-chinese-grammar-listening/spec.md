# Đặc tả: Ngữ pháp chi tiết theo bài và Nghe hội thoại (tiếng Trung)

**Nhánh tính năng**: `012-chinese-grammar-listening` (làm trên nhánh git `001-chinese-language` như các spec trước)
**Ngày tạo**: 2026-12-08
**Trạng thái**: Chủ dự án đã duyệt bản vẽ
**Yêu cầu gốc**: Chủ dự án muốn trang Ngữ pháp chi tiết hơn và học theo từng bài. Phần Nghe thì luyện theo từng bài, kiểu nghe người ta giao tiếp. Chủ dự án đã chốt các điểm sau:

- **Ngữ pháp**:
  - Cột trái là danh sách bài, bấm vào bài thì thấy các mẫu của bài đó.
  - Mỗi mẫu có đủ: công thức tô màu, 3 dạng câu, giải thích, 3 ví dụ có nút nghe, lỗi hay gặp và một bài luyện xếp chữ nhỏ.
- **Nghe**:
  - Mỗi bài HSK 1 có một đoạn hội thoại ngắn giữa 2 người, học qua 3 bước: Nghe hiểu → Nghe và đọc → Nghe điền từ.
  - Không dùng micro. Chủ dự án đã bỏ phần nói nhại theo.
  - **Bỏ hẳn các bài nghe cũ** (Phần 1 chọn theo tranh, Phần 2 chọn đáp án, dữ liệu `LISTEN_ZH`).
- **Âm thanh**:
  - Từ đơn dùng file ghi âm giọng người thật đã tải về (`audio/zh`).
  - Cả câu và cả đoạn đọc bằng giọng tiếng Trung của trình duyệt. Chủ dự án đồng ý cách này và chưa cần tạo file âm thanh cho câu.

**Bản vẽ đã duyệt** (thư mục `designs/` cạnh file này; số liệu và tên mẫu trong ảnh chỉ là minh hoạ):

| Ảnh | Nội dung |
|---|---|
| `designs/ngu-phap-web.png` | Trang Ngữ pháp (bản web) |
| `designs/nghe-hoi-thoai-web.png` | Trang Nghe hội thoại, 3 bước (bản web) |

**Liên quan**: 010 và 011 đã làm xong (011: 21/21 việc, các commit 6580611 → adf528b). Không sửa code của 010 và 011, trừ chỗ spec này nói rõ.

- Chỉ đổi chế độ tiếng Trung (zh); trang Ngữ pháp và Luyện nghe JLPT của tiếng Nhật phải giữ nguyên.
- Không đổi `SCHEMA_VERSION` (vẫn là 7).

**Dữ liệu đã soạn xong, chỉ cần nạp, không viết lại**:
- `data/grammar-zh-detail.js` → `window.GRAMMAR_ZH_DETAIL`: phần chi tiết cho đủ 66 mẫu (HSK 1: 31, HSK 2: 15, HSK 3: 20). Khoá là id của `Minna.core.grammar`, ví dụ `g:hsk1-3:1`.
- `data/dialogs-zh-hsk1.js` → `window.ZH_DIALOGS`: 15 đoạn hội thoại cho bài 1001–1015 (88 câu, 30 câu hỏi Nghe hiểu, 88 chỗ trống).

## Hiện trạng (kiểm tra trong code)

- **`js/views/grammar.js`**
  - Ở zh, trang có 2 thẻ `#g-tabs` (Ngữ pháp / Nghe).
  - Thẻ Nghe chuyển `#li-inner` vào `#g-listen-host` rồi gọi `Minna.views.listen.render()`.
  - Thẻ Ngữ pháp hiện các nút bộ `#g-set` (hsk1/hsk2/hsk3), các chip nhóm `#g-chips` và danh sách mẫu `#g-list`. Mỗi mẫu bấm vào thì mở ra cách ghép và ví dụ.
  - Có nút đánh dấu đã thuộc (`progress.setGrammarKnown`) và bài kiểm tra nhóm `startQuiz()` vẽ vào `#g-run`.
  - Khi mở trang mà không chọn tay, trang tự chọn nhóm theo `learnflow.currentLesson()`.
- **`js/core/grammar.js`**
  - Dựng các mẫu `{ id, group, pattern, meaning, form, note, examples }` từ `GRAMMAR_ZH_HSK1/2/3`.
  - id có dạng `g:hsk{cấp}-{bài}:{thứ tự trong bài}`.
- **`data/grammar-zh.js`**: mỗi mẫu chỉ có `l, p, m, f, n` và 2–3 ví dụ `[câu, pinyin, nghĩa]`.
- **`js/views/listen.js`**
  - Dùng chung cho 2 thứ tiếng.
  - Ở zh, trang đọc `window.LISTEN_ZH` (`data/listening-zh.js`, Phần 1 / Phần 2, 143 dòng) và vẽ tranh bằng `Minna.ui.listenScenes`.
  - Kết quả lưu qua `progress.recordListen(id, correct)` vào `state.listen`.
- **`js/ui/components.js` `speak(word, { slow })`**
  - Ưu tiên file người thật: `audio/zh/hsk/cmn-<từ>.mp3` nếu `AUDIO_ZH.words[từ]`, hoặc âm tiết khi là 1 chữ.
  - Không có file thì dùng giọng trình duyệt (`rate` 0.9, chậm 0.6).
  - Có 7.006 file từ và 459 file âm tiết. Không có file nào cho cả câu.
- **`router.js`**: ở zh, `#listen` chuyển sang `grammar:listen`.
- **`js/views/learn.js` (từ 011)**:
  - Thẻ "Bài đang học" có ô phần Nghe `data-open-listen="hsk{cấp}"` cho HSK 1–3 (khoảng dòng 104).
  - Bấm ô này thì đặt `_gramTab: 'listen'` rồi `router.go('grammar')`. Nhưng `grammar.js` không đọc `_gramTab`, nên trang mở ra ở thẻ Ngữ pháp chứ không phải thẻ Nghe.

## Thiết kế

### A. Trang Ngữ pháp (`designs/ngu-phap-web.png`, chỉ zh)

Bố cục 2 cột (cột trái khoảng 300px). Trên màn hẹp dưới 900px thì xếp 1 cột: danh sách bài biến thành một hàng chip lướt ngang ở trên.

1. **Thanh trên**: giữ 2 thẻ Ngữ pháp / Nghe. Bên dưới là các thẻ cấp có số mẫu: "HSK 1 · 31 mẫu", "HSK 2 · 15", "HSK 3 · 20". Các thẻ này thay cho `#g-set` ở zh.
2. **Cột trái, "Các bài HSK n"**
   - Mỗi bài là một dòng: tên bài (`lessonLabel`, ví dụ "Bài 3 · 你叫什么名字") và dòng nhỏ "k mẫu · đã thuộc j".
   - Bài đang chọn thì mở ra danh sách mẫu của bài, mỗi mẫu một dòng. Mẫu đã thuộc có chấm xanh, mẫu đang xem được tô nền.
   - Bấm một bài thì mở bài đó và chọn mẫu đầu tiên chưa thuộc (thuộc hết thì chọn mẫu đầu).
   - Có nút nhỏ "Kiểm tra bài này" để chạy bài kiểm tra nhóm `startQuiz()` có sẵn. Giữ nguyên bài kiểm tra cũ.
3. **Cột phải: thẻ mẫu**, từ trên xuống:
   - **Đầu thẻ**:
     - Dòng nhỏ "Bài 3 · Mẫu 2/3".
     - Tên mẫu (`pattern`) to, nghĩa (`meaning`) ở dưới.
     - Nút "✓ Đánh dấu đã thuộc" bên phải. Nút bật/tắt bằng `setGrammarKnown`; khi đã thuộc thì đổi thành "Đã thuộc".
   - **Công thức**:
     - Các ô theo `detail.f`, mỗi ô có nhãn và ví dụ nhỏ. Ô nối nhau bằng dấu "+".
     - Màu theo vai: `s` xanh dương nhạt, `k` đỏ nhạt (màu chính của theme), `o` vàng nhạt.
     - Không có `detail` thì hiện chuỗi `form` như cũ.
   - **3 dạng câu**:
     - Ba ô ngang: Khẳng định / Phủ định / Câu hỏi, lấy từ `detail.forms`. Dạng nào là `null` thì ẩn ô đó.
     - Mỗi ô ghi câu tiếng Trung (tô đỏ các từ trong `detail.kw`) và nghĩa nhỏ.
     - Bấm vào ô thì đọc câu.
   - **Giải thích**: hiện `note`.
   - **Ví dụ (bấm để nghe)**:
     - Lấy `examples`. Nếu có `detail.fix = [i, ex]` thì thay ví dụ thứ i, rồi nối thêm `detail.x`, để đủ 3 ví dụ.
     - Mỗi ví dụ có nút ▶, câu (tô đỏ từ khoá), pinyin và nghĩa.
     - Bấm ▶ hoặc bấm câu thì đọc cả câu. Có nút 🐢 đọc chậm.
   - **Lỗi hay gặp**: mỗi mục `detail.err` là 1 dòng gồm "✗ câu sai" (gạch ngang, màu đỏ), "✓ câu đúng" (màu xanh) và lý do nhỏ ở dưới.
   - **Luyện nhanh: xếp thành câu đúng** (dữ liệu `detail.ord[0]`):
     - Hiện nghĩa tiếng Việt, một hàng ô trống để xếp câu, và các ô chữ đã xáo.
     - Bấm ô chữ thì ô đó chuyển lên hàng trả lời; bấm ô trên hàng trả lời thì trả về.
     - Nút "Kiểm tra":
       - Đúng khi thứ tự ô ghép lại bằng `tiles.join('')`, hoặc bằng một câu trong danh sách câu đúng khác (bỏ dấu câu khi so).
       - Đúng: viền xanh, hiện câu đúng có dấu câu và đọc câu.
       - Sai: viền đỏ, hiện câu đúng, có nút "Làm lại".
     - Nếu `ord` có nhiều hơn 1 câu thì có nút "Câu khác".
     - Kết quả luyện không lưu.
   - **Chân thẻ**: "← Mẫu trước: …" và "Mẫu sau: … →". Đi qua được giữa các bài trong cùng cấp.
4. **Giữ nguyên**: config `grammarSet`, `grammarGroup`, `_gramManual`, việc tự chọn bài theo `currentLesson()`, và route `#grammar/<số bài>`. Thêm config `grammarItem` (id mẫu đang xem) để mở lại đúng mẫu.

### B. Trang Nghe hội thoại (`designs/nghe-hoi-thoai-web.png`, chỉ zh)

Thẻ Nghe trong trang Ngữ pháp. Bố cục 2 cột như trang Ngữ pháp; màn hẹp thì xếp 1 cột.

1. **Cột trái**: danh sách bài có hội thoại (bài 1001–1015).
   - Mỗi dòng: "Bài N", tên bài tiếng Trung, tình huống `t`, "k câu". Bài xong cả 3 bước thì có ✓.
   - Bài mặc định là bài đang học theo `learnflow.currentLesson()` nếu bài đó có hội thoại; không thì lấy bài 1001.
   - Dưới danh sách có dòng nhỏ: "HSK 2 trở lên: sắp có".
2. **Đầu cột phải**:
   - Dòng "Bài 3 · {t}".
   - Dòng "Hội thoại giữa An (A) và Lý Nguyệt (B)", lấy từ `r`. Vai không có chữ Hán thì chỉ ghi tên tiếng Việt.
   - Mô tả `s`.
   - 3 thẻ bước có số 1 2 3 và tên bước. Bước đã xong có ✓.
3. **Bước 1, Nghe hiểu**:
   - Nút ▶ to "Nghe cả đoạn" đọc lần lượt từng câu, vai A và vai B khác giọng. Thay cho thanh thời gian, hiện "Câu x / n" khi đang đọc. Có nút 🐢 Chậm.
   - Chưa hiện lời thoại. Có dòng "Nghe tối đa 3 lần rồi mới xem lời thoại." và đếm "Đã nghe a/3".
   - Hiện 2 câu hỏi `q`, mỗi câu 3 lựa chọn đã xáo (trong dữ liệu, đáp án đúng luôn đứng đầu). Chọn xong thì đúng tô xanh, sai tô đỏ và chỉ ra đáp án đúng.
   - Trả lời xong cả 2 câu thì bước 1 xong. Hiện "Đúng x/2" và nút "Sang bước 2".
4. **Bước 2, Nghe và đọc**:
   - Hiện toàn bộ lời thoại. Mỗi câu có nhãn vai A/B (2 màu), chữ Hán, pinyin, nghĩa và nút ▶ để nghe riêng câu đó.
   - Nút "▶ Nghe cả bài": đọc hết từ đầu, câu đang đọc được tô sáng và tự cuộn tới.
   - 2 công tắc "Ẩn pinyin" và "Ẩn nghĩa". Lưu vào config `zhListenHidePy` và `zhListenHideVi`.
   - **Bấm vào một từ** trong câu tiếng Trung:
     - Mở ô nhỏ cạnh từ, gồm chữ, pinyin, nghĩa và nút 🔊. Đồng thời phát từ bằng `speak({ kanji: từ })`, tức giọng người thật nếu có file.
     - Từ thuộc `n` (tên riêng) thì ghi "tên riêng" và đọc bằng giọng trình duyệt.
     - Không tìm thấy trong từ điển thì lấy nghĩa từng chữ từ `HANZI_ZH`.
   - Bước 2 xong khi đã nghe hết cả bài 1 lần, hoặc bấm nút "Xong bước này".
5. **Bước 3, Nghe điền từ** (mỗi câu của hội thoại là một câu hỏi, theo `fill`):
   - **Cột trái** của bước là lời thoại thu gọn:
     - Câu đã làm hiện chữ, có ✓ hoặc ✗.
     - Câu đang làm ghi "Câu k · đang làm".
     - Câu chưa làm ghi "Câu chưa làm" và không hiện chữ, để không lộ đáp án.
   - **Ô bài tập**:
     - Ghi "Nghe điền từ · câu k/n", kèm nút "▶ Nghe câu" và "🐢 Chậm".
     - Câu hiện với chỗ trống thay cho từ đáp án.
     - 4 ô từ đã xáo (đáp án và 3 từ nhiễu). Chọn một ô rồi bấm "Kiểm tra".
   - **Khi đúng**: chỗ trống điền từ màu xanh, hiện pinyin và nghĩa của câu.
   - **Khi sai**: app đọc lại câu, tô đỏ ô đã chọn và hiện đáp án đúng.
   - Sau khi trả lời, bấm vào từ đáp án thì nghe giọng người thật đọc riêng từ đó (`speak`).
   - Mẹo dưới ô bài tập: "Chưa nghe rõ thì bấm Chậm hoặc nghe lại bao nhiêu lần cũng được. Trả lời xong, bấm vào từ đáp án để nghe giọng người thật đọc riêng từ đó."
   - Hết câu cuối thì hiện "Đúng x/n", nút "Làm lại" và "Bài sau →". Bước 3 xong khi làm hết các câu.
6. **Lưu tiến độ**: dùng `progress.recordListen(id, ok)` có sẵn, không đổi schema.
   - id là `zhd:<bài>:<bước>`, ví dụ `zhd:1003:2`.
   - `ok` bằng true khi bước 1 đúng 2/2, bước 2 luôn true, bước 3 đúng hết.
   - Một bước coi là xong khi `listenResult(id)` khác null. Bài có ✓ khi cả 3 bước đã xong.
7. **Giọng đọc câu**:
   - Lấy giọng zh từ `speechSynthesis.getVoices()` (lang bắt đầu bằng `zh`, ưu tiên `zh-CN`).
   - Vai A dùng giọng thứ nhất. Vai B dùng giọng thứ hai nếu có; nếu không thì dùng cùng giọng với `pitch` 1.3 (vai A `pitch` 0.95).
   - Tốc độ `rate` 0.9, chậm 0.6. Giữa 2 câu nghỉ 350ms.
   - Đổi bước, đổi bài, rời trang hay bấm nút khác thì dừng đọc ngay.
   - Không có `speechSynthesis` thì ẩn các nút nghe câu và hiện dòng "Trình duyệt này không đọc được câu".
8. **Bỏ bài nghe cũ của zh**:
   - Gỡ thẻ `<script src="data/listening-zh.js">` khỏi `index.html` và xoá file `data/listening-zh.js`.
   - Gỡ các nhánh zh trong `js/views/listen.js` (`MONDAI.p1/p2`, `LISTEN_ZH`) để file chỉ còn tiếng Nhật.
   - Các mục cũ của zh trong `state.listen` cứ để nguyên, không xoá dữ liệu.

### Dữ liệu

- **`data/grammar-zh-detail.js`** (`window.GRAMMAR_ZH_DETAIL[id]`):
  - `f`: `[[nhãn, vai 's'|'k'|'o', ví dụ ngắn], ...]`
  - `kw`: `[từ khoá, ...]`
  - `forms`: `[khẳng định, phủ định, câu hỏi]`, mỗi dạng là `[câu, nghĩa]` hoặc `null`.
  - `x?`: `[[câu, pinyin, nghĩa]]`
  - `fix?`: `[vị trí, [câu, pinyin, nghĩa]]`. Chỉ có 2 mẫu dùng: `g:hsk2-1:0` và `g:hsk3-10:0`, vì ví dụ cũ không có từ khoá của mẫu.
  - `err`: `[[sai, đúng, lý do], ...]`
  - `ord`: `[[nghĩa, câu đúng, [ô chữ theo đúng thứ tự], [câu đúng khác]?], ...]`
- **`data/dialogs-zh-hsk1.js`** (`window.ZH_DIALOGS[1001..1015]`):
  - `t` (tình huống), `s` (mô tả)
  - `r` `{ A: [chữ Hán tên, tên tiếng Việt], B: [...] }`
  - `n` (tên riêng)
  - `lines` `[[vai, câu, pinyin, nghĩa], ...]`
  - `q` `[[câu hỏi, [đúng, sai, sai]], ...]`
  - `fill` `[[số câu, từ đáp án, [3 từ nhiễu]], ...]`
  - Mỗi câu có đúng 1 chỗ trống, và từ đáp án chỉ xuất hiện 1 lần trong câu đó.
- **Âm thanh của từ đáp án**: 68/83 từ đáp án có file giọng người thật. 15 từ còn lại không có file (ví dụ 你好, 李月, 不客气, 什么时候), `speak()` tự dùng giọng trình duyệt.
- **Tách từ để bấm**: viết hàm thuần `Minna.core.zhseg.segment(text, dict, names)`, nằm trong file mới `js/core/zhseg.js`.
  - Hàm tách câu thành mảng `{ t, kind: 'word'|'name'|'char'|'punct' }`.
  - Cách tách: so khớp dài nhất trước (tối đa 4 chữ), ưu tiên tên riêng trước rồi tới từ điển.
  - Từ điển là `Set` chữ Hán của mọi từ zh trong `Minna.core.vocab.all`, cộng các khoá của `AUDIO_ZH.words`.

## Kịch bản người dùng

### Câu chuyện 1: Học ngữ pháp của bài đang học (P1)
Người học mở Ngữ pháp và thấy ngay bài đang học ở cột trái, với mẫu đầu tiên chưa thuộc đang mở bên phải. Họ đọc công thức tô màu, xem 3 dạng câu, nghe ví dụ, đọc lỗi hay gặp, xếp thử một câu rồi bấm "Đánh dấu đã thuộc". Chấm xanh hiện ngay ở cột trái.

### Câu chuyện 2: Luyện nghe hội thoại của bài (P1)
Người học mở thẻ Nghe, chọn Bài 3 và nghe cả đoạn mà chưa thấy chữ, rồi trả lời 2 câu hỏi. Sang bước 2, họ đọc lời thoại, bấm từ lạ để xem nghĩa và nghe giọng thật. Bước 3 họ nghe từng câu để chọn từ còn thiếu. Xong 3 bước thì bài có ✓.

### Câu chuyện 3: Không còn bài nghe cũ (P2)
Trong chế độ tiếng Trung không còn chỗ nào hiện bài nghe "Phần 1 / Phần 2" cũ. Trang Luyện nghe JLPT của tiếng Nhật vẫn chạy như trước.

## Yêu cầu chức năng

- **FR-001**: nạp `data/grammar-zh-detail.js` sau `data/grammar-zh.js`, và nạp `data/dialogs-zh-hsk1.js`. Thêm `detail` vào mỗi mẫu trong `js/core/grammar.js` (`item.detail = GRAMMAR_ZH_DETAIL[id] || null`). Thêm hàm `examplesOf(item)` để áp `fix` và nối `x`.
- **FR-002**: viết `js/core/zhseg.js` (thuần, không đụng DOM) với hàm `segment`, kèm `checkOrder(tiles, ord)` dùng cho bài xếp chữ.
- **FR-003**: trang Ngữ pháp zh theo phần A, gồm thẻ cấp, cột bài, thẻ mẫu có đủ 6 khối và nút Mẫu trước / Mẫu sau. Giữ bài kiểm tra nhóm cũ.
- **FR-004**: file mới `js/views/listen-zh.js` (`Minna.views.listenZh`) vẽ trang Nghe theo phần B. `grammar.js` gọi file này khi ở thẻ Nghe (zh).
- **FR-005**: đọc câu bằng giọng trình duyệt theo vai, theo B.7. Từ đơn dùng `speak()` để ưu tiên file người thật.
- **FR-006**: lưu tiến độ Nghe bằng `recordListen` theo B.6. Bài có ✓ ở cột trái.
- **FR-007**: bỏ dữ liệu và giao diện nghe cũ của zh theo B.8. Tiếng Nhật không đổi.
- **FR-008**: bàn phím:
  - Trang Ngữ pháp: ← → để đổi mẫu.
  - Trang Nghe: Space để nghe hoặc dừng, phím 1–4 để chọn đáp án, Enter để kiểm tra.
- **FR-010**: ô Nghe trên trang Học mở đúng thẻ Nghe.
  - Ô này đặt `zhListenLesson` bằng bài đang học rồi `router.go('grammar', 'listen')` (hoặc `#grammar/listen`). Bỏ `_gramTab`.
  - Ô chỉ hiện khi bài có hội thoại (HSK 1). Bài ở HSK 2–3 thì ẩn ô.
- **FR-009**: màn hẹp (dưới 900px) xếp 1 cột, các ô bấm cao ít nhất 40px.

## Tiêu chí thành công

- **SC-001**: test kiểm tra mọi id trong `Minna.core.grammar.all` (zh) đều có `detail`. Mọi `detail` phải có `f`, `forms`, ít nhất 1 `err` và ít nhất 1 `ord`.
- **SC-002**: test kiểm tra mỗi mẫu có `examplesOf(item).length >= 3`.
- **SC-003**: test kiểm tra với mọi `ord`, `tiles.join('')` bằng câu đúng đã bỏ dấu câu, và `checkOrder` nhận đúng thứ tự gốc cùng các câu đúng khác.
- **SC-004**: test kiểm tra `ZH_DIALOGS` có đủ 1001–1015. Mỗi bài có 4–8 câu, 2 câu hỏi `q` (mỗi câu 3 lựa chọn), số `fill` bằng số câu. Từ đáp án xuất hiện đúng 1 lần trong câu của nó và không trùng từ nhiễu.
- **SC-005**: test `segment('我叫李月。你是中国人吗？', dict, ['李月'])` với `dict` chứa 我, 叫, 你, 是, 中国, 人, 吗 thì cho kết quả `我 / 叫 / 李月 (name) / 。 / 你 / 是 / 中国 / 人 / 吗 / ？`. Có thể thêm test riêng: khi `dict` có 中国人 thì 中国人 được giữ thành 1 từ (khớp dài nhất).
- **SC-006**: chạy `node tests/core.test.js` thì mọi test cũ và test mới đều qua.
- **SC-007**: mở `index.html` bằng file:// ở chế độ zh thì trang Ngữ pháp và trang Nghe khớp bản vẽ, và trong Console không có lỗi. Ở chế độ tiếng Nhật, trang Ngữ pháp và trang Luyện nghe JLPT vẫn như cũ.
- **SC-008**: tìm `LISTEN_ZH` và `listening-zh` trong `index.html` và `js/` thì không còn kết quả.

## Làm rõ (đã tự quyết, chủ dự án có thể đổi)

1. Bài luyện xếp chữ không lưu kết quả và không tính vào "đã thuộc". Đánh dấu đã thuộc vẫn do người học tự bấm.
2. Bước 1 của Nghe không khoá sau 3 lần nghe. Con số 3 chỉ là lời khuyên, nghe thêm vẫn được.
3. Nghe chỉ có HSK 1 (15 bài). Các cấp sau ghi "sắp có".
4. Mẫu "叫 + tên" trong ảnh chỉ là minh hoạ. Danh sách mẫu vẫn giữ đúng 66 mẫu trong `data/grammar-zh.js`.
