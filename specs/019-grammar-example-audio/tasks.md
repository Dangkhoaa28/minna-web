# Danh sách việc: MP3 câu ví dụ Ngữ pháp

- Commit nhỏ bằng tiếng Việt (feat:/test:/docs:/chore:). KHÔNG push.
- File `audio/gram/**`, `data/audio-grammar.js`, `tools/tts_grammar.py`, `tools/tts-grammar-cache.json` đã có sẵn: commit nguyên trạng, KHÔNG sửa.

## Giai đoạn 0: Dữ liệu
- [x] T001 Commit file âm thanh + manifest + script có sẵn (`chore: thêm file MP3 câu ví dụ ngữ pháp`)
- [x] T002 `index.html` nạp `data/audio-grammar.js`

## Giai đoạn 1: Hàm dùng chung
- [x] T003 `components.js`: `manifestUrl`, `speakSentence` (có đọc chậm), `grammarAudioUrl`, `speakGrammar`; `speakExample` dùng lại; test SC-001, SC-002, SC-003

## Giai đoạn 2: Trang Ngữ pháp
- [x] T004 `grammar.js`: nút 🔊 danh sách, `speakGrammarSentence` (▶, 🐢, 3 dạng câu), xếp chữ đúng, bài kiểm tra → `speakGrammar`

## Hoàn thiện
- [x] T005 Kiểm tra tay SC-004, SC-005, SC-006 (máy tính + khổ điện thoại)
- [x] T006 `node tests/core.test.js` qua hết; cập nhật README; đánh dấu xong spec

## Ghi chú
