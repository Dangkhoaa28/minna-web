# Kế hoạch: Cách nhớ có hình + giọng người thật

**Nhánh**: `005-chinese-mnemonics-audio` | **Đặc tả**: [spec.md](./spec.md)

## Đối chiếu hiến pháp
- Không build, `file://`: hình là SVG nội tuyến đã có; audio phát bằng `new Audio('audio/zh/hsk/cmn-…mp3')` (được phép với file cục bộ).
- Không mất tiến độ: chỉ đổi dữ liệu `s`, `e`, không đổi định dạng tiến độ.
- Nguồn rõ ràng: audio-cmn CC BY-SA ghi nguồn; hình dùng lại dữ liệu sẵn có.

## Thiết kế

### 1. Hình tượng hình (`js/ui/kanji-panel.js`)
- Tách phần vẽ "📜 Nhìn hình nhớ chữ" của nhánh tiếng Nhật thành hàm dùng chung `pictureSection(ch)` (tra `PICTURE_ALIAS` → `PICTURES`, rồi `STROKE_ART`).
- Nhánh zh gọi hàm này; bảng phồn thể ↔ giản thể nhỏ (马馬, 鱼魚, 车車, 门門, 鸟鳥, 见見, 贝貝, 长長…) để thêm ghi chú khi hình là dạng phồn thể.

### 2. Cách nhớ (`tools/hsk/build-mnemonics.py`, `tools/hsk/mnemonics-override.json`, `data/hanzi-zh.js`)
- Đầu vào: `HANZI_ZH`, `MMAH_ZH`, `RADICALS`/`RADICALS_ZH` (nghĩa tiếng Việt của bộ), override.
- Sinh câu theo loại như spec; dịch `ety.hint` bằng bảng dịch trong script + rà tay.
- Override luôn thắng. HSK 1 override đầy đủ; HSK 2–3 override các chữ sai hoặc câu cứng.
- Nhãn: `e` = `tuong-hinh` | `hoi-y` | `hinh-thanh` | `''`. Panel hiện "Cách nhớ" không kèm loại khi `e` rỗng.

### 3. Giọng đọc (`audio/zh/`, `data/audio-zh.js`, `tools/hsk/build-audio.js`, `js/ui/components.js`)
- `build-audio.js`: đọc danh sách từ (`vocab-zh-*.js`) và chữ (`hanzi-zh.js`), chép file `24k-abr/hsk/cmn-{hanzi}.mp3` và `24k-abr/syllabs/cmn-{pinyin số}.mp3` có sẵn từ bản clone audio-cmn sang `audio/zh/…`, ghi `data/audio-zh.js`.
- `speak(word)` ở zh: tìm `AUDIO_ZH.words[text]` → phát; chữ đơn → `words[ch]` hoặc `syllables[pinyinSố]` (đổi pinyin dấu → số bằng `js/core/pinyin.js`) → phát; không có → Web Speech. Một biến `currentAudio` để dừng file cũ.

## File sẽ sửa/thêm
```
js/ui/kanji-panel.js            hàm pictureSection dùng chung, mục hình ở zh, nhãn e rỗng
js/ui/components.js             speak() phát mp3 trước, Web Speech dự phòng
data/hanzi-zh.js                s, e mới
data/audio-zh.js                mới
audio/zh/hsk/*.mp3, audio/zh/syllabs/*.mp3   mới (chỉ file cần)
tools/hsk/build-mnemonics.py    viết lại
tools/hsk/mnemonics-override.json mới
tools/hsk/build-audio.js        mới
vendor/audio-cmn.LICENSE.md     mới
index.html                      nạp data/audio-zh.js
tests/core.test.js              test SC-001, SC-002, SC-003, tra file audio
README.md                       nguồn audio, cách sinh lại dữ liệu
```
