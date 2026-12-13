# Kế hoạch kỹ thuật: Spec 019

## Bối cảnh

- Vanilla JS, không build, chạy bằng `file://`. Mọi thứ trong `window.Minna`.
- MP3 (`audio/gram/`), `data/audio-grammar.js`, `tools/tts_grammar.py`, `tools/tts-grammar-cache.json` đã có sẵn trong thư mục app.
- Spec 018 đã có `fnv1a`, `exampleAudioUrl`, `speakExample` trong `js/ui/components.js`: dùng lại, không viết trùng.

## Các bước

1. **Commit dữ liệu có sẵn** (`chore: thêm file MP3 câu ví dụ ngữ pháp`).
2. **`index.html`**: nạp `data/audio-grammar.js` sau `data/audio-examples.js`.
3. **`components.js`**: tách `manifestUrl` + `speakSentence` (có `slow`), thêm `grammarAudioUrl`, `speakGrammar`; `speakExample` dùng lại `speakSentence`. Test SC-001..003.
4. **`grammar.js`**: đổi 4 chỗ đọc câu (C) sang `speakGrammar`, truyền chuỗi câu gốc.
5. **Kiểm tra tay** SC-004..006 trên máy tính và khổ điện thoại.
6. **README**: thêm dòng "câu ví dụ Ngữ pháp đọc bằng MP3 (audio/gram/), thiếu file thì dùng giọng trình duyệt; sửa câu ngữ pháp thì chạy lại `python tools/tts_grammar.py`".

## Rủi ro

- Băm sai chuỗi (đã làm sạch thay vì chuỗi gốc) → không tìm thấy file, rơi về giọng trình duyệt. SC-001/SC-004 bắt được lỗi này.
- `preservesPitch` không có trên Safari cũ: chấp nhận.
