# Kế hoạch triển khai: Công cụ chữ Hán cho chế độ tiếng Trung

**Nhánh**: `002-chinese-hanzi-tools` | **Ngày**: 2026-12-03 | **Đặc tả**: [spec.md](./spec.md)

## Tóm tắt

Nối 3 thư viện đã chép sẵn vào chế độ tiếng Trung: pinyin-pro để hiện pinyin trên câu, hanzi-writer cho ô chữ Hán (xem nét, luyện viết), makemeahanzi để sinh câu Cách nhớ và dữ liệu trang Bộ thủ tiếng Trung. Không đụng tới luồng tiếng Nhật.

## Bối cảnh kỹ thuật

- **Ngôn ngữ**: JavaScript thuần (script thường), HTML, daisyUI 5 + Tailwind browser. Python 3 / Node cho script sinh dữ liệu.
- **Thư viện**: pinyin-pro 3.29.5, hanzi-writer 3.7.3 (đã ở `vendor/`). Dữ liệu `data/hanzi-writer-zh.js`, `data/makemeahanzi-zh.js`.
- **Lưu trữ**: tiến độ `mnn-app-zh` (+ trường `zh` trên Supabase).
- **Test**: `node tests/core.test.js`.
- **Ràng buộc**: `file://`, không build, không fetch; tiếng Nhật không đổi.

## Đối chiếu hiến pháp

- I. Không build: đạt. Thư viện UMD, dữ liệu `window.X`.
- II. Không mất tiến độ: thêm `state.writing` có giá trị mặc định `{}`, tăng `SCHEMA_VERSION`, có bước chuyển và test.
- III. Lõi tách DOM: `pinyinRuby`, sinh danh sách bộ thủ zh, lưu luyện viết nằm ở `js/core/`, có test. Phần vẽ hanzi-writer ở `js/ui/`.
- IV. Nguồn rõ ràng: README ghi nguồn và giấy phép (MIT, Arphic PL, LGPL).
- V. Đơn giản: dùng lại `kanji-panel.js`, `radicals.js` thay vì viết trang mới.

## Thiết kế

### 1. Nạp file theo ngôn ngữ (`index.html`, `js/core/lang.js`)
- `vendor/pinyin-pro.js`, `vendor/hanzi-writer.min.js`, `data/makemeahanzi-zh.js` nạp bình thường (nhỏ).
- `data/hanzi-writer-zh.js` (1,5 MB): ngay sau `lang.js`, nếu `getCode() === 'zh'` thì `document.write('<script src="data/hanzi-writer-zh.js?v=..."><\/script>')` để đảm bảo nạp xong trước `main.js` (đồng bộ, chạy được với file://). Ở `ja` không nạp.

### 2. Pinyin trên chữ (`js/core/utils.js`, `js/views/grammar.js`, `js/views/listen.js`, `js/ui/kanji-panel.js`)
- `pinyinRuby(text)`: gọi `pinyinPro.pinyin(text, { type: 'all', toneSandhi: false })`, với mỗi phần tử: nếu `isZh` thì `<ruby>chữ<rt>pinyin</rt></ruby>`, ngược lại giữ ký tự (đã escape). Không có `pinyinPro` thì trả text đã escape.
- Grammar: `exampleBodyHtml` ở `zh` dùng `pinyinRuby(ex[0])` khi bật pinyin, bỏ dòng pinyin riêng (`ex[1]` vẫn giữ trong dữ liệu làm dự phòng).
- Listen: lời thoại và các lựa chọn khi hiện chữ dùng `pinyinRuby`.
- CSS: dùng lại lớp `.furi` sẵn có cho `rt`.

### 3. Ô chữ Hán (`js/ui/kanji-panel.js`, `js/ui/hanzi-writer.js` mới, `css/kanji.css`)
- `js/ui/hanzi-writer.js`: `Minna.ui.hanziWriter = { mount(el, ch), animate(), quiz(onDone) }`, bọc `HanziWriter.create(el, ch, { width, height, padding: 5, showOutline: true, strokeAnimationSpeed: 1, delayBetweenStrokes: 200, charDataLoader })`.
- Quiz: `writer.quiz({ showHintAfterMisses: 3, onMistake, onCorrectStroke, onComplete })`. Đếm nét đúng ngay lần đầu để ra "Đúng x/y nét".
- Ô viết có `touch-action: none` để ngón tay không cuộn trang.
- Không có dữ liệu → giữ `strokeSvg` hiện tại, ẩn nút.
- Hiện `e` (loại cấu tạo) và `s` (Cách nhớ) trong nhánh `isZh`.

### 4. Lưu luyện viết (`js/core/progress.js`)
- `state.writing = {}` mặc định cho trạng thái zh; hàm `recordWriting(ch, correct, total)`.
- Tăng `SCHEMA_VERSION`, bước chuyển: thêm `writing: {}` nếu thiếu. Cloud: đi theo trạng thái zh có sẵn.

### 5. Sinh Cách nhớ (`tools/hsk/build-mnemonics.py` mới → cập nhật `data/hanzi-zh.js`)
- Đọc `HANZI_ZH`, `MMAH_ZH`, `RADICALS` (để lấy tên Hán Việt và nghĩa tiếng Việt của bộ).
- Theo `ety.type`:
  - `pictographic` → `e: 'tuong-hinh'`, "Tượng hình: <hint dịch>."
  - `ideographic` → `e: 'hoi-y'`, "Hội ý: A (nghĩa) + B (nghĩa) → <nghĩa chữ>."
  - `pictophonetic` → `e: 'hinh-thanh'`, "Hình thanh: bộ <semantic> (nghĩa) chỉ nghĩa + <phonetic> (<pinyin>) gợi âm <pinyin chữ>."
  - Thiếu `ety`: dựa vào `dec`, xếp `hoi-y`.
- Dịch nghĩa thành phần: ưu tiên `HANZI_ZH[x].vi`, rồi `RADICALS` (theo `c`/`v`), cuối cùng dịch `def` tiếng Anh (bảng dịch trong script, rà tay).
- Ghi lại `data/hanzi-zh.js` giữ nguyên các trường cũ.

### 6. Bộ thủ tiếng Trung (`tools/hsk/build-radicals-zh.py` mới → `data/radicals-zh.js`; `js/views/radicals.js`)
- Bảng giản thể: 言→讠, 金→钅, 食→饣, 糸→纟, 貝→贝, 見→见, 車→车, 門→门, 馬→马, 鳥→鸟, 頁→页, 魚→鱼, 風→风, 長→长, 韋→韦, 齒→齿, 龍→龙, 麥→麦, 黽→黾, 齊→齐, 鹵→卤, 龜→龟.
- `window.RADICALS_ZH`: mảng theo định dạng `RADICALS` (n, c, v, st, hv, vi, s, k, p, pv) + `zs` (dạng giản thể), `hs` (chữ HSK chứa bộ, HSK 1 trước). Nét `p` của dạng giản thể lấy từ `HANZI_WRITER_DATA` nếu có.
- `radicals.js`: `const RADICALS = isZh ? (window.RADICALS_ZH || []) : (window.RADICALS || [])`, danh sách chữ dùng `hs` thay `ks`, ẩn tên tiếng Nhật `ja` ở zh.
- `lang.js`: bỏ `'radicals'` khỏi `disabledViews` của zh.

## Cấu trúc thay đổi

```
index.html                      sửa: nạp vendor + data zh
js/core/utils.js                sửa: pinyinRuby
js/core/progress.js             sửa: state.writing, SCHEMA_VERSION
js/core/lang.js                 sửa: bật radicals cho zh
js/ui/hanzi-writer.js           mới
js/ui/kanji-panel.js            sửa: nút Xem nét/Luyện viết, Cách nhớ, loại cấu tạo
js/views/grammar.js             sửa: pinyin ruby
js/views/listen.js              sửa: pinyin ruby
js/views/radicals.js            sửa: nguồn dữ liệu theo ngôn ngữ
css/kanji.css                   sửa: ô viết, nút
data/hanzi-zh.js                sửa: thêm s, e
data/radicals-zh.js             mới
tools/hsk/build-mnemonics.py    mới
tools/hsk/build-radicals-zh.py  mới
tests/core.test.js              thêm test
README.md                       sửa: nguồn, giấy phép, hướng dẫn
```

## Rủi ro

- pinyin-pro 326 KB nạp cả ở tiếng Nhật: chấp nhận được (nhỏ hơn kuromoji/furigana); nếu muốn có thể nạp theo ngôn ngữ như dữ liệu nét.
- Câu Cách nhớ sinh tự động có thể cứng: bắt buộc bước rà tay (T012).
- hanzi-writer trên iPhone cũ: kiểm tra cảm ứng thật.
