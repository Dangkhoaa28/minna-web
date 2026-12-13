# Spec 019: MP3 giọng Microsoft cho câu ví dụ Ngữ pháp (Nhật + Trung)

**Nhánh**: `002-japanese-language` (làm tiếp trên nhánh hiện tại, không tạo nhánh mới)
**Ngày**: 2026-12-09
**Trạng thái**: Sẵn sàng làm
**Làm sau**: spec 018

## Yêu cầu của chủ dự án (nguyên văn)

> mục ngữ pháp các câu ví dụ trong đó âm thanh vẫn chưa đổi bạn có thể làm lại và giao task thay đổi cho antigravity task 019 ko

(Spec 018 mới đổi câu ví dụ **từ vựng** sang MP3. Trang **Ngữ pháp** vẫn đọc bằng giọng trình duyệt. Spec này làm giống 018 cho Ngữ pháp.)

## Dữ liệu đã làm sẵn (chỉ dùng, KHÔNG sinh lại, KHÔNG sửa)

| Đường dẫn | Nội dung |
|---|---|
| `audio/gram/ja/<hash>.mp3` | 509 câu ngữ pháp tiếng Nhật (giọng Nanami, −10%) |
| `audio/gram/zh/<hash>.mp3` | 405 câu ngữ pháp tiếng Trung (giọng Xiaoxiao, −15%) |
| `data/audio-grammar.js` | danh sách file: `window.GRAMMAR_AUDIO` |
| `tools/tts_grammar.py` | script đã dùng để sinh (chạy lại khi sửa câu ngữ pháp) |
| `tools/tts-grammar-cache.json` | mã băm từng câu, để script biết câu nào cần sinh lại |

- `<hash>` = `fnv1a(câu)` y hệt spec 018 (hàm `Minna.ui.components.fnv1a` đã có), băm trên **chuỗi câu đúng như trong dữ liệu** (không bỏ `{…}`, không cắt khoảng trắng).
- `window.GRAMMAR_AUDIO = { base: "audio/gram/", ja: [hash, ...], zh: [hash, ...] }`. Không có trong mảng = chưa có file.
- Câu đã có file:
  - ja: `ex[0]` của `GRAMMAR_MINNA1`, `GRAMMAR_MINNA`, `GRAMMAR_N3`, `GRAMMAR_N2` (đọc bản kana lấy từ `window.FURIGANA`).
  - zh: `ex[0]` của `GRAMMAR_ZH_HSK1..3`; trong `GRAMMAR_ZH_DETAIL`: `forms[i][0]`, `x[i][0]`, `fix[1][0]`, `ord[i][1]`.

## A. Nạp danh sách file

`index.html`: thêm `<script src="data/audio-grammar.js?v=20261209a"></script>` ngay sau dòng `data/audio-examples.js`.

## B. Hàm dùng chung trong `js/ui/components.js`

- `grammarAudioUrl(langCode, sentence)`: giống `exampleAudioUrl` nhưng đọc `window.GRAMMAR_AUDIO` (Set dựng lười, riêng với Set của EXAMPLE_AUDIO). Có hash → `base + langCode + '/' + hash + '.mp3'`, không có → `null`. Nên tách phần chung thành một hàm nhỏ `manifestUrl(manifest, cache, langCode, sentence)` để hai hàm dùng lại.
- `speakSentence(url, fallback, opts)`: tách phần phát MP3 trong `speakExample` (dừng âm cũ, `new Audio(url)`, `onerror`/`play().catch` → `fallback()` đúng một lần) ra dùng chung. Thêm `opts.slow`: `audio.playbackRate = 0.75; audio.preservesPitch = true;`. `speakExample` gọi lại hàm này, hành vi không đổi.
- `speakGrammar(langCode, sentence, opts)`: `url = grammarAudioUrl(...)`; fallback = cách đọc hiện nay của trang Ngữ pháp (zh đọc nguyên câu; ja bỏ `{…}` rồi đọc, như `speakGrammarSentence`), truyền `opts.slow` cho giọng trình duyệt.
- Xuất `grammarAudioUrl`, `speakGrammar` ra `Minna.ui.components` (và `Minna.ui.grammarAudioUrl` cho test).

## C. Các chỗ đọc câu trong `js/views/grammar.js` dùng `speakGrammar`

Truyền **chuỗi câu gốc** (chưa làm sạch) để băm khớp:
- Danh sách mẫu câu, nút 🔊 `data-say` + `data-ex` (khoảng dòng 553–556): `speakGrammar(code, ex[0])`.
- `speakGrammarSentence(rawText, slow)` (khoảng dòng 208, dùng cho `data-gz-say`: ví dụ, 3 dạng câu, nút 🐢 đọc chậm): đổi thân hàm thành `speakGrammar(code, rawText, { slow })`.
- Bài xếp chữ đúng (`ord[1]`, khoảng dòng 639): `speakGrammar(code, ord[1])`.
- Bài kiểm tra ngữ pháp (khoảng dòng 683, `ex[0]`): `speakGrammar(code, ex[0])`.
- Grep thêm `speak(` trong `grammar.js`: chỗ nào đọc **một câu** ngữ pháp thì đổi; đọc từ đơn thì giữ.
- `code` = `lang.getCode()`.

## D. Ngoài phạm vi

- Không sinh lại, không sửa mp3 / `data/audio-grammar.js` / `data/grammar*.js` / `data/furigana.js`. Câu đọc sai: ghi mã băm + câu vào "Ghi chú" cuối `tasks.md`.
- Không đụng `listen-*.js`, `audio/dlg/`, `audio/ex/`, phần câu ví dụ từ vựng của spec 018.
- Không đổi giao diện, không đổi tiến độ (`SCHEMA_VERSION`).

## Tiêu chí kiểm tra

- **SC-001** (test): mọi câu liệt kê ở "Câu đã có file" có hash nằm trong `GRAMMAR_AUDIO` tương ứng (không thiếu câu nào).
- **SC-002** (test, Node đọc ổ đĩa): mọi hash trong `GRAMMAR_AUDIO` có file mp3 tồn tại và lớn hơn 1 KB.
- **SC-003** (test): `grammarAudioUrl('ja', <ex[0] của mục đầu GRAMMAR_MINNA1>)` ra `audio/gram/ja/<hash>.mp3`; câu lạ trả `null`; `exampleAudioUrl` của 018 vẫn đúng như cũ.
- **SC-004** (tay, `file://`): tiếng Nhật trang Ngữ pháp bài 1, bài 30, một phần N3, một phần N2: bấm 🔊 câu ví dụ nghe giọng Microsoft. Tiếng Trung HSK 1 bài 1: nút ▶, nút 🐢 (chậm rõ, không méo tiếng), 3 dạng câu, xếp chữ đúng đều nghe MP3.
- **SC-005** (tay): đổi tên tạm 1 file trong `audio/gram/` → câu đó vẫn đọc bằng giọng trình duyệt. Xong đổi tên lại.
- **SC-006** (tay): câu ví dụ từ vựng (màn học từ mới) vẫn nghe MP3 như spec 018.
- **SC-007**: `node tests/core.test.js` qua hết, kể cả test cũ.
