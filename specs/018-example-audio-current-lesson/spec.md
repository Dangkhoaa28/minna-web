# Spec 018: MP3 câu ví dụ + trang Hôm nay học đúng bài đang chọn

**Nhánh**: `002-japanese-language` (làm tiếp trên nhánh hiện tại, không tạo nhánh mới)
**Ngày**: 2026-12-09
**Trạng thái**: Sẵn sàng làm
**Làm sau**: spec 017

## Yêu cầu của chủ dự án (nguyên văn)

> làm thành task 18 đi đồng thời chỗ hôm nay á kiểu như nhiều người ko muốn học n5 mà hc qua n4 á thì bài 26 bấm vào nó vẫn nhảy tới học bài 1 đề xuất cách fix thử tôi đồng ý thì làm taask 18

> làm cách A đi

(Phần 1: câu ví dụ đọc bằng MP3 giọng Microsoft giống hội thoại spec 017. Phần 2, cách A: trang Hôm nay tiếng Nhật học đúng "bài đang học" như trang Học và như tiếng Trung, chọn bài 26 thì học bài 26, không quay về bài 1.)

## Đã sửa trước spec này (đừng sửa lại)

Trong `js/views/session.js` (chưa commit, hãy commit nguyên trạng ở T001):
- Nút 🔊 câu ví dụ (`data-g="say-ex"`) trước đây không kêu vì đoạn xử lý bấm dùng biến `isZh` chưa khai báo (lỗi ngầm). Đã khai báo `const isZh = lang && lang.getCode() === 'zh';` ngay trong nhánh `say-ex`.
- `setSay()`: ẩn nút "🔊 Nghe phát âm (A)" ở dưới cùng khi `session.kind === 'guided'` (thẻ đã có nút Nghe / Nghe chậm). Phím A/Space vẫn đọc.

---

## Phần 1: MP3 câu ví dụ

### Dữ liệu đã làm sẵn (chỉ dùng, KHÔNG sinh lại, KHÔNG sửa)

| Đường dẫn | Nội dung |
|---|---|
| `audio/ex/ja/<hash>.mp3` | câu ví dụ tiếng Nhật (giọng Nanami, −10%) |
| `audio/ex/zh/<hash>.mp3` | câu ví dụ tiếng Trung (giọng Xiaoxiao, −15%) |
| `data/audio-examples.js` | danh sách file: `window.EXAMPLE_AUDIO` |
| `tools/tts_examples.py` | script đã dùng để sinh (chỉ để chạy lại khi sửa câu ví dụ) |
| `tools/tts-examples-cache.json` | mã băm từng câu, để script biết câu nào cần sinh lại |

- `<hash>` = FNV-1a 32 bit của **câu hiển thị `ex[0]`**, 8 chữ hex thường, băm trên từng mã UTF-16 (`charCodeAt`). Câu trùng nhau dùng chung 1 file. Hàm JS đúng chuẩn:
  ```js
  function fnv1a(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); }
  ```
  Kiểm: `fnv1a('わたしは アンです') === 'd745041c'`.
- `window.EXAMPLE_AUDIO = { base: "audio/ex/", ja: ["0001a2b3", ...], zh: [...] }`: mảng mã băm có file. Không có trong mảng = chưa có file (dùng giọng trình duyệt như hiện nay).
- Tiếng Nhật đọc bản kana (`{漢字|かな}` → `かな`) để đọc đúng âm.

### A. Nạp danh sách file

`index.html`: thêm `<script src="data/audio-examples.js?v=20261209a"></script>` ngay sau dòng `data/audio-dialogs.js`.

### B. Hàm dùng chung trong `js/ui/components.js`

- `exampleAudioUrl(langCode, sentence)`: nếu `EXAMPLE_AUDIO[langCode]` chứa `fnv1a(sentence)` thì trả `base + langCode + '/' + hash + '.mp3'`, ngược lại `null`. Dựng `Set` một lần (lười) cho mỗi thứ tiếng. Không fetch (chạy được trên `file://`).
- `speakExample(langCode, ex)`: dừng âm thanh đang phát (dùng chung `currentAudio` và `speechSynthesis.cancel()` như `speak`), có URL thì phát `new Audio(url)`; `play()` bị từ chối hoặc lỗi tải (`error`) thì đọc bằng giọng trình duyệt: zh đọc `ex[0]`, ja đọc `kanaOf(ex[1])` (không có `ex[1]` thì `ex[0]`).
- Xuất cả hai ra `Minna.ui.components` (và `Minna.ui.exampleAudioUrl` cho test).

### C. Các nút đọc câu ví dụ dùng `speakExample`

- `js/views/session.js` nhánh `say-ex`: thay đoạn tự tính text + `speak(...)` bằng `speakExample(lang.getCode(), w.ex)`.
- Tìm thêm các chỗ khác đang đọc câu ví dụ **từ vựng** (`w.ex`, `JA_EXAMPLES`, `ZH_EXAMPLES`), ví dụ trong `cards.js`, `quiz.js`, `today.js`, `kanji-panel.js`, nếu có thì đổi tương tự. Câu ví dụ **ngữ pháp** (`grammar.js`) và hội thoại (`listen-*.js`): KHÔNG đụng.

---

## Phần 2: Hôm nay tiếng Nhật học đúng "bài đang học"

### Nguyên nhân

- Trang Học chọn bài bằng `jaCurrent` (`learnflow.currentLesson()`), nhưng ở tiếng Nhật trang Hôm nay vẫn mở phiên kiểu cũ `start('learn')` / `start('daily')`. Hai phiên này lấy từ mới qua `newWords()` trong `session.js` = **mọi bài trong `config.learnLessons`**, xếp bài nhỏ trước. Bài 1 còn trong danh sách nên luôn bị lấy trước bài 26.
- Nhánh `isZh` thì đã đúng: dùng `learnflow.currentLesson()` và phiên `guided`.

### Sửa (cách A: tiếng Nhật làm giống tiếng Trung)

1. `session.js` `newWords()`: bỏ điều kiện `isZh`, luôn dùng `[learnflow.currentLesson()]` khi có `learnflow` (cả hai thứ tiếng). `config.learnLessons` chỉ còn dùng làm lịch sử/dự phòng.
2. `session.js` chỗ xử lý `thenGuided` (khoảng dòng 741 `finished.thenGuided && isZh && learnflow`): bỏ `isZh` để tiếng Nhật ôn xong cũng tự sang học bài đang chọn.
3. `today.js` nút Mục tiêu hôm nay (`[data-goal-act]`): bỏ nhánh `if (!isZh) {...}` riêng, dùng chung nhánh của tiếng Trung (`review-then-lesson` → `start('review', [], { thenGuided: true })`, `review` → `start('review')`, `next-lesson` → `start('guided', { lesson: nextLesson, ignoreQuota: true })`, còn lại → `start('guided', { lesson })`). Với `next-lesson` vẫn cập nhật `jaCurrent` + thêm vào `learnLessons` như code cũ trước khi mở phiên.
4. `today.js` nút `#t-start`: dùng chung logic `todayPlan()` của tiếng Trung cho cả tiếng Nhật.
5. `today.js` dòng chữ kế hoạch (`plan` ở khoảng dòng 156, nhãn `lessonsLabel`): tính `plan` bằng `learnflow.todayPlan()` cho cả hai thứ tiếng, để chữ "x từ mới (Bài 26)" ghi đúng bài.
6. Nút `#t-learn` ("Chỉ học từ mới"/"Học thêm từ mới") nếu đang `start('learn')`: tiếng Nhật đổi thành `start('guided', { lesson: learnflow.currentLesson(), ignoreQuota: !newLeft })` giống tiếng Trung (xem nhánh zh hiện có rồi làm theo).
7. `dailyCount()` trong `session.js`: bỏ `isZh`, dùng `todayPlan()` cho cả hai.

### Ngoài phạm vi phần 2

- Không thêm nút "Bắt đầu từ N4". Muốn bỏ N5 thì chọn bài 26 ở trang Học là đủ.
- Không xoá `learnLessons` khỏi cấu hình, không đổi `SCHEMA_VERSION`, không mất tiến độ cũ.
- `learnflow.advanceIfDone()` giữ nguyên (đã đi tiếp từ bài hiện tại, không quay về bài 1).

---

## D. Ngoài phạm vi chung

- Không sinh lại, không sửa mp3 / `data/audio-examples.js` / `data/examples-*.js`. Câu đọc sai: ghi mã băm + câu vào "Ghi chú" cuối `tasks.md`.
- Không đụng `listen-zh.js`, `listen-ja.js`, `audio/dlg/`.
- Không đổi giao diện ngoài các chỗ nêu trên.

## Tiêu chí kiểm tra

- **SC-001** (test): mọi câu `ex[0]` trong `JA_EXAMPLES` và `ZH_EXAMPLES` có mã băm nằm trong `EXAMPLE_AUDIO` tương ứng (cho phép thiếu tối đa 1%, in ra danh sách thiếu).
- **SC-002** (test, Node đọc ổ đĩa): mọi mã băm trong `EXAMPLE_AUDIO` có file mp3 tồn tại và lớn hơn 1 KB.
- **SC-003** (test): `fnv1a('わたしは アンです') === 'd745041c'`; `exampleAudioUrl('ja', <câu có file>)` ra đúng `audio/ex/ja/<hash>.mp3`; câu lạ trả `null`.
- **SC-004** (test): cấu hình `{ jaCurrent: 26, learnLessons: [1, 25, 26] }`, bài 1 còn từ mới → từ đầu tiên của `newWords` (hoặc hàm tương đương bạn tách ra để test được) thuộc bài 26; `todayPlan().lesson === 26`.
- **SC-005** (tay, `file://`): tiếng Nhật màn học từ mới bài 1, 26, 60: bấm 🔊 câu ví dụ nghe giọng Microsoft; bài tiếng Trung 1001 cũng vậy. Đổi tên tạm 1 file mp3 → câu đó vẫn đọc bằng giọng trình duyệt. Xong đổi tên lại.
- **SC-006** (tay): tiếng Nhật, trang Học chọn bài 26 rồi sang Hôm nay: chữ kế hoạch ghi Bài 26; bấm Bắt đầu hôm nay / nút Mục tiêu → học từ bài 26, không có từ bài 1. Ôn xong (thenGuided) tự sang học bài 26.
- **SC-007** (tay): màn học từ mới (guided) chỉ còn nút Nghe trong thẻ, không còn nút "🔊 Nghe phát âm (A)" ở dưới cùng; màn ôn tập thường vẫn còn nút đó.
- **SC-008**: `node tests/core.test.js` qua hết, kể cả test cũ.
