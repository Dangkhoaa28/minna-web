# Học tiếng Nhật Minna no Nihongo bài 1–50, N3 và N2

Web học từ vựng chạy hoàn toàn trên máy: flashcard, ôn tập theo ngày (lặp lại ngắt quãng),
kiểm tra trắc nghiệm, thống kê tiến độ và ô học kanji (thứ tự nét, Hán Việt, on/kun, các thành phần bộ thủ và câu chuyện liên tưởng).

## Chạy

Nhấp đúp `index.html` (Chrome hoặc Edge). Không cần cài đặt, không cần web server, không cần mạng
(chỉ phông chữ tải từ Google Fonts; khi offline trình duyệt dùng phông thay thế).

## Giao diện

Giao diện dùng [daisyUI 5](https://daisyui.com) (bản CSS dựng sẵn, nằm trong `vendor/`) cùng Tailwind CSS 4
chạy trong trình duyệt (`vendor/tailwind-browser.js`) cho các lớp tiện ích như `grid`, `gap-4`, `text-sm`.
Chọn theme ở góc trên bên phải. Có 16 theme, mặc định là `winter`. Theme được lưu cùng tiến độ nên cũng đồng bộ qua Supabase.
Muốn thêm theme, thêm tên vào mảng `THEMES` trong `js/ui/theme.js` (file `vendor/daisyui-themes.css` có đủ 35 theme).

## Cấu trúc

```
minna-web/
├── index.html              Khung HTML của 6 trang
├── css/
│   ├── app.css             Phần riêng ngoài daisyUI: thẻ lật 3D, chip chọn bài, biểu đồ, màn hình nhỏ
│   └── kanji.css           Ô học kanji
├── vendor/                 Thư viện bên ngoài, chép sẵn để chạy offline
│   ├── daisyui.css         daisyUI 5.8.1 (MIT)
│   ├── daisyui-themes.css  35 theme của daisyUI
│   ├── tailwind-browser.js @tailwindcss/browser 4.3.4 (MIT)
│   └── supabase.js         @supabase/supabase-js 2.119.0 (bản UMD, MIT)
├── data/
│   ├── vocab-n5.js         Từ vựng Minna bài 1–24 (N5, 963 từ): window.RAW_N5, cùng định dạng với vocab.js
│   ├── vocab.js            Từ vựng: window.RAW = { bài: "kanji|cách đọc|nghĩa\n..." }
│   ├── vocab-n3.js         2.023 từ N3 (không trùng Minna 25–50), 40 phần đánh số 101–140 (hiện là N3-1 … N3-40), xếp theo độ phổ biến
│   ├── vocab-n2.js         1.652 từ N2 (không trùng Minna và N3), 33 phần đánh số 201–233 (hiện là N2-1 … N2-33), xếp theo độ phổ biến
│   ├── kanji.js            625 kanji: window.KANJI = { 字: { hv, vi, s, on, kun, p } }
│   └── grammar.js          Ngữ pháp: GRAMMAR_MINNA1 (bài 1–24, 120 mẫu), GRAMMAR_MINNA (bài 25–50, 99 mẫu), GRAMMAR_N3 (10 phần, 100 mẫu), GRAMMAR_N2 (11 phần, 110 mẫu)
├── js/
│   ├── config.js           Cấu hình Supabase mặc định (URL + khoá publishable)
│   ├── core/               Lõi, không đụng tới DOM
│   │   ├── namespace.js    Không gian tên window.Minna
│   │   ├── utils.js        Ngày tháng, escape HTML, xáo trộn
│   │   ├── storage.js      Bọc localStorage an toàn
│   │   ├── vocab.js        Mô hình từ vựng (theo bài, theo id)
│   │   ├── grammar.js      Mô hình ngữ pháp (theo bài/phần, theo id)
│   │   ├── srs.js          Lịch ôn FSRS (dùng vendor/ts-fsrs.js)
│   │   ├── progress.js     Kho tiến độ: thẻ, nhật ký, cấu hình, sao lưu, chuyển dữ liệu cũ
│   │   └── cloud.js        Đồng bộ Supabase: đăng nhập, tải về, gộp, đẩy lên
│   ├── ui/
│   │   ├── components.js   Thẻ lật, chip chọn bài, biểu đồ cột, phát âm
│   │   ├── theme.js        Chọn theme daisyUI, lưu vào cấu hình
│   │   ├── kanji-panel.js  Lớp KanjiPanel: vẽ thứ tự nét, âm đọc, thành phần và cách nhớ
│   │   └── cloud-panel.js  Ô kết nối Supabase ở trang Thống kê
│   ├── views/              Mỗi trang một file, cùng giao diện { init, render, onKey? }
│   │   ├── today.js  review.js  session.js  learn.js  quiz.js  cards.js  grammar.js  stats.js
│   ├── router.js           Điều hướng bằng #hash
│   └── main.js             Khởi động ứng dụng
├── supabase/
│   └── schema.sql          Tạo bảng study_progress + Row Level Security
└── tests/
    └── core.test.js        Kiểm thử phần lõi: `node tests/core.test.js`
```

Dùng script thường thay cho ES module vì trình duyệt chặn module khi mở file bằng `file://`.
Thứ tự thẻ `<script>` trong `index.html` chính là thứ tự phụ thuộc.

## Trang Hôm nay

- **Mục tiêu hôm nay**: vòng tròn 2 màu (vòng ngoài: phần từ mới đang học đúng theo bài đang chọn ở trang Học; vòng trong: phần ôn tập hằng ngày) kèm nút bắt đầu học/ôn.
- **Lịch tuần & Chặng đường học**: lịch hoàn thành trong tuần, lộ trình theo cấp N5 / N4 / N3 / N2 (kèm số bài và tỉ lệ hoàn thành), chuỗi ngày học 20 tuần và từ khó cần ôn riêng.
- **Bắt đầu hôm nay**: một phiên gộp các từ đến hạn ôn và từ mới còn lại theo chỉ tiêu. Vòng tròn hiện số thẻ đã xong / tổng hôm nay.
- **Chuỗi ngày học**: lịch hoạt động 20 tuần (ô đậm = học nhiều, ô có viền vàng = đạt mục tiêu ngày), kỷ lục chuỗi ngày và huy hiệu 3 / 7 / 14 / 30 / 100 ngày.
- **Từ hay quên nhất**: 8 từ bị quên nhiều lần nhất, có nút ôn riêng các từ này.
- **Ngữ pháp của ngày** và **Kanji của ngày**: đổi mỗi ngày, ưu tiên mẫu chưa thuộc và kanji trong các bài đang học.
- **Bao giờ học xong?**: tiến độ N5 / N4 / N3 / N2 và ngày dự kiến học xong theo tốc độ 14 ngày gần nhất.

## Giao diện học tiếng Nhật (đồng bộ với tiếng Trung)

- **Thanh điều hướng 7 mục**: `Hôm nay` (`#today`), `Học` (`#learn`), `Ôn tập` (`#review`), `Chủ đề` (`#topics`), `Chữ` (`#kanji`), `Ngữ pháp & Nghe` (`#grammar`), `Thống kê` (`#stats`), kèm bộ chuyển `Nhật / Trung` và giao diện theo mùa. Flashcard (`#learn/cards`) nằm trong mục **Luyện thêm** của trang Học.
- **Từ vựng theo chủ đề (`#topics`)**: 21 chủ đề thực tế (577 từ, chỉ ở chế độ tiếng Nhật) chia thành 3 nhóm (*Đời sống*, *Công việc*, *Thiên nhiên*), kèm bảng từ có hình minh hoạ, chế độ **Học 5 từ mới** theo lộ trình 4 bước và 4 trò chơi luyện tập tự do (*Lật thẻ*, *Nhìn hình chọn từ*, *Nghe chọn hình*, *Ghép cặp*). Nguồn hình minh hoạ ở `vendor/pics/`: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) Flat (MIT, © Microsoft, `vendor/fluent-emoji.LICENSE`), [Mulberry Symbols](https://mulberrysymbols.org) (CC BY-SA 2.0 UK, © Steve Lee và cộng tác viên, `vendor/mulberry.LICENSE`), [Twemoji](https://github.com/jdecked/twemoji) (CC BY 4.0, `vendor/twemoji/LICENSE`) và hình `ve-…` do dự án tự vẽ. Tải lại bằng `node tools/topic-pics.js`, chạy hoàn toàn offline.
- **Trang Chữ (`#kanji`)**: có 3 tab **Hiragana · Katakana** (4 bảng kana từ `data/kana-ja.js`, ghi chú phát âm, bài kiểm tra nhanh 10 câu), **Kanji** (625 chữ Minna 25–50) và **Bộ thủ**.
- **Trang Học (`#learn`)**: chọn cấp **N5 / N4 / N3 / N2**, thẻ **Bài 0 · Bảng chữ Kana**, bảng **Tuỳ chọn** (4 câu hỏi về tốc độ và số từ mới mỗi ngày) và màn **học từ mới theo nhóm** (Xem thẻ + thông tin kanji/On-Kun + **Câu ví dụ** có furigana cho cả N5–N2 -> Viết theo nét KanjiVG với từ có kanji -> Gõ kiểm tra romaji/kana -> Hoàn thành). Từ vựng bài 26–30 có hình minh hoạ (tắt được bằng nút **Hiện hình minh hoạ** ở trang Thẻ). Câu ví dụ đọc bằng file MP3 giọng Microsoft (`audio/ex/` theo danh sách `data/audio-examples.js`), thiếu file thì tự đọc lại bằng giọng trình duyệt; khi sửa câu ví dụ chạy lại `python tools/tts_examples.py`.

Phím tắt: Space lật thẻ, 1–4 chấm điểm, ← → chuyển thẻ, 1–4 chọn đáp án, **A** nghe phát âm (khi học, ôn, Flashcard và Kiểm tra).

## Lịch ôn từng từ

Trang **Ôn tập** (#review) có nút "Ôn từ đến hạn", nút "Ôn trước" (ôn tối đa 20 từ sắp đến hạn, không đổi lịch) và bảng lịch ôn chia trang 30 từ mỗi trang: mọi từ đã học, xếp theo hạn ôn (gần hạn nhất ở trên), kèm thời gian còn lại
(ví dụ "Còn 5 giờ 30 phút", "Còn 2 ngày 5 giờ", "Quá hạn 3 ngày"). Một từ đến hạn vào 0 giờ (giờ máy) của ngày hạn.
Có thể lọc "Cần ôn ngay" hoặc "7 ngày tới". Bảng tự cập nhật mỗi phút.

## Thuật toán ôn tập

Lịch ôn dùng thuật toán **FSRS** qua thư viện [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) (MIT, `vendor/ts-fsrs.js`),
áp dụng chung cho từ vựng, kanji và bộ thủ. Mỗi thẻ có độ bền trí nhớ và độ khó riêng; FSRS chọn ngày ôn để xác suất còn nhớ khoảng 90%.

| Nút          | Ứng với FSRS | Ghi chú                                         |
|--------------|--------------|-------------------------------------------------|
| Quên         | Again        | Học lại ngay trong phiên, rồi ôn lại sau 4 giờ  |
| Khó          | Hard         | Nhớ ra nhưng vất vả, khoảng ôn ngắn hơn         |
| Nhớ          | Good         | Khoảng ôn tăng dần theo độ bền trí nhớ          |
| Rất dễ       | Easy         | Nhớ ngay, khoảng ôn dài hơn hẳn                 |

Mỗi nút ghi sẵn thời gian ôn tiếp mà FSRS tính ra (phím 1–4). Dưới các nút có dòng độ bền trí nhớ, độ khó và khả năng nhớ lúc này của thẻ.

Từ có khoảng ôn từ 14 ngày trở lên được tính là "đã thuộc". Câu trả lời sai ở trang Kiểm tra được tính như "Quên".
Tiến độ cũ (thuật toán SM-2 trước đây) được giữ nguyên: ngày ôn đã hẹn không đổi, đến lần ôn kế tiếp thẻ tự chuyển sang FSRS
(độ bền lấy từ khoảng ôn cũ, độ khó suy từ hệ số dễ cũ).

## Kiểm tra gõ cách đọc

Trang Kiểm tra có hai kiểu: **Chọn nghĩa** (mặc định, 4 đáp án tiếng Việt) và **Gõ cách đọc**.
Ở kiểu gõ, app hiện chữ Hán kèm nghĩa (từ chỉ có kana thì hiện nghĩa), bạn gõ romaji và chữ tự đổi sang hiragana
nhờ thư viện [WanaKana](https://github.com/WaniKani/WanaKana) (MIT, `vendor/wanakana.js`). Gõ chữ hoa để ra katakana.
Phần trong ngoặc vuông của cách đọc (ví dụ `[お]さら`) có hay không đều được tính đúng.

## Nghe hội thoại N5–N2

Tab **Nghe** trong **Ngữ pháp & Nghe** (`#grammar/listen`) luyện nghe hội thoại cho 123 bài từ **N5 đến N2** (`data/dialogs-ja-n5.js`, `dialogs-ja-n4.js`, `dialogs-ja-n3.js`, `dialogs-ja-n2.js`) chia theo 4 cấp (**N5 · 25 bài**, **N4 · 25 bài**, **N3 · 40 bài**, **N2 · 33 bài**), mỗi bài 3 bước: **Nghe hiểu** (nghe đoạn hội thoại và trả lời 2 câu hỏi) → **Nghe và đọc** (lời thoại có furigana, bật/tắt furigana và nghĩa, bấm từng câu để nghe) → **Nghe điền từ** (chọn 1 trong 4 từ còn thiếu).

Âm thanh câu hội thoại (cả tiếng Nhật và tiếng Trung) đọc bằng file MP3 giọng Microsoft (`audio/dlg/` theo danh sách `data/audio-dialogs.js`), thiếu file thì tự đọc lại bằng giọng trình duyệt; khi sửa hội thoại chạy lại `python tools/tts_dialogs.py` để sinh lại file MP3 tương ứng. Kết quả lưu theo khoá `jad:<bài>:<bước>` và đồng bộ qua Supabase.

## Từ vựng N3

Ngoài 50 bài Minna (bài 1–24 và 25–50), có thêm 40 phần từ vựng N3 (mỗi phần 50 từ, phần cuối 73 từ, xếp theo độ phổ biến: từ hay gặp học trước).
Ô chọn bài ở trang Học & kiểm tra (hai tab Học từ mới và Kiểm tra) và Flashcard chia theo tab cấp độ: N5 (Minna 1–25), N4 (Minna 26–50), N3 và N2. Mỗi tab có nút chọn hoặc bỏ chọn cả cấp; số trên tab là số bài đang chọn ở cấp đó. Từ N3 và N2 được ôn tập giống hệt các bài Minna.

Từ vựng N2 có 33 phần (`data/vocab-n2.js`, cùng nguồn danh sách và cùng cách dịch như N3).

Độ phổ biến lấy từ tần suất từ trong tiếng Nhật của [wordfreq](https://github.com/rspeer/wordfreq) (dữ liệu CC BY-SA 4.0, chỉ dùng để xếp thứ tự). Tiến độ cũ được chuyển sang vị trí mới bằng `data/vocab-idmap.js`. Script xếp: `tools/vocab-freq/sort.py`.

Ô học kanji chỉ hiện những chữ đã có trong `data/kanji.js` (625 chữ của Minna 25–50).

Danh sách từ lấy từ [open-anki-jlpt-decks](https://github.com/jamsinclair/open-anki-jlpt-decks) (MIT),
dựa trên danh sách JLPT của Jonathan Waller ([tanos.co.uk](https://www.tanos.co.uk/jlpt/)). Nghĩa tiếng Việt do Claude dịch từ nghĩa tiếng Anh; nếu thấy sai, sửa trực tiếp trong `data/vocab-n3.js`.

## Ngữ pháp & Nghe

Trang **Ngữ pháp & Nghe** (`#grammar`) có 2 tab: **Ngữ pháp** (Minna 1–25, Minna 26–50, N3, N2 — danh sách bài ở cột trái, bật/tắt furigana, công thức, ghi chú, ví dụ nghe MP3 giọng Microsoft `audio/gram/` — thiếu file thì dùng giọng trình duyệt, đánh dấu đã thuộc và kiểm tra 10 câu; sửa câu ngữ pháp thì chạy lại `python tools/tts_grammar.py`) và **Nghe** (hội thoại 3 bước cho 123 bài N5–N2).
Đánh dấu được lưu cùng tiến độ (trường `grammar`) và đồng bộ qua Supabase.

Để sửa hoặc thêm mẫu, mở `data/grammar.js`. Mỗi mục có dạng
`{l: bài (hoặc u: phần), p: mẫu, m: nghĩa, f: cách ghép, n: ghi chú, ex: [[câu, nghĩa], ...]}`.
Id gắn với vị trí trong bài, nên hãy thêm mẫu mới ở cuối bài.

## Sửa hoặc thêm từ

Mở `data/vocab.js` và sửa dòng tương ứng theo dạng `kanji|cách đọc|nghĩa` (để trống phần kanji nếu từ không có kanji).
Tiến độ gắn với id `bài:vị trí:cách đọc`. Vì vậy hãy thêm từ mới ở cuối bài, và đừng chèn vào giữa hay đổi thứ tự những từ đã học.

## Dữ liệu tiến độ

Tiến độ luôn được lưu trong `localStorage` (khoá `mnn-app`) của trình duyệt. Trang này vẫn dùng được khi không có mạng.

### Đồng bộ Supabase (tùy chọn)

1. Tạo project trên [supabase.com](https://supabase.com).
2. Vào **SQL Editor → New query**, dán nội dung `supabase/schema.sql` rồi bấm **Run**.
3. Vào **Project Settings → API**, chép **Project URL** và khoá **anon public**.
4. Mở trang Thống kê, dán hai giá trị đó vào ô **Đồng bộ Supabase**, rồi bấm **Lưu cấu hình**.
5. Bấm **Tạo tài khoản** (bằng email và mật khẩu), rồi **Đăng nhập**. Nếu Supabase bật xác nhận email thì cần mở thư xác nhận trước khi đăng nhập.

Khi đã đăng nhập, trang tự đồng bộ trong các trường hợp sau: lúc mở trang, 2 giây sau mỗi thay đổi, và khi bạn quay lại tab.
Mỗi lần đồng bộ, trang tải bản trên máy chủ về, gộp với bản trên máy (mỗi từ lấy bản mới hơn), rồi ghi lại lên máy chủ. Nhờ vậy học trên nhiều máy không ghi đè lên nhau.
Khoá anon được phép nằm ở phía trình duyệt: Row Level Security chỉ cho mỗi tài khoản đọc và ghi đúng dòng của mình.
Tuyệt đối không dán khoá `service_role` vào trang.

## Nguồn dữ liệu

- Thứ tự nét: [KanjiVG](https://kanjivg.tagaini.net) (CC BY-SA 3.0)
- Âm on/kun: KANJIDIC2, [EDRDG](https://www.edrdg.org) (CC BY-SA 4.0)
- Từ vựng, âm Hán Việt, nghĩa và mẹo nhớ do Claude soạn theo giáo trình Minna no Nihongo Sơ cấp II (bản 2)

## Cách nhớ kanji (liên tưởng hình ảnh)

Mỗi kanji trong `data/kanji.js` có `c` (danh sách thành phần) và `s` (câu chuyện liên tưởng kết thúc bằng âm Hán Việt).
Nghĩa và cách đọc của từng thành phần nằm trong `window.KANJI_PARTS` (`[Hán Việt, nghĩa, cách đọc hoặc tên bộ]`).
Ô kanji hiện danh sách thành phần trước, rồi đến câu chuyện ở một khung riêng.

## Trang Kanji theo cấp độ (#kanji)

- Tab N5 (79 chữ), N4 (166 chữ), N3 (367 chữ), N2 (367 chữ) theo danh sách JLPT mới (nguồn: davidluzgouveia/kanji-data, MIT), xếp theo lớp học và độ phổ biến.
- `lv` trong `data/kanji.js` là cấp độ của chữ (0 = chữ chỉ có trong từ vựng, ngoài N5–N2).
- Bấm vào chữ để xem nét viết, Hán Việt, on/kun, thành phần, câu chuyện và từ ví dụ lấy từ kho từ vựng.
- Học chữ mới (mặc định 5 chữ mỗi ngày) và ôn theo lịch như từ vựng. Thẻ kanji lưu trong `cards` với id `k:<chữ>`,
  nhật ký ghi riêng `kn`/`kr` nên không ăn vào chỉ tiêu từ mới. Phím: Space lật, 1/2/3 chấm, A đọc từ ví dụ, Esc thoát.

## Trang Bộ thủ (#radicals)

- `data/radicals.js`: 214 bộ thủ Khang Hy (số thứ tự, bộ, biến thể như 亻 氵 扌, số nét, Hán Việt, tên tiếng Nhật, nghĩa, mẹo nhớ hình, cờ ⭐ hay gặp cho 95 bộ).
  Nét viết lấy từ KanjiVG; `ks` là các kanji trong app có chứa bộ (tìm cả bộ lồng bên trong, cả dạng biến thể), chữ N5 trước.
- Tab: ⭐ Hay gặp, 1–2 nét, 3 nét, 4 nét, 5–6 nét, 7–9 nét, 10–17 nét. Bấm một kanji trong danh sách để mở chữ đó ở trang Kanji.
- Học/ôn theo lịch như kanji; thẻ id `r:<số bộ>`, nhật ký `rn`/`rr`, mặc định 5 bộ mới mỗi ngày.
- `Minna.ui.strokes` (trong `kanji-panel.js`) dùng chung để vẽ và chạy thứ tự nét.

## Furigana trong câu ví dụ

Câu ví dụ ở trang Ngữ pháp có furigana (cách đọc nhỏ trên chữ Hán), bật/tắt bằng công tắc ở đầu trang.
Furigana được tính sẵn bằng [kuromoji.js](https://github.com/takuyaa/kuromoji.js) (Apache-2.0, xem `vendor/kuromoji.LICENSE`)
và lưu trong `data/furigana.js`, nên app vẫn chạy khi mở thẳng `index.html` mà không cần tải từ điển.
Định dạng `{chữ Hán|cách đọc}`; nếu thấy đọc sai thì sửa tay trong file đó. Sau khi thêm câu ví dụ mới, tạo lại bằng:
`npm i kuromoji && node tools/furigana-build.js .`

## Hình liên tưởng

Ô kanji (ở Học, Ôn, Flashcard, trang Kanji) và trang Bộ thủ có khối **🎨 Hình liên tưởng**: chữ được tô màu theo từng
thành phần (màu khớp với danh sách thành phần và câu chuyện), kèm hình minh họa tự vẽ của từng bộ. Chữ tượng hình như 川, 山, 木
có hình đặt ngay trên chữ.
- `data/pictures.js`: 138 hình SVG gốc tự vẽ (viewBox 0 0 100 100): các bộ, chữ tượng hình hay gặp và hình theo nghĩa cho toàn bộ 79 kanji N5; `PICTURE_ALIAS` cho dạng
  biến thể dùng chung hình (氵 → 水, 亻 → 人 ...). Thêm hình mới bằng cách thêm khóa vào `PICTURES`.
- Trường `pc` trong `data/kanji.js`: mỗi nét thuộc thành phần thứ mấy trong `c` (tính từ nhóm nét của KanjiVG; `-` = nét chung, tô xám).

### Hoạt hình nguồn gốc bộ thủ

`data/radical-anim.js` (≈2,1 MB) chứa hoạt hình 3 khung (hình vẽ xưa → biến đổi → chữ ngày nay) cho 161 bộ thủ, lấy từ
[Kanji alive](https://kanjialive.com) – [kanjialive/kanji-data-media](https://github.com/kanjialive/kanji-data-media), thư mục `radical-animations`,
giấy phép [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (xem `vendor/kanjialive-LICENSE.md`). Chỉ bỏ phần đầu XML, hình giữ nguyên.
Hiện ở trang Bộ thủ và ở ô kanji khi chữ đó cũng là một bộ thủ (山, 火, 水, 女…). Bộ nào Kanji alive không có hình thì giữ nguyên như cũ.
Tạo lại: giải nén `radical-animations.zip` vào `ra/`, rồi chạy `python3 tools/kanjialive/map.py && python3 tools/kanjialive/build.py`.
Từ 01/12/2026 app chỉ dùng hình của Kanji alive: chữ là bộ thủ thì hiện hoạt hình của chính nó, chữ ghép thì hiện chữ tô màu theo thành phần
cùng hoạt hình của từng bộ có trong Kanji alive (休 = 亻 + 木). Chữ không có bộ nào trong Kanji alive thì không có phần hình.
Hình tự vẽ cũ (`data/pictures.js`, `data/strokeart.js`) không còn được nạp.

## Học tiếng Trung (HSK 1–9)

Bấm nút **🇯🇵 / 🇨🇳** trên thanh trên cùng để chuyển sang chế độ tiếng Trung (chữ giản thể). Tiến độ tiếng Trung lưu riêng ở khoá `mnn-app-zh` (gồm cả `state.writing` lưu kết quả luyện viết và trường `zh` trên Supabase), không làm ảnh hưởng tiến độ tiếng Nhật.

- **Menu 6 mục gọn nhẹ**: **Hôm nay · Học · Ôn tập · Chữ Hán · Ngữ pháp & Nghe · Thống kê** (các đường dẫn cũ `#quiz`, `#cards`, `#radicals`, `#listen` tự đổi hướng sang trang/tab tương ứng).
- **Trang Học có lộ trình (`js/core/learnflow.js`, `js/views/learn.js`, `js/views/session.js`)**:
  - **7 thẻ cấp độ HSK 1–9** kèm thanh tiến độ và nút **⚙ Tuỳ chọn** trượt từ cạnh phải (4 câu hỏi đời thường kèm ô xem trước: tốc độ học *Ít / Vừa / Nhiều*, cỡ nhóm *3 / 5 / 8 từ*, mức kiểm tra *Dễ / Vừa / Khó*, bật/tắt tập viết; giữ nguyên giá trị cũ nếu có).
  - **Khối bài đang học**: 3 trạng thái (*chưa xong bài*, *đã xong bài → gợi ý bài tiếp theo*, *xem bài khác*), thanh tiến độ theo từng nhóm, chip từ bấm nghe, 2 phần Từ vựng / Nghe, nút chính duy nhất (`Bắt đầu nhóm 1` / `Học tiếp` / `Bắt đầu Bài N`) và nút **Ôn lại**.
  - **Dải thẻ bài lướt ngang** kèm nút `‹` `›` và chấm vị trí; **Bài 0: Pinyin & thanh điệu** luôn đứng ở thẻ đầu tiên. Cột phải có hộp gợi ý Bài 0 (nếu chưa ẩn) và hộp **Luyện thêm** (Lật thẻ, Kiểm tra, Danh sách từ).
  - **4 màn học theo nhóm**: **Làm quen** (chữ lớn, pinyin tô 5 thanh, Hán Việt, `Nghe` / `Nghe chậm`, ô Từng chữ bấm xem chi tiết, ô Câu ví dụ HSK 1–3 từ `data/examples-zh-hsk1.js`, `hsk2.js`, `hsk3.js`, nhảy nhanh từ trong nhóm) → **Viết** (ô chữ mễ `米`, đếm nét, Xem mẫu, không cho qua nếu chưa viết xong) → **Kiểm tra** (mặc định trắc nghiệm Dễ; câu sai hỏi lại 1 lần ở cuối nhóm, không ghi lỗi lặp) → **Xong nhóm** (điểm ngay lần đầu, thanh tiến độ bài, danh sách từ + nhãn `Nhớ`/`Ôn sớm`, nút sang nhóm/bài kế tiếp). Công tắc **Tự động thêm chữ Hán vào lịch ôn** (`zhAutoChars`) được chuyển sang trang **Chữ Hán**.
- **Bài 0: Pinyin & Thanh điệu (`data/pinyin-zh.js`, `js/views/pinyin.js`)**: dành cho người mới bắt đầu (`#learn/pinyin`), gồm 6 màn hướng dẫn (âm tiết pinyin, 4 thanh + thanh nhẹ kèm đồ thị cao độ SVG theo màu thanh, phụ âm đầu dễ nhầm, vần đặc biệt `ü`/`i`/`er`, quy tắc biến thanh, cách gõ pinyin trong app) và bài tập nghe 14 câu (đạt ≥ 80% hoàn thành, không tạo thẻ FSRS). Lần đầu vào chế độ tiếng Trung có hộp hỏi nhanh "Bạn đã biết pinyin chưa?".
- **Trang Hôm nay tiếng Trung (`js/core/forecast.js`, `js/views/today.js`)**:
  - **Mục tiêu hôm nay**: vòng tròn SVG 2 màu (trái = ôn tập, phải = học bài, giữa `x/2 việc`), 2 dòng trạng thái ôn / học bài, và 1 nút duy nhất tự nối ôn rồi sang bài đang học (học theo bài, không hiện số từ mới hay thời gian ước tính).
  - **Lịch ôn tuần này**: số từ + số phút + từ quá hạn, 7 ô ngày (`Nghỉ`/`Nhẹ`/`Vừa`/`Nặng`), bấm ô Hôm nay để ôn ngay, 2 hộp giải thích.
  - **Chặng đường học**: tính theo số bài xong (`x/y`), con đường 7 cấp HSK 1–9, 4 nút xem thử **1 / 2 / 3 / 5 bài/tuần** (không ghi đè tiến độ).
  - **Từ khó (`js/views/hardcheck.js`)**: từ sai ≥ 2 lần trong 30 ngày kèm chip lý do (`Nhầm với …`, `Sai thanh`, `Quên cách đọc`, `Quên nghĩa`, `Quên khi ôn`) và 3 chấm `●●●` (đúng 3 ngày liền thì ra khỏi danh sách); nút kiểm tra riêng **không đổi lịch ôn FSRS**. Các khối chuỗi ngày, lịch nhiệt, huy hiệu, ngữ pháp và chữ Hán của ngày giữ nguyên.
- **Từ vựng (`data/vocab-zh-hsk1.js` … `hsk7-9.js`)**: đủ **11.000 từ HSK 1–9** theo đại cương HSK 3.0 bản 2025 (HSK 1: 300, HSK 2: 200, HSK 3: 500, HSK 4: 1.000, HSK 5: 1.600, HSK 6: 1.800, HSK 7–9: 5.600).
- **Kiểm tra gõ pinyin (`js/core/pinyin.js`)**: chấp nhận cả pinyin có dấu (`nǐhǎo`), số thanh (`ni3hao3`) và không dấu (`nihao`).
- **Pinyin trên chữ (`vendor/pinyin-pro.js`)**: tự động hiện pinyin nhỏ phía trên từng chữ Hán trong câu ví dụ Ngữ pháp và Luyện nghe (tắt/bật bằng công tắc "Hiện pinyin").
- **Chữ Hán & Bộ thủ (`data/hanzi-zh.js`, `data/hanzi-zh-hsk4-6.js`, `data/hanzi-zh-hsk7-9.js`, `data/radicals-zh.js`, `vendor/hanzi-writer.min.js`)**: 2 tab **Chữ** (3.088 chữ Hán HSK 1–9: 655 HSK 1–3 + 1.285 HSK 4–6 + 1.148 HSK 7–9; lọc trạng thái, tìm theo chữ/pinyin/Hán Việt, tô màu 5 thanh điệu, ô thành phần bấm được, **💡 Cách nhớ** 2 dòng, **▶ Xem nét**, **✍ Luyện viết** trên lưới 田) và **Bộ thủ** (214 bộ thủ Khang Hy kèm biến thể giản thể).
- **Ngữ pháp & Nghe (`data/grammar-zh.js`, `data/grammar-zh-detail.js`, `data/dialogs-zh-hsk1.js`, `dialogs-zh-hsk2.js`, `dialogs-zh-hsk3.js`, `js/core/zhseg.js`, `js/views/grammar.js`, `js/views/listen-zh.js`)**: gộp thành 2 tab:
  - **Ngữ pháp** (HSK 1–3, 66 mẫu): cột trái chọn bài gọn 1 dòng (tự mở bài đang học), cột phải hiện đủ 6 khối (công thức tô màu theo vai, 3 dạng câu bấm nghe, giải thích, 3 ví dụ kèm `▶`/`🐢`, lỗi hay gặp, luyện xếp chữ tại chỗ) cùng nút Mẫu trước / Mẫu sau và kiểm tra bài.
  - **Nghe** (50 hội thoại HSK 1–3: HSK 1 15 bài, HSK 2 15 bài, HSK 3 20 bài; giọng trình duyệt vai A/B khác nhau, không dùng micro): học qua 3 bước **Nghe hiểu** (nghe cả đoạn, trả lời 2 câu) → **Nghe và đọc** (lời thoại, ẩn pinyin/nghĩa, bấm từ xem nghĩa & nghe giọng người thật) → **Nghe điền từ** (che câu chưa làm, 4 ô chọn, bấm đáp án nghe giọng người thật). Lưu tiến độ qua `progress.recordListen`. (Trang Luyện nghe JLPT của tiếng Nhật giữ nguyên ở `js/views/listen.js`.)
- **Giọng đọc người thật (`audio/zh/`, `data/audio-zh.js`)**: phát âm từ và chữ đơn tiếng Trung bằng file `.mp3` cục bộ bản `24k-abr` từ [hugolpz/audio-cmn](https://github.com/hugolpz/audio-cmn) (CC BY-SA 4.0, xem `vendor/audio-cmn.LICENSE.md`), chạy hoàn toàn offline; từ chưa có file tự động chuyển về giọng trình duyệt. Sinh lại bằng `node tools/hsk/build-audio.js`.
- **Nguồn dữ liệu & giấy phép**:
  - Danh sách từ HSK 1–9 đại cương 2025: [becky82/mteh](https://github.com/becky82/mteh/tree/main/sources/HSK3.1)
  - Bảng pinyin: [ivankra/hsk30](https://github.com/ivankra/hsk30) (MIT); từ thiếu điền tay hoặc ghép từ MakeMeAHanzi.
  - Nghĩa tiếng Việt HSK 4–6: tra theo từ hoàn chỉnh từ [CC-CEDICT](https://www.mdbg.net/chinese/dictionary?page=cc-dict) (CC BY-SA 4.0) và dịch sang tiếng Việt bằng `python tools/hsk/translate-vi.py`.
  - Pinyin theo ngữ cảnh: [pinyin-pro](https://github.com/zh-lx/pinyin-pro) 3.29.5 (MIT, `vendor/pinyin-pro.LICENSE`).
  - Xem nét & luyện viết: [Hanzi Writer](https://github.com/chanind/hanzi-writer) 3.7.3 (MIT, `vendor/hanzi-writer.LICENSE`) + dữ liệu nét `hanzi-writer-data` (Arphic PL, `vendor/hanzi-writer-data.ARPHICPL.TXT`).
  - Thứ tự nét, bộ thủ & nguồn gốc chữ: [MakeMeAHanzi](https://github.com/skishore/makemeahanzi) (Arphic PL / LGPL, `vendor/makemeahanzi-LICENSE.txt`, `vendor/makemeahanzi-LGPL.txt`). Sinh lại bằng `tools/hsk/build-*.py`, `tools/hsk/build-hanzi-extra.py` và `tools/hsk/build-hanzi-libs.js`.
  - Âm Hán Việt mở rộng (HSK 4–9): [Unicode Unihan](https://www.unicode.org/reports/tr38/) trường `kVietnamese` (Unicode License).
  - Nghĩa tiếng Việt và cách phân bổ 15 bài + bổ sung: soạn lại để tự học, không chép nội dung sách bản quyền. Sinh lại bằng `python tools/hsk/build-hsk1.py`.
