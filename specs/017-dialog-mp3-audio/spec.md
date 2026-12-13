# Spec 017: Phát MP3 giọng Microsoft cho Nghe hội thoại (Trung + Nhật)

**Nhánh**: `001-chinese-language` (làm tiếp trên nhánh hiện tại, không tạo nhánh mới)
**Ngày**: 2026-12-09
**Trạng thái**: Sẵn sàng làm
**Làm sau**: spec 016

## Yêu cầu của chủ dự án (nguyên văn)

> làm cách 3 đi nhưng mà bạn làm data đi

(Cách 3: tạo sẵn file MP3 cho mọi câu hội thoại bằng giọng Microsoft Neural, để kèm trong app thay cho giọng trình duyệt.)

## Vì sao

Giọng trình duyệt (`speechSynthesis`) mỗi máy một kiểu: có máy không có giọng Trung/Nhật, có máy giọng rất máy móc, hai vai A/B nhiều khi cùng một giọng. File MP3 làm sẵn thì máy nào cũng nghe giống nhau, mỗi nhân vật một giọng nam/nữ rõ ràng.

## Dữ liệu đã làm sẵn (chỉ dùng, KHÔNG sinh lại, KHÔNG sửa)

| Đường dẫn | Nội dung |
|---|---|
| `audio/dlg/zh/<bài>-<câu>.mp3` | 298 câu tiếng Trung, bài 1001–3020 (HSK 1–3) |
| `audio/dlg/ja/<bài>-<câu>.mp3` | 750 câu tiếng Nhật, bài 1–233 (N5–N2) |
| `data/audio-dialogs.js` | danh sách file: `window.DIALOG_AUDIO` |
| `tools/tts_dialogs.py` | script đã dùng để sinh (chỉ để chạy lại khi sửa hội thoại) |
| `tools/tts-dialogs-cache.json` | mã băm từng câu, để script biết câu nào cần sinh lại |

- `<câu>` là số thứ tự câu trong `lines`, đánh từ 0, luôn 2 chữ số: bài 1001 câu đầu là `audio/dlg/zh/1001-00.mp3`, bài 5 câu thứ ba là `audio/dlg/ja/5-02.mp3`.
- `window.DIALOG_AUDIO = { base: "audio/dlg/", zh: { "1001": [1,1,1,1], ... }, ja: { "1": [1,1,1,1,1,1], ... } }`. Mảng theo thứ tự câu: `1` là có file, `0` là không có (khi đó dùng giọng trình duyệt như cũ).
- Giọng: tiếng Trung An = Xiaoxiao (nữ), nữ khác = Xiaoyi, nam = Yunxi (hai vai đều nam thì vai B = Yunyang). Tiếng Nhật nữ = Nanami, nam = Keita (vai cùng giới thứ hai đổi cao độ). Tốc độ sẵn chậm hơn bình thường (zh −15%, ja −10%). Mono 32 kbps.
- Tiếng Nhật đọc câu chữ Hán (ngữ điệu tự nhiên hơn bản kana), riêng tên riêng trong `n` đọc theo furigana.

## A. Nạp danh sách file

- `index.html`: thêm `<script src="data/audio-dialogs.js?v=20261209a"></script>` ngay trước dòng `data/dialogs-zh-hsk1.js`.

## B. Hàm dùng chung phát MP3 câu hội thoại

Thêm vào `js/ui/components.js` (cạnh hàm tìm mp3 AUDIO_ZH hiện có) một hàm nhỏ, ví dụ `Minna.ui.dialogAudioUrl(lang, lessonId, lineIdx)`:
- Trả về `DIALOG_AUDIO.base + lang + '/' + lessonId + '-' + (lineIdx 2 chữ số) + '.mp3'` khi `DIALOG_AUDIO[lang][lessonId][lineIdx] === 1`; ngược lại trả `null`.
- Không fetch, không kiểm tra file bằng mạng: chỉ dựa vào `DIALOG_AUDIO`, để chạy được khi nhấp đúp `index.html` (`file://`).

## C. `listen-zh.js` và `listen-ja.js` phát MP3 trước, giọng trình duyệt sau

Hai file có hàm `sayLine(text, role, opts)` giống nhau. Sửa như sau (giữ nguyên chữ ký cũ cho các chỗ gọi đọc một từ, ví dụ nút đọc tên riêng):
- Thêm tham số vị trí câu, ví dụ `sayLine(text, role, opts)` với `opts.lineIdx` (và bài lấy từ `state.lesson`). Mọi chỗ đọc **một câu** của hội thoại (Phát cả bài, bấm vào câu, nút đọc lại, đọc chậm, bước Nghe điền từ) truyền `lineIdx`.
- Có URL MP3 → phát bằng một đối tượng `Audio` dùng chung (tạo một lần). Đọc chậm (`opts.slow`): `audio.playbackRate = 0.75` và `preservesPitch = true`. Đọc thường: `playbackRate = 1` (file đã chậm sẵn).
- Promise trả về giống hệt hiện nay: resolve khi `ended`; khi `error` hoặc `play()` bị từ chối thì **đọc lại câu đó bằng giọng trình duyệt** (code cũ) rồi mới resolve. Như vậy thiếu file vẫn nghe được.
- `stop()` phải dừng cả MP3 (`pause()`, `currentTime = 0`) ngoài `speechSynthesis.cancel()`. Mã `playToken` giữ nguyên cách dùng để bấm Dừng/chuyển bài không bị đọc chồng.
- Đọc **từ đơn** (nút đọc tên riêng, từ trong câu) vẫn như cũ, không đổi.
- Không sửa file `data/dialogs-*.js` (kể cả dòng chú thích "Không có file âm thanh" trong `dialogs-ja-n5.js`).

## D. Ngoài phạm vi

- Không đổi giao diện, không thêm nút. Không đổi tiến độ (`SCHEMA_VERSION`, khoá `jad:`, `zhd:`...).
- Không sinh lại, không sửa file mp3 hay `data/audio-dialogs.js`. Thấy câu đọc sai thì ghi số bài + số câu vào "Ghi chú" cuối `tasks.md`.
- Câu ví dụ (`examples-*.js`) và phát âm từ vựng: giữ như cũ.

## Tiêu chí kiểm tra

- **SC-001** (test): `DIALOG_AUDIO.zh` có đúng mọi bài của `ZH_DIALOGS`, `DIALOG_AUDIO.ja` có đúng mọi bài của `JA_DIALOGS`, và độ dài mảng mỗi bài bằng `lines.length`.
- **SC-002** (test, Node đọc ổ đĩa): mọi ô `1` trong `DIALOG_AUDIO` có file mp3 tương ứng tồn tại và lớn hơn 1 KB.
- **SC-003** (test): `dialogAudioUrl('zh', 1001, 0) === 'audio/dlg/zh/1001-00.mp3'`, `dialogAudioUrl('ja', 5, 2) === 'audio/dlg/ja/5-02.mp3'`, bài không có trả `null`.
- **SC-004** (tay, `file://`): tiếng Trung bài 1001 và tiếng Nhật bài 1, 30, 120, 220: Phát cả bài nghe hai giọng nam/nữ khác nhau, dòng đang đọc sáng đúng câu, hết bài tự dừng.
- **SC-005** (tay): bấm Dừng giữa bài thì im ngay; chuyển bài khi đang phát không bị đọc chồng; nút đọc chậm chậm hơn rõ rệt.
- **SC-006** (tay): đổi tên tạm một file mp3 (vd `1001-01.mp3`) → câu đó vẫn đọc được bằng giọng trình duyệt, các câu khác vẫn MP3. Xong đổi tên lại.
- **SC-007**: `node tests/core.test.js` qua hết, kể cả test cũ.
