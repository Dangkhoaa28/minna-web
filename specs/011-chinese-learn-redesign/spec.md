# Đặc tả: Làm lại trang Học, màn học từ mới và Tuỳ chọn (tiếng Trung)

**Nhánh tính năng**: `011-chinese-learn-redesign` (làm trên nhánh git `001-chinese-language` như các spec trước)
**Ngày tạo**: 2026-12-08
**Trạng thái**: Chủ dự án đã duyệt bản vẽ
**Yêu cầu gốc**: Chủ dự án thấy trang Học, các màn học từ mới và mục Tuỳ chọn khó dùng với người mới, nên muốn làm lại cho đơn giản và thân thiện. Chủ dự án đã chốt các điểm sau:

- **Trang Học**:
  - Chọn cấp bằng các thẻ HSK.
  - Thẻ "Bài đang học" tính theo nhóm, không ghi số từ, và chỉ có 1 nút chính.
  - Cột phải gồm hộp Bài 0 và mục Luyện thêm.
  - Các bài nằm trên **một dải thẻ lướt ngang**, có nút ‹ › để trượt sang bài bên cạnh. Không bung lưới bài.
  - **Bài 0 luôn là thẻ đầu tiên** của dải, để lỡ ẩn hộp Bài 0 thì vẫn mở lại được.
- **Màn học từ mới**: 3 bước Làm quen → Viết → Kiểm tra, rồi tới màn Xong nhóm. Làm bản web trước, trên màn hẹp thì xếp 1 cột.
- **Tuỳ chọn**: chỉ còn **4 câu hỏi đời thường**, mỗi câu 3 lựa chọn. Dưới mỗi câu có ô "Bạn sẽ học thế này" đổi ngay theo lựa chọn. Bỏ phần "Nâng cao".

**Bản vẽ đã duyệt** (thư mục `designs/` cạnh file này; số liệu trong ảnh chỉ là minh hoạ):

| Ảnh | Nội dung |
|---|---|
| `designs/trang-hoc-web.png` | Trang Học (bản web) |
| `designs/man-hoc-tu-moi-web.png` | 4 màn học, bản web (bản chính) |
| `designs/man-hoc-tu-moi-dien-thoai.png` | 4 màn học trên điện thoại (màn hẹp) |
| `designs/tuy-chon-hoc.png` | Bảng Tuỳ chọn |

**Liên quan**: 010 đã làm xong (commit 42006e9 → 7e1af4e, 60 test qua). 011 làm tiếp trên nền đó; phải giữ nguyên các phần 010 đã thêm:
- `js/views/hardcheck.js` và nhánh `hardcheck` trong `session.js`;
- `recordMistake` / `recordCorrect` trong `answer()` (khoảng dòng 409, 417) và `answerGuided()` (khoảng dòng 516);
- `SCHEMA_VERSION = 7`.

Chỉ đổi chế độ tiếng Trung (zh); tiếng Nhật giữ nguyên. Không đổi thuật toán lịch ôn FSRS.

**Câu ví dụ HSK 1 đã soạn xong**: file `data/examples-zh-hsk1.js` (300 từ, khớp đủ 300 từ của `data/vocab-zh-hsk1.js`). File này đặt `window.ZH_EXAMPLES[chữ Hán] = [câu, pinyin, nghĩa]`. Các cấp khác chưa có câu ví dụ.

## Hiện trạng (kiểm tra trong code)

- **`js/views/learn.js` `renderZh()`**:
  - Thanh trên có 2 ô chọn `#lz-level` và `#lz-lesson`, cùng nút `#lz-cfg-btn` mở `#lz-cfg`.
  - `#lz-cfg` có 5 mục: `zhChunk` (3–8), `zhQuizMode` (mix / choice / type), `newPerDay` (5–50), `zhWriteStep`, `zhAutoChars`.
  - Hộp mời Bài 0 là `#lz-pinyin-card`. Hộp này hiện khi đang ở HSK 1 và chưa có `zhPinyinDone` hay `zhPinyinSkipped`.
  - Thẻ hero ghi "Đã học x / y từ · Đã thuộc z", kèm các nút `#lz-start`, `#lz-start-extra`, `#lz-practice`, `#lz-next-lesson`.
  - Bên dưới là 3 hoặc 4 thẻ "Luyện thêm" dùng emoji.
- **`js/views/session.js`, phiên `guided`**:
  - `renderGuidedSteps()` vẽ dải `steps` daisyUI nhỏ.
  - Bước `intro` gồm chữ, pinyin, nghĩa, nút 🔊, cùng ô chữ Hán `#s-kp` bên dưới.
  - Bước `write` dùng `hanziWriter`.
  - Bước `quiz` có 3 kiểu câu `choice` / `reverse` / `type`, phản hồi bằng `alert`.
  - `finishGuided()` hiện 🎉 và các nút.
- **Dữ liệu từ** (`data/vocab-zh-*.js`): mỗi từ chỉ có `chữ|pinyin|nghĩa`. Câu ví dụ nằm ở file riêng `data/examples-zh-hsk1.js` (mới, chưa được nạp).
  - Âm Hán Việt và nghĩa từng chữ lấy từ `HANZI_ZH[ch].hv` và `.vi`.
  - Tên bài có `vi`, `zh`, `py` trong `ZH_LESSON_TITLES` (`data/lessons-zh.js`).
- **Cấu hình mặc định** (`progress.js`): `newPerDay: 10`, `zhChunk: 5`, `zhWriteStep: true`, `zhQuizMode: 'mix'`, `zhAutoChars: false`.

## Thiết kế

### A. Trang Học (`designs/trang-hoc-web.png`)

Nội dung nằm giữa trang, rộng tối đa khoảng 1120px. Từ trên xuống:

1. **Hàng thẻ cấp** HSK 1, 2, 3, 4, 5, 6, 7–9 (thay cho `#lz-level`).
   - Mỗi thẻ ghi tên cấp, dòng nhỏ "x/y bài" với cấp đang học (hoặc "y bài" với cấp khác), và thanh tiến độ mảnh theo số bài đã xong.
   - Một bài được tính là xong khi `lessonProgress(l).remaining === 0`.
   - Thẻ cấp đang xem có nền màu chính.
   - Bấm một thẻ cấp chỉ đổi dải bài bên dưới để xem cấp đó, không đổi bài đang học.
   - Nút "Tuỳ chọn" (biểu tượng bánh răng SVG) nằm bên phải hàng thẻ.
   - Trên điện thoại hàng thẻ cuộn ngang.
2. **Hai cột** (`lg`: 2/3 và 1/3; điện thoại xếp dọc):
   - **Thẻ "Bài đang học"** ở cột trái:
     - Nhãn "Bài đang học · HSK 1", tiêu đề "Bài 2 · Cảm ơn bạn" (`vi`), dòng chữ Hán `zh` kèm pinyin `py`.
     - **Thanh chia theo nhóm**: số nhóm = ceil(tổng từ / `zhChunk`); nhóm đã xong = floor(đã học / `zhChunk`), hoặc bằng tổng số nhóm khi bài đã xong. Dòng dưới ghi "Xong nhóm a / b" và "Còn n nhóm là xong bài". **Không ghi số từ.**
     - **Hàng chữ Hán các từ của bài**: từ đã học có nền xanh nhạt, từ chưa học màu xám. Di chuột vào thì hiện pinyin và nghĩa (`title`).
     - **3 ô phần của bài**:
       - "Từ vựng" có dấu ✓ khi bài đã xong.
       - "Ngữ pháp bài N · k mẫu câu": chỉ hiện khi có `grammar.byGroup['hsk{lv}-{num}']`, bấm vào thì mở trang Ngữ pháp đúng bài.
       - "Nghe": chỉ hiện khi cấp đó có bài nghe (HSK 1–3), bấm vào thì mở tab Nghe của cấp.
       - Ô nào không có thì ẩn và lưới tự co lại.
     - **1 nút chính** và 1 nút phụ:

       | Trạng thái | Nút chính | Nút phụ |
       |---|---|---|
       | Còn từ mới, còn chỉ tiêu ngày | "▶ Học tiếp Bài N" (`guided`) | "Ôn lại bài này" (nếu đã học ≥ 1 từ) |
       | Còn từ mới, hết chỉ tiêu ngày | "▶ Học thêm Bài N" (`guided`, `ignoreQuota: true`) | như trên |
       | Bài vừa xong | Thẻ đổi thành: nhãn xanh "✓ Đã xong Bài N · <vi>", tiêu đề "Bài tiếp theo: Bài N+1 · <vi>", nút "▶ Bắt đầu Bài N+1" (gọi `advanceIfDone()` rồi `guided`) | "Ôn lại Bài N" |
   - **Cột phải**:
     - **Hộp Bài 0**: điều kiện hiện giữ như hiện nay. Gồm nút "Học Bài 0", nút "Tôi biết rồi, ẩn đi" (đặt `zhPinyinSkipped`), và dòng nhỏ "Ẩn rồi vẫn mở lại được ở thẻ "Bài 0" đầu dải bài bên dưới."
     - **"Luyện thêm Bài N"** (dòng phụ "Không làm đổi lịch ôn"): danh sách dọc gồm Lật thẻ, Kiểm tra, Danh sách từ. Mỗi dòng có biểu tượng SVG nét mảnh, mô tả ngắn và dấu ›. Đường dẫn giữ như cũ (`#learn/cards`, `#learn/quiz`, `#learn/list`).
     - Bỏ thẻ "Ôn lại Bài 0" cũ, vì Bài 0 đã nằm trong dải bài.
3. **Dải bài lướt ngang** "Các bài HSK x":
   - Dòng phụ "Lướt sang ngang hoặc bấm mũi tên để chuyển bài". Bên phải ghi "Bài N / tổng", với N là bài đang học hoặc bài ở giữa khung nhìn.
   - Một hàng thẻ rộng khoảng 228px, dùng `overflow-x: auto` và `scroll-snap-type: x mandatory`, ẩn thanh cuộn. Mép phải mờ dần để báo còn bài phía sau.
   - **Thẻ đầu tiên của HSK 1 luôn là Bài 0** "Pinyin & thanh điệu": nền hồng nhạt, viền nét đứt, nhãn "Pinyin", có thêm "Xong" nếu `zhPinyinDone`. Bấm vào thì mở `#learn/pinyin`.
   - Thẻ bài có các thông tin: "Bài N", chữ Hán `zh`, tên `vi` (cắt bằng "…" khi dài). Nhãn trạng thái:
     - "Xong": nền xanh nhạt.
     - "Đang học": viền màu chính, thanh tiến độ nhỏ theo nhóm.
     - Chưa học: không có nhãn.
     - Bài `pending`: nhãn "Đang dịch" màu xám, vẫn bấm được như 006.
   - **Nút ‹ ›** tròn, nổi ở hai đầu, cao ≥ 44px. Mỗi lần bấm, dải trượt đúng 1 thẻ (`scrollBy` bằng độ rộng thẻ cộng khoảng cách, `behavior: 'smooth'`). Nút bị mờ khi đã tới đầu hoặc cuối dải.
   - Lướt bằng cảm ứng, chuột (Shift + lăn, hoặc kéo) và bàn di đều được. Phím ← → cũng trượt dải khi dải đang được focus.
   - **Khi mở trang**, dải tự cuộn tới thẻ bài đang học (`scrollIntoView({ inline: 'center' })`), không có hiệu ứng.
   - Bấm một thẻ bài thì chọn bài đó làm bài đang học (giống `#lz-lesson` cũ: đặt `zhCurrent` và thêm vào `zhLessons`), thẻ hero đổi theo, rồi cuộn trang lên thẻ hero. Bấm thẻ không tự bắt đầu học.
   - Dưới dải có hàng chấm: chấm xanh là bài xong, chấm dài màu chính là bài đang học, chấm hồng là Bài 0. Từ 40 bài trở lên thì thay hàng chấm bằng chữ "Bài N / tổng".

### B. Màn học từ mới (`designs/man-hoc-tu-moi-web.png`; màn hẹp theo `designs/man-hoc-tu-moi-dien-thoai.png`)

**Khung chung** của phiên `guided`:

- **Thanh trên**:
  - Nút ✕ để thoát: về trang Học, phiên vẫn được lưu như hiện nay (`guidedState`).
  - Tên bài "Bài 3 · 你叫什么名字 · HSK 1".
  - Một **thanh tiến độ của nhóm** chia 4 đoạn theo tỉ lệ Làm quen / Viết / Kiểm tra / Xong. Đoạn đã qua màu xanh lá, đoạn đang làm màu chính. Bỏ đoạn Viết nếu nhóm không có bước viết.
  - Bên phải ghi "Từ 2/5", "Chữ 2/3" hoặc "Câu 3/5".
- **Dòng bước**: 3 nhãn bo tròn to "Làm quen", "Viết", "Kiểm tra". Bước đã xong có nền xanh kèm ✓, bước đang làm có nền màu chính nhạt. Bên phải ghi "Nhóm 1/3". Dòng này thay `renderGuidedSteps()`.
- **Thân**: màn rộng (≥ 1024px) chia **2 cột**. Cột trái là thứ đang học hoặc câu hỏi, cột phải là phần phụ. Màn hẹp xếp 1 cột.
- **Thanh nút dưới cùng** luôn đứng yên: nút chính ở bên phải, nút phụ ở bên trái.
- **Phím tắt** (chỉ trên màn có bàn phím, hiện nhãn `kbd` nhỏ trên nút):
  - Space: nghe.
  - Enter: Tiếp.
  - 1–4: chọn đáp án.
  - Không bắt phím khi đang gõ trong ô nhập.

**1. Làm quen**:

- **Cột trái**:
  - Chữ Hán rất to.
  - Pinyin **tô màu theo thanh** (dùng `tonedPinyinHtml`), quy ước màu như 010: thanh 1 đỏ, thanh 2 cam, thanh 3 xanh lá, thanh 4 xanh dương, thanh nhẹ xám.
  - Âm Hán Việt viết HOA, ghép từ `HANZI_ZH[ch].hv` của từng chữ; nếu thiếu chữ nào thì ẩn cả dòng.
  - Nghĩa.
  - Nút "Nghe" và "Nghe chậm".
  - **Tự đọc 1 lần khi mở từ.**
- **Nút "Nghe chậm"**: với file âm thanh thì `playbackRate = 0.7`; với giọng trình duyệt thì `rate = 0.6`. Thêm tham số `{ slow: true }` cho `speak()`.
- **Cột phải**:
  - **Từng chữ**: mỗi chữ một ô, gồm chữ, pinyin tô màu, `hv · vi` của chữ. Từ 1 chữ thì vẫn hiện 1 ô.
  - **Câu ví dụ**: lấy từ `window.ZH_EXAMPLES[w.kanji]`. Hiện đủ cho HSK 1; từ nào không có (HSK 2 trở lên) thì **ẩn ô** (xem mục Dữ liệu). Câu tiếng Trung có nút nghe (đọc bằng giọng trình duyệt), pinyin tô màu theo thanh, nghĩa tiếng Việt, và chữ đang học được tô đậm trong câu.
  - **Nhóm này**: hàng chữ Hán các từ trong nhóm. Từ đã xem có nền xanh, từ đang xem có viền màu chính, từ chưa xem màu xám. Bấm vào thì nhảy tới từ đó.
- Bỏ ô chữ Hán dài `#s-kp` ở bước này. Ai muốn xem thêm thì bấm vào chữ ở ô "Từng chữ" để mở ô chữ Hán trong một hộp nổi (dùng `KanjiPanel` có sẵn).
- **Nút dưới**: "← Từ trước" (ẩn ở từ đầu tiên) và "Tiếp" (ở từ cuối ghi "Sang bước Viết" hoặc "Sang bước Kiểm tra").

**2. Viết chữ mới**:

- **Cột trái**: ô kẻ chữ 米 (viền đỏ nhạt, đường kẻ nét đứt) rộng khoảng 270px, chữ mờ để viết theo (`hanziWriter` có sẵn). Bên dưới có ô "Nét a / b" và lời khen ngay mỗi khi viết đúng một nét ("Đúng rồi!"). Nếu `hanziWriter` không báo được từng nét thì chỉ báo khi xong chữ.
- **Cột phải**:
  - Chữ, pinyin tô màu, Hán Việt, nghĩa, và dòng "có trong <từ>".
  - Hộp "Cách viết": "Viết theo chữ mờ, từng nét theo thứ tự. Sai 3 lần app sẽ chỉ nét đúng. Dùng chuột hoặc bút cảm ứng."
  - Hàng "Chữ mới trong nhóm".
- **Nút dưới**:
  - Trái: "Bỏ qua bước viết".
  - Phải: "Xem mẫu" (chạy hoạt hình nét rồi cho viết lại) và "Tiếp". Nút "Tiếp" bị mờ cho tới khi viết xong.

**3. Kiểm tra**:

- **Cột trái**:
  - Câu hỏi to: "Từ này nghĩa là gì?", "Chọn chữ đúng" hoặc "Gõ pinyin".
  - Chữ, hoặc nghĩa đối với câu `reverse`.
  - Nút "Nghe": chỉ dùng được sau khi trả lời (giữ quy tắc chống lộ đáp án hiện nay), riêng câu gõ pinyin thì không có nút này.
- **Cột phải**:
  - 4 đáp án là **ô to xếp dọc**, có số 1–4.
  - Sau khi trả lời: ô đúng viền xanh, ô sai đã chọn viền đỏ.
  - Dòng nhỏ: "Bấm phím 1–4 để chọn. Câu sai sẽ được hỏi lại ở cuối nhóm."
  - Câu gõ pinyin có ô nhập to và nút "Trả lời".
- **Phản hồi** nằm ở **thanh dưới cùng** (không dùng `alert` nữa): nền xanh "Chính xác!" hoặc nền đỏ "Chưa đúng", kèm `<chữ> <pinyin tô màu> = <nghĩa>`. Nút "Tiếp" ở bên phải có màu theo kết quả.
- **Hỏi lại câu sai ở cuối nhóm**: hiện phiên học theo bài chỉ đếm số lần sai (`misses`). Phần này thêm việc đưa câu sai xuống cuối `quizQueue` một lần. Lần chấm FSRS đầu tiên vẫn theo `firstGrade` như cũ.

**4. Xong nhóm** (thay `finishGuided()`):

- Thanh trên đầy, 3 bước đều có ✓.
- **Cột trái**:
  - Vòng tròn xanh có dấu ✓ (SVG, không dùng 🎉).
  - "Xong nhóm a!", hoặc "Xong Bài N!" ở nhóm cuối.
  - Dòng "Đúng x/y câu ngay lần đầu" kèm " · thêm k chữ Hán vào lịch ôn" nếu có.
  - Hộp nhỏ "Bài N: xong a/b nhóm" với thanh chia theo nhóm.
- **Cột phải**: danh sách các từ của nhóm, gồm chữ, pinyin tô màu và nghĩa. Nhãn "Nhớ" (xanh) nếu đúng ngay lần đầu, "Ôn sớm" (cam) nếu có sai.
- **Nút dưới**:
  - Trái: "Nghỉ ở đây" (về trang Học) và "Lật thẻ bài này". Thêm "Ngữ pháp bài này" nếu có.
  - Phải: "Học tiếp nhóm a+1" khi còn nhóm, hoặc "Học Bài N+1" khi đã xong bài.

### C. Tuỳ chọn (`designs/tuy-chon-hoc.png`)

- Bấm "Tuỳ chọn" thì mở **bảng trượt từ mép phải** (rộng khoảng 640px, toàn màn trên điện thoại), có nền mờ phía sau. Đóng bằng ✕, Esc hoặc bấm ra ngoài.
- **Đổi là lưu ngay** (`progress.updateConfig`). Cuối bảng có chữ "✓ Đã lưu" hiện 2 giây sau mỗi lần đổi.
- **4 câu hỏi**, mỗi câu có số thứ tự tròn, 3 ô lựa chọn to (ô đang chọn có viền và nền màu chính), và ô nét đứt **"Bạn sẽ học thế này"** đổi ngay theo lựa chọn:

| # | Câu hỏi | Lựa chọn → giá trị lưu | Ô "Bạn sẽ học thế này" |
|---|---|---|---|
| 1 | Mỗi ngày bạn muốn học bao nhiêu? | **Ít** "nửa bài / ngày" → `newPerDay` 5 · **Vừa** "1 bài / ngày" → 10 · **Nhiều** "2 bài / ngày" → 20 | "Học xong <cấp đang học> (<n> bài) trong khoảng <t>. Mỗi ngày còn có thêm phần ôn từ cũ." Ở đây t = ceil(số bài chưa xong của cấp ÷ bài/ngày (0,5 / 1 / 2)) ngày; dưới 14 ngày ghi "N ngày", từ 14 ngày ghi "N tuần". |
| 2 | Học mấy từ thì kiểm tra một lần? | **3 từ** "dễ nhớ nhất" · **5 từ** "vừa sức" · **8 từ** "ít lần dừng" → `zhChunk` | Sơ đồ: "Làm quen k từ → Viết chữ → Kiểm tra k từ đó → k từ tiếp theo…" (bỏ "Viết chữ" nếu câu 4 đang tắt) |
| 3 | Bài kiểm tra khó cỡ nào? | **Dễ** "chỉ bấm chọn" → `zhQuizMode` `choice` · **Vừa** "chọn + tự gõ" → `mix` · **Khó** "chỉ tự gõ pinyin" → `type` | Câu mẫu: Dễ là 4 ô đáp án nhỏ; Vừa là 2 ô đáp án và 1 ô gõ; Khó là ô gõ "nihao". Dùng từ đầu tiên của bài đang học. |
| 4 | Có tập viết chữ Hán không? | Công tắc "Có, tập viết chữ mới" → `zhWriteStep` | Ô chữ 米 nhỏ kèm "Gặp chữ Hán mới thì viết theo nét 1 lần. Tắt đi nếu chỉ muốn học nghe, đọc." |

- **Giá trị cũ không nằm trong 3 lựa chọn** (ví dụ `newPerDay` 15/30/50, `zhChunk` 4/6/7):
  - **Không tự đổi.** Ô gần nhất được viền nét đứt, và bên dưới có dòng nhỏ "Đang dùng: 15 từ mới mỗi ngày (cài đặt cũ)".
  - Chỉ khi người dùng bấm vào một ô thì mới lưu giá trị mới.
- **Chân bảng**:
  - "Hiện lại hộp Bài 0": chỉ hiện khi `zhPinyinSkipped`, bấm vào thì đặt `zhPinyinSkipped = false`.
  - "Về mặc định": hỏi xác nhận rồi đặt lại 4 mục về Vừa / 5 từ / Dễ / Có.
  - "✓ Đã lưu".
- **Bỏ khỏi Tuỳ chọn**: `zhAutoChars` ("Thêm chữ Hán vào ôn tập"). Mục này **chuyển sang trang Chữ Hán** (zh) thành công tắc "Ôn cả từng chữ trong từ đã học", kèm chú thích "sẽ có nhiều bài ôn hơn". Hành vi và khoá cấu hình giữ nguyên, kể cả `backfillLearnedChars()` khi bật.
- **Mặc định mới cho người dùng mới**: `zhQuizMode: 'choice'` (thay cho `'mix'`). Người đã có cấu hình lưu thì giữ nguyên. Không viết migration.

### Dữ liệu

- **Không đổi định dạng tiến độ, không nâng `SCHEMA_VERSION`.** Dùng các khoá cấu hình sẵn có.
- **Câu ví dụ**: dùng file có sẵn `data/examples-zh-hsk1.js`.
  - Nạp bằng thẻ `<script>` trong `index.html`, đặt cạnh các file `vocab-zh-*.js`.
  - `vocab.js` gắn vào từ: `w.ex = window.ZH_EXAMPLES?.[w.kanji] || null` (chỉ ở zh).
  - **Không sửa nội dung file**, trừ khi thấy lỗi rõ ràng; nếu sửa thì báo chủ dự án.
  - Cấp HSK 2 trở lên sẽ soạn sau, theo cùng định dạng (`examples-zh-hsk2.js`…).

## Kịch bản người dùng

### Câu chuyện 1: Vào trang Học là biết học gì tiếp (P1)
Người mới thấy thẻ HSK 1, thẻ "Bài 2 · Cảm ơn bạn · Xong nhóm 1/2" và 1 nút "Học tiếp Bài 2". Lướt dải bài sang phải để xem các bài sau, bấm ‹ › để trượt từng bài.
**Kiểm tra độc lập**: test hàm lõi `lessonGroups(lesson)` và `levelSummary()`.

### Câu chuyện 2: Học một nhóm từ dễ chịu, rõ ràng (P1)
Người học thấy chữ to, pinyin tô màu, nghe tự đọc, viết theo chữ mờ, làm 5 câu kiểm tra với phản hồi ở đáy màn. Câu sai được hỏi lại, cuối cùng thấy danh sách "Nhớ / Ôn sớm".
**Kiểm tra độc lập**: test việc đưa câu sai xuống cuối hàng đợi và nhãn Nhớ / Ôn sớm.

### Câu chuyện 3: Chỉnh cách học mà không cần hiểu thuật ngữ (P2)
Người học mở Tuỳ chọn, chọn "Nhiều" và thấy ngay "Học xong HSK 1 trong khoảng 10 ngày". Chọn "Khó" thì thấy câu mẫu gõ pinyin.
**Kiểm tra độc lập**: test hàm `optionsPreview(cfg)`.

## Yêu cầu chức năng

- **FR-001** (lõi, không đụng DOM): thêm các hàm sau vào `js/core/learnflow.js`.
  - `lessonGroups(lesson)` → `{ total, done, left }` tính theo `zhChunk` như phần A.
  - `levelSummary(groupKey)` → `{ lessons, done, current }`.
  - `nextLessonAfter(lesson)` → bài kế tiếp không `pending`, hoặc `null`.
- **FR-002**: giao diện trang Học theo phần A: hàng thẻ cấp, thẻ "Bài đang học" có đủ 3 trạng thái, cột phải, dải bài lướt ngang có Bài 0 đứng đầu, nút ‹ ›, tự cuộn tới bài đang học.
- **FR-003**: khung phiên `guided` mới theo phần B: thanh tiến độ, dòng bước, 2 cột, thanh nút cố định, phím tắt.
- **FR-004**: bước Làm quen: pinyin tô màu, Hán Việt, tự đọc, nút Nghe chậm (`speak(word, { slow: true })`), ô Từng chữ, hàng Nhóm này, nút Từ trước. Ô câu ví dụ lấy từ `data/examples-zh-hsk1.js` qua `w.ex`, chỉ hiện khi có dữ liệu.
- **FR-005**: bước Viết: ô 米, đếm nét, lời khen, Xem mẫu, Bỏ qua.
- **FR-006**: bước Kiểm tra: ô đáp án dọc có số, phản hồi ở thanh dưới, hỏi lại câu sai một lần ở cuối nhóm (FSRS vẫn chấm theo `firstGrade`). Giữ tương thích với ghi lỗi Từ khó của 010 (`recordMistake` chỉ ghi ở lần sai đầu).
- **FR-007**: màn Xong nhóm theo phần B.4.
- **FR-008**: hàm lõi `optionsPreview(cfg)` → `{ finishText, flow, sample }`, cùng bảng Tuỳ chọn theo phần C: 4 câu, lưu ngay, xử lý giá trị cũ, chân bảng. Đổi mặc định `zhQuizMode` thành `'choice'`.
- **FR-009**: chuyển công tắc `zhAutoChars` sang trang Chữ Hán (zh).
- **FR-010**: chỉ ở zh; tiếng Nhật giữ nguyên trang Học, phiên học và Tuỳ chọn. Chạy được qua `file://`, không module, không CDN, không fetch. Dùng lớp daisyUI/Tailwind để đúng theme sáng/tối và mọi theme (kể cả "Mùa thu"), CSS riêng đặt trong `css/app.css`. Biểu tượng là SVG nét mảnh, không dùng emoji trong các phần làm mới.

## Tiêu chí thành công

- **SC-001**: test `lessonGroups`.
  - Bài 10 từ, chunk 5, đã học 5 → `{ total: 2, done: 1, left: 1 }`.
  - Đã học 10 → `done: 2`.
  - Chunk 3, bài 7 từ → `total: 3`.
- **SC-002**: test `levelSummary`: HSK 1 có Bài 1 xong → `done: 1`, `lessons: 21`. `nextLessonAfter` bỏ qua bài `pending`.
- **SC-003**: test hàng đợi kiểm tra: trả lời sai câu 2 thì câu đó xuất hiện lại sau câu cuối, đúng 1 lần. FSRS chấm theo số lần sai như cũ. Nhãn "Ôn sớm" chỉ gắn cho từ có sai.
- **SC-004**: test `optionsPreview`.
  - 20 bài chưa xong với `newPerDay` 10 → "khoảng 20 ngày"; với 20 → "10 ngày"; với 5 → "40 ngày" hoặc "6 tuần".
  - `zhChunk` 3 → flow ghi "3 từ".
  - `zhWriteStep` false → flow không có "Viết chữ".
- **SC-005**: thử tay theo 4 ảnh, trên máy tính và điện thoại, theme sáng / tối / Mùa thu.
  - Dải bài lướt được bằng cảm ứng và chuột; nút ‹ › trượt đúng 1 thẻ; mở trang thì thấy bài đang học.
  - Ẩn hộp Bài 0 rồi vẫn mở lại được bằng thẻ Bài 0 và bằng "Hiện lại hộp Bài 0".
  - Tiếng Nhật không đổi.
- **SC-006**: `node tests/core.test.js` qua hết (60 test cũ cùng các test mới).
- **SC-007**: test dữ liệu ví dụ: mọi từ HSK 1 đều có `w.ex` gồm 3 chuỗi khác rỗng, và câu tiếng Trung chứa đúng chữ của từ (bỏ qua phần trong ngoặc như `没（有）`). Từ HSK 2 có `w.ex` là `null`.

## Làm rõ

- Q: Câu ví dụ thì sao? → A: Đã soạn đủ cho 300 từ HSK 1 (`data/examples-zh-hsk1.js`). Từ ở cấp chưa có câu ví dụ thì ẩn ô.
- Các điểm chủ dự án giao Claude tự quyết (chủ dự án có thể đổi sau): bấm thẻ bài chỉ chọn bài; giữ nguyên cài đặt cũ; mặc định kiểm tra là Dễ cho người mới; làm 010 xong mới làm 011 (đã đúng như vậy).
- Q: Bấm thẻ bài trong dải có bắt đầu học ngay không? → A: Không. Bấm thẻ chỉ chọn bài, rồi bấm nút chính để học.
- Q: Người dùng cũ đang để 15 từ / ngày thì sao? → A: Giữ nguyên, có ghi "cài đặt cũ", không tự đổi.
- Q: Có đổi lịch ôn không? → A: Không. Lần chấm FSRS đầu tiên của từ mới vẫn theo `firstGrade`.
