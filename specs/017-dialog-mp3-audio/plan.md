# Kế hoạch kỹ thuật: Spec 017

## Bối cảnh

- Vanilla JS, không build, không module, chạy bằng `file://`. Mọi thứ nằm trong `window.Minna`.
- File MP3 và `data/audio-dialogs.js` đã có sẵn trong thư mục app. Chỉ dùng, không sinh lại.
- `<audio>` / `new Audio(url)` với đường dẫn tương đối chạy được trên `file://` (không phải fetch).

## Các bước

1. **Mốc so sánh**: chụp trang Nghe zh (bài 1001) và ja (bài 1) trước khi sửa.
2. **Nạp dữ liệu** (`index.html`): một thẻ `<script>` cho `data/audio-dialogs.js` trước các file `dialogs-*`.
3. **Hàm `dialogAudioUrl`** trong `js/ui/components.js`, xuất ra `Minna.ui`. Test SC-001, SC-002, SC-003 trong `tests/core.test.js` (SC-002 dùng `fs.existsSync` / `fs.statSync`).
4. **`listen-zh.js`**, rồi **`listen-ja.js`** (sửa giống nhau):
   - `let audioEl = null;` + `function getAudio()` tạo `new Audio()` một lần, `preload = 'auto'`.
   - `sayLine` → nếu có URL thì `playMp3(url, opts)`; lỗi → gọi phần giọng trình duyệt cũ (tách thành `sayTts`).
   - `playMp3` trả Promise; gỡ handler cũ trước khi gán mới; so `myToken === playToken` như `sayTts`.
   - `stop()`: thêm `if (audioEl) { audioEl.pause(); audioEl.currentTime = 0; }` và resolve Promise đang chờ (để vòng `playAll` thoát).
   - Mọi chỗ gọi `sayLine(line..., { slow })` cho một câu → thêm `lineIdx`.
5. **Kiểm tra tay** SC-004, SC-005, SC-006 trên máy tính và khổ điện thoại.
6. **README**: mục Nghe hội thoại ghi "đọc bằng file MP3 giọng Microsoft (audio/dlg/), thiếu file thì dùng giọng trình duyệt"; ghi cách chạy lại `tools/tts_dialogs.py` khi sửa hội thoại.

## Rủi ro

- Trình duyệt chặn tự phát âm thanh: chỉ phát sau khi người dùng bấm nút (đã đúng như hiện nay).
- Safari/iOS: `playbackRate` có thể không giữ cao độ ở bản cũ; chấp nhận.
