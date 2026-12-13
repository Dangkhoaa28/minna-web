# Kế hoạch kỹ thuật: Spec 018

## Bối cảnh

- Vanilla JS, không build, không module, chạy bằng `file://`. Mọi thứ nằm trong `window.Minna`.
- File MP3 (`audio/ex/`), `data/audio-examples.js`, `tools/tts_examples.py`, `tools/tts-examples-cache.json` đã có sẵn trong thư mục app. Chỉ dùng, không sinh lại.
- `new Audio(url)` với đường dẫn tương đối chạy được trên `file://`.

## Các bước

1. **Commit phần đã sửa sẵn** trong `js/views/session.js` (nút câu ví dụ + ẩn nút nghe dưới cùng) và dữ liệu âm thanh.
2. **Nạp dữ liệu** (`index.html`): một thẻ `<script>` cho `data/audio-examples.js` sau `data/audio-dialogs.js`.
3. **`components.js`**: `fnv1a`, `exampleAudioUrl`, `speakExample` (dùng chung `currentAudio` với `speak`, dự phòng `speakTts`). Test SC-001..003.
4. **Đổi các nút câu ví dụ từ vựng** sang `speakExample` (session.js `say-ex`, rồi grep `ex[` / `JA_EXAMPLES` / `ZH_EXAMPLES` trong `js/views` và `js/ui`).
5. **Hôm nay tiếng Nhật theo bài đang học**: `session.js` (`newWords`, `dailyCount`, `thenGuided`) rồi `today.js` (nút Mục tiêu, `#t-start`, `#t-learn`, chữ kế hoạch). Mục tiêu: mọi nhánh `isZh` chỉ còn khi thật sự khác nhau giữa hai thứ tiếng. Test SC-004.
6. **Kiểm tra tay** SC-005..007 trên máy tính và khổ điện thoại.
7. **README**: ghi "câu ví dụ đọc bằng MP3 giọng Microsoft (audio/ex/), thiếu file thì dùng giọng trình duyệt", cách chạy lại `tools/tts_examples.py` khi sửa câu ví dụ; ghi trang Hôm nay tiếng Nhật học theo bài đang chọn ở trang Học.

## Rủi ro

- `learnLessons` cũ của người dùng vẫn còn bài 1: sau sửa không còn ảnh hưởng vì chỉ dùng `jaCurrent`.
- Người dùng chưa từng chọn bài (`jaCurrent` trống): `currentLesson()` lấy bài đầu chưa xong trong `learnLessons` (mặc định [25]) như trước; chấp nhận.
- Dung lượng `audio/ex/` khoảng 100 MB: chỉ tải khi bấm nút, không ảnh hưởng tốc độ mở app.
