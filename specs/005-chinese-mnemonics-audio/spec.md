# Đặc tả: Cách nhớ chữ Hán có hình + giọng đọc người thật (tiếng Trung)

**Nhánh tính năng**: `005-chinese-mnemonics-audio`
**Ngày tạo**: 2026-12-03
**Trạng thái**: Chờ chủ dự án duyệt
**Yêu cầu gốc**: chủ dự án báo phần 💡 Cách nhớ bên tiếng Trung có vấn đề và hỏi có gợi ý tượng hình không; đồng ý đề xuất của Claude (hình cho chữ tượng hình, viết lại câu Cách nhớ, sửa nghĩa sai, rà HSK 1 trước) và gộp thêm giọng đọc người thật (audio-cmn).
**Liên quan**: sửa dữ liệu `s`, `e` do spec 002 sinh ra. Chỉ chế độ tiếng Trung; tiếng Nhật không đổi.

## Hiện trạng (đã kiểm tra trên bản ở Downloads\minna-web)

- `data/hanzi-zh.js`: 655 chữ đều có `s` (Cách nhớ) và `e`: 71 `tuong-hinh`, 290 `hoi-y`, 294 `hinh-thanh`.
- `data/makemeahanzi-zh.js` (`MMAH_ZH`): `ety.type` = 63 pictographic, 219 ideographic, 294 pictophonetic, **79 chữ không có ety**. Có `ety.hint` tiếng Anh tả hình gốc (人 "The legs of a human being", 山 "Three mountain peaks", 女 "A woman turned to the side", 鱼 "A fish swimming upwards"…) nhưng chưa được dùng.
- Lỗi nội dung:
  - Câu tượng hình là một mẫu chung vô nghĩa, tách chữ thành nét: 口 "mô phỏng hình dáng gắn với ý 'miệng' (qua 冂 + 一)".
  - Câu hội ý chỉ ghép tên thành phần, không thành chuyện: 休 "亻 + 木 → nghĩa 'nghỉ'".
  - Sai nghĩa: 好 ghi "thích" (đúng: tốt/hay). Có thể còn chữ khác lấy nhầm nghĩa phụ.
  - 79 chữ không có ety vẫn bị gán `hoi-y` với câu kiểu 业 "kết hợp từ 一 mở rộng thành nghĩa nghề nghiệp".
- `js/ui/kanji-panel.js` nhánh `isZh` không có mục "📜 Nhìn hình nhớ chữ". Dữ liệu hình sẵn có: `data/pictures.js` (`PICTURES`, `PICTURE_ALIAS`) khớp **72** chữ tiếng Trung; `data/strokeart.js` (`STROKE_ART`) khớp 55 chữ.
- Phát âm: `js/ui/components.js` › `speak()` chỉ dùng Web Speech API (`zh-CN`, rate 0.9). Chất lượng tuỳ máy, có máy không có giọng tiếng Trung.

## Kịch bản người dùng

### Câu chuyện 1: Nhìn hình nhớ chữ tượng hình (P1)

Mở chữ 山 ở tiếng Trung, thấy mục **📜 Nhìn hình nhớ chữ**: hình vẽ gốc (núi ba đỉnh) đặt cạnh chữ, giống bên tiếng Nhật, kèm câu "Ba đỉnh núi nhô lên → 山 núi".

1. 72 chữ có hình trong `PICTURES` (hoặc `STROKE_ART`) hiện hình.
2. Chữ giản thể khác dạng phồn thể/kanji (马 vs 馬, 鱼 vs 魚, 车 vs 車, 门 vs 門…): chỉ dùng hình nếu hình vẽ khớp dạng chữ; nếu không, ghi rõ "Hình gốc của dạng phồn thể 馬" bên dưới hình.
3. Chữ không có hình: không hiện mục này (không để khung trống).

### Câu chuyện 2: Câu Cách nhớ dễ hiểu, đúng nghĩa (P1)

1. **Tượng hình**: câu tả hình gốc bằng tiếng Việt từ `ety.hint`, không tách nét. Ví dụ: 人 "Hai chân người đang bước", 山 "Ba đỉnh núi nhô lên", 口 "Cái miệng đang mở", 女 "Người phụ nữ ngồi nghiêng, hai tay đan trước ngực", 鱼 "Con cá bơi ngược lên: đầu, mình có vảy, đuôi".
2. **Hội ý**: câu chuyện ngắn nối các thành phần thành nghĩa. Ví dụ: 休 "Người (亻) tựa gốc cây (木) → nghỉ ngơi", 明 "Mặt trời (日) + mặt trăng (月) cùng chiếu → sáng", 好 "Mẹ (女) bế con (子) → điều tốt đẹp".
3. **Hình thanh**: giữ dạng "bộ X (nghĩa) chỉ nghĩa + Y (pinyin) gợi âm", thêm ghi chú "âm gần" khi âm của Y khác âm của chữ (些 ← 此 cǐ, đọc xiē).
4. **Không rõ nguồn gốc** (79 chữ không có ety): không gán nhãn loại cấu tạo; câu dạng "Ghép từ A (nghĩa) + B (nghĩa)" kèm một câu mẹo nhớ tự soạn nếu nghĩ được; nhãn hiển thị "Cách nhớ" (không có "Hội ý").
5. Mọi câu dùng nghĩa chính của chữ (`HANZI_ZH[ch].vi` đã rà), không lấy nghĩa phụ.
6. Thứ tự rà: **HSK 1 rà tay 100%** trước (khoảng 250 chữ), sau đó HSK 2, HSK 3, rồi các cấp sau.

### Câu chuyện 3: Giọng đọc người thật cho từ và chữ (P1)

Bấm 🔊 ở từ hoặc chữ tiếng Trung: nếu có file thu âm người thật thì phát file đó, nếu không thì dùng giọng trình duyệt như hiện nay.

1. Từ có trong bộ audio-cmn (ví dụ 你好, 学生): phát mp3 người thật.
2. Chữ đơn: phát file chữ (thư mục hsk) hoặc file âm tiết có thanh (`cmn-{pinyin có số thanh}.mp3`).
3. Từ HSK 3.0 không có file: dùng Web Speech như cũ, không báo lỗi.
4. Câu ví dụ, ngữ pháp, luyện nghe: vẫn dùng Web Speech.
5. Chạy được khi mở `index.html` bằng nhấp đúp (thẻ `Audio` phát file mp3 cục bộ, không fetch).
6. Không có mạng vẫn phát được.

### Trường hợp đặc biệt

- Tên file có chữ Hán: dùng `encodeURI` khi gán `audio.src`; kiểm tra trên Windows.
- Phát âm liên tiếp nhanh: dừng file đang phát trước khi phát file mới (và gọi `speechSynthesis.cancel()`).
- Tắt tiếng / không có loa: không ảnh hưởng gì khác.

## Yêu cầu chức năng

- **FR-001**: Ô chữ Hán ở `zh` có mục "📜 Nhìn hình nhớ chữ" cho chữ có hình trong `PICTURES`/`STROKE_ART` (dùng lại hàm vẽ của nhánh tiếng Nhật), có ghi chú khi hình là dạng phồn thể.
- **FR-002**: Viết lại `tools/hsk/build-mnemonics.py` (hoặc tạo bản mới) để: tượng hình dùng `ety.hint` dịch sang tiếng Việt; hội ý thành câu chuyện; hình thanh có ghi chú "âm gần"; chữ không có ety không gán `e` (hoặc `e: ''`).
- **FR-003**: Thêm file rà tay `tools/hsk/mnemonics-override.json` (`{ "字": { "s": "...", "e": "...", "vi": "..." } }`), script ưu tiên dữ liệu trong file này. HSK 1 có override đầy đủ.
- **FR-004**: Sửa các chữ sai nghĩa (bắt đầu từ 好), ghi danh sách chữ đã sửa vào báo cáo.
- **FR-005**: Chép bộ audio-cmn (github hugolpz/audio-cmn, CC BY-SA) bản `24k-abr`, chỉ các file cần cho từ và chữ đang có trong `data/vocab-zh-*.js` và `data/hanzi-zh.js`, vào `audio/zh/hsk/` và `audio/zh/syllabs/`. Ghi giấy phép và người thu âm vào `vendor/audio-cmn.LICENSE.md` và README.
- **FR-006**: Tạo `data/audio-zh.js` (`window.AUDIO_ZH = { words: { "你好": 1, … }, syllables: { "ni3": 1, … } }`) liệt kê file có sẵn, sinh bằng `tools/hsk/build-audio.js`.
- **FR-007**: `speak()` ở `zh`: có file từ → phát; chữ đơn có file chữ hoặc file âm tiết → phát; không có → Web Speech. Câu dài vẫn Web Speech.
- **FR-008**: Không fetch, chạy `file://`; tiếng Nhật không đổi; không đổi định dạng tiến độ.

## Tiêu chí thành công

- **SC-001**: 0 câu Cách nhớ còn dạng mẫu "mô phỏng hình dáng gắn với ý" hoặc "→ gợi ý nghĩa" trơn (test quét).
- **SC-002**: 100% chữ HSK 1 có override rà tay; chữ không có ety không mang nhãn Hội ý (test).
- **SC-003**: 72 chữ có hình hiện mục Nhìn hình nhớ chữ (test đếm + thử tay).
- **SC-004**: Bấm 🔊 ở 10 từ HSK 1 → phát giọng người thật; từ không có file → giọng trình duyệt (thử tay).
- **SC-005**: Tỉ lệ từ HSK 1–3 có file thu âm được ghi trong báo cáo; dung lượng thư mục `audio/zh/` được ghi trong báo cáo.
- **SC-006**: `node tests/core.test.js` qua hết; tiếng Nhật không đổi.

## Làm rõ

- Q: Có cần vẽ hình mới cho chữ chưa có hình không? → A: Không trong spec này; chỉ dùng 72 hình sẵn có.
- Q: Chép toàn bộ audio-cmn? → A: Không. Chỉ file cần cho từ/chữ đang có, bản 24k-abr cho nhẹ.
- Q: Câu ví dụ có dùng ghép file âm tiết không? → A: Không, nghe rời rạc; vẫn dùng giọng trình duyệt.
