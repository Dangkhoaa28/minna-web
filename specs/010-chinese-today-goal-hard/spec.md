# Đặc tả: Trang Hôm nay học theo bài (Mục tiêu hôm nay, Chặng đường học, Từ khó)

**Nhánh tính năng**: `010-chinese-today-goal-hard` (làm trên nhánh git `001-chinese-language` như các spec trước)
**Ngày tạo**: 2026-12-08
**Trạng thái**: Chủ dự án đã duyệt 3 bản vẽ
**Yêu cầu gốc**: chủ dự án thấy khối "Mục tiêu hôm nay" (đã xong hôm nay / ôn trước từ đã học / học thêm từ mới) khó hiểu, khối "Chặng đường học" (sau 009) lại tính theo số từ mỗi ngày, và khối "Từ hay quên nhất" chỉ đếm số lần quên. Chủ dự án chốt:
- **Mục tiêu hôm nay**: vòng tròn 2 màu (ôn + học bài) và **1 nút**. Học theo **bài**, không nhắc số từ mới. Không ghi thời gian ước tính.
- **Chặng đường học**: tính theo **bài**, không theo số từ mỗi ngày.
- **Từ khó**: vẫn ở chỗ cũ trên trang Hôm nay, có **1 nút kiểm tra các từ khó** ngay trong khối. Hiện tối đa 8 từ; nhiều hơn thì có dòng "+N từ khác · Xem tất cả".

**Bản vẽ đã duyệt** (trong thư mục `designs/` cạnh file này; số liệu trong ảnh là minh hoạ):
- `designs/muc-tieu-hom-nay-vong-tron-2-mau.png`
- `designs/chang-duong-hoc-theo-bai.png`
- `designs/tu-kho-hom-nay.png`

**Liên quan**: làm sau 008 và 009. Chỉ chế độ tiếng Trung (zh); tiếng Nhật giữ nguyên mọi thứ. Khối "Lịch ôn tuần này" (009), chuỗi ngày, lịch nhiệt, huy hiệu, ngữ pháp và chữ Hán của ngày không đổi.

## Hiện trạng (đã kiểm tra trong code, commit 6901853)

- **Mục tiêu hôm nay**: `js/views/today.js` `renderGoal()`.
  - Vòng `#t-ring` hiện `done/total` theo số từ.
  - Dòng `#t-plan` ghi "N từ cần ôn + M từ mới (Bài x)".
  - Có 3 nút: `#t-start` "Bắt đầu hôm nay (N từ)", `#t-review` "Chỉ ôn" / "Ôn trước từ đã học", `#t-learn` "Chỉ học từ mới" / "Học thêm từ mới".
  - `#t-start` ở zh: nếu có từ đến hạn thì `session.start('review', [], { thenGuided: true })`, không thì `session.start('guided', { lesson })`.
- **Chặng đường học**: `renderRoadZh()` dùng `forecast.roadmap(pace)` và `defaultPace()`. Tính theo số từ mới mỗi ngày, có các nút 5/10/15/20 từ.
- **Từ hay quên nhất**:
  - `renderHard()` dùng `progress.hardestWords(8)`, sắp theo `card.l` (số lần quên của FSRS). Số này chỉ tăng, không bao giờ giảm, nên một từ đã nhớ lại vẫn nằm mãi trong danh sách.
  - Nút `#t-hard-go` chạy `session.start('hard')`. Phiên này chấm FSRS như phiên ôn, nên **làm đổi lịch ôn**.
  - App không lưu lý do sai (chọn nghĩa sai, chọn nhầm chữ, sai thanh).
- **Nơi có câu trả lời sai**:
  - Phiên học theo bài: `session.js` `answerGuided()`, kiểu câu `choice` / `reverse` / `type`.
  - Phiên ôn: `session.js` `answer()` với `Grade.AGAIN`.
  - Trang Kiểm tra nhanh: `quiz.js`, gọi `progress.recordQuizAnswer(id, correct)`, kiểu `choice` / `type`.

## Thiết kế

### A. Mục tiêu hôm nay: vòng tròn 2 màu + 1 nút

Bản vẽ: `designs/muc-tieu-hom-nay-vong-tron-2-mau.png`.

**Hai việc trong ngày**:
- **Việc ôn** (màu xanh dương, `info` / `primary`): ôn hết các từ đến hạn hôm nay. Xong khi `progress.dueIds().length === 0`. Nếu sáng ra đã không có từ nào đến hạn, việc ôn coi như xong và ghi "Hôm nay không có từ cần ôn".
- **Việc học bài** (màu cam, `warning`): học tiếp bài đang học (`learnflow.currentLesson()`). Xong khi một trong hai điều sau đúng:
  1. Hôm nay đã học xong trọn một bài (bài cuối cùng còn từ mới vừa hết từ mới), hoặc
  2. Đã đủ chỉ tiêu từ mới hôm nay (`progress.newLeftToday() === 0`). Đây là ngưỡng chạy ngầm và **không hiện số từ** ra giao diện.

**Vòng tròn**:
- Hai nửa: nửa trái xanh là ôn, nửa phải cam là học bài. Mỗi nửa tô theo tỉ lệ:
  - Ôn: `đã ôn hôm nay / (đã ôn hôm nay + còn đến hạn)`, hoặc đầy khi không có gì để ôn.
  - Học bài: `min(1, từ mới hôm nay / newPerDay)`, hoặc đầy khi việc học bài đã xong.
- Phần chưa làm là nền xám nhạt.
- Giữa vòng: số to "0/2", "1/2" hoặc "2/2" và chữ nhỏ "việc". Khi 2/2, cả vòng có viền hoặc dấu ✓ xanh lá.
- Vẽ bằng SVG (2 cung, mỗi cung nửa vòng) hoặc `conic-gradient` trong `css/app.css`. Không dùng `radial-progress` của daisyUI vì nó chỉ có 1 màu.

**Hai dòng bên cạnh vòng** (mỗi dòng có chấm màu và dấu ✓ khi xong):
- Ôn: "**12 từ cần ôn**" hoặc "Đã ôn xong ✓" hoặc "Hôm nay không có từ cần ôn ✓". Được ghi số từ cần ôn.
- Học bài: "**Học tiếp Bài 3** · 你叫什么名字" với dòng nhỏ "HSK 1".
  - Lấy tên bài và cấp từ `vocab.lessonLabel` / `vocab.groupOf`.
  - Khi xong: "Đã học Bài 3 hôm nay ✓".
  - **Không** ghi số từ mới.

**Một nút duy nhất** (thay cho `#t-start`, `#t-review`, `#t-learn` ở zh):

| Trạng thái | Nút | Bấm vào |
|---|---|---|
| Chưa học gì bao giờ (không có thẻ nào) | "▶ Bắt đầu học Bài 1" (màu chính) | `session.start('guided', { lesson })` |
| Còn từ đến hạn và việc học bài chưa xong | "▶ Bắt đầu: ôn 12 từ rồi học Bài 3" | `session.start('review', [], { thenGuided: true })` (đã có): ôn xong tự sang bài |
| Còn từ đến hạn, việc học bài đã xong | "▶ Ôn 12 từ" | `session.start('review')` |
| Hết từ đến hạn, việc học bài chưa xong | "▶ Học tiếp Bài 3" | `session.start('guided', { lesson })` |
| Cả 2 việc xong | "✓ Đã xong · Học bài tiếp theo (Bài 4)" (xanh lá, viền) | `session.start('guided', { lesson: bài kế tiếp, ignoreQuota: true })` |

Ghi chú về trạng thái cuối:
- "Bài kế tiếp" là bài đang học nếu bài đó còn từ mới. Khi đó nút ghi "Học thêm Bài 3".
- Bài kế tiếp được lấy theo `learnflow.advanceIfDone()` / bài sau trong `vocab.lessons` (bỏ bài `pending`).

Quy tắc chung:
- Không có dòng thời gian ước tính, không ghi "khoảng N phút".
- Dòng tiêu đề trên (ví dụ "Còn N từ cho hôm nay") được thay bằng: "Hôm nay có 2 việc", "Còn 1 việc" hoặc "Xong việc hôm nay!".
- Tiếng Nhật: giữ nguyên vòng 1 màu và 3 nút cũ.

### B. Chặng đường học theo bài

Bản vẽ: `designs/chang-duong-hoc-theo-bai.png`. Bản này thay phần "số từ mỗi ngày" của khối `#t-road` (009). Bố cục con đường giữ nguyên.

- **Một bài coi là xong** khi mọi từ của bài đã học (`learnflow.lessonProgress(l).remaining === 0`). Bài có nhãn `pending` vẫn được đếm như 009.
- **Câu to**: "Xong **HSK 2** vào khoảng **5/1/2027**", với HSK 2 là cấp chứa bài đang học. Đã xong mọi cấp: "Bạn đã học hết các bài HSK!".
- **Dòng nhỏ**: "Đã xong **7** / 19 bài · học **3** bài mỗi tuần thì còn khoảng **4** tuần."
- **Con đường 7 nút** (HSK 1, 2, 3, 4, 5, 6, 7–9):
  - Dưới tên mỗi nút ghi số bài của cấp, ví dụ "21 bài".
  - Cấp đã xong: dấu ✓ và chữ "Đã xong".
  - Cấp đang học: trong nút ghi "7/19" (số bài xong / tổng bài) thay cho phần trăm, có nhãn "Bạn ở đây", dưới ghi ngày d/m/yyyy.
  - Cấp sau: ghi tháng dự kiến m/yyyy.
- **Hộp chọn tốc độ**: "Mỗi tuần bạn học mấy bài?" với 4 nút **1 / 2 / 3 / 5 bài** (cao ≥ 44px).
  - Bấm nút thì câu to, dòng nhỏ và các ngày đổi ngay.
  - Nút chỉ để **xem thử**: không lưu, không đổi `newPerDay`; tải lại trang thì về mặc định.
  - Dòng chú thích: "4 tuần qua bạn học xong khoảng **2,5** bài mỗi tuần." Nếu chưa có bài nào xong trong 4 tuần: "Chưa đủ dữ liệu, tạm tính 3 bài mỗi tuần."
- **Tốc độ thật** = số bài học xong trong 28 ngày gần nhất ÷ 4.
  - Ngày học xong một bài lấy từ nhật ký mới `log[ngày].ld` (xem phần Dữ liệu).
  - Mặc định chọn nút gần tốc độ thật nhất. Không có dữ liệu thì chọn 3.
- **Cách tính ngày**:
  - Với tốc độ p bài/tuần, xếp các bài chưa xong theo thứ tự cấp.
  - Ngày xong cấp k = hôm nay + ceil(số bài chưa xong từ cấp đang học tới cấp k × 7 / p) ngày.
  - Bài đang học dở vẫn tính là 1 bài chưa xong.

### C. Từ khó: giữ chỗ cũ + 1 nút kiểm tra

Bản vẽ: `designs/tu-kho-hom-nay.png` (4 trạng thái: có từ khó / ngay sau khi kiểm tra / chưa có từ khó / có nhiều từ khó).

**Vào danh sách**:
- Một từ vào danh sách khi trong **30 ngày gần nhất** bị sai **từ 2 lần trở lên**.
- Các lần sai được tính:
  - chấm "Quên" khi ôn,
  - trả lời sai trong phiên học theo bài,
  - trả lời sai ở Kiểm tra nhanh,
  - trả lời sai ở Kiểm tra từ khó.
- Một phiên chỉ ghi tối đa 1 lần sai cho mỗi từ: câu hỏi lại trong cùng phiên không ghi thêm.

**Ra khỏi danh sách**:
- Từ ra khỏi danh sách khi **đúng 3 lần liền**, mỗi ngày tính tối đa 1 lần.
- Trên giao diện, đây là 3 chấm ●●●.
- Sai một lần thì số chấm về 0.
- Khi đủ 3 chấm, xoá các lần sai đã ghi của từ đó. Muốn vào lại danh sách thì phải sai thêm 2 lần mới.
- Lần đúng được tính khi:
  - trả lời đúng ngay lần đầu ở Kiểm tra từ khó hoặc Kiểm tra nhanh, hoặc
  - chấm "Khó/Nhớ/Dễ" khi ôn mà trong phiên đó chưa bấm "Quên".

**Nhãn lý do** (chip màu, lấy theo **lần sai gần nhất**):

| Lần sai | Nhãn | Màu (gợi ý) |
|---|---|---|
| Câu `reverse` (nhìn nghĩa chọn chữ) chọn nhầm chữ X | "Nhầm với X" | cam |
| Gõ pinyin, chữ cái đúng nhưng sai thanh | "Sai thanh" | hồng |
| Gõ pinyin sai cả chữ cái | "Quên cách đọc" | tím nhạt |
| Câu `choice` (nhìn chữ chọn nghĩa) chọn sai | "Quên nghĩa" | chàm nhạt |
| Chấm "Quên" khi ôn (thẻ lật) | "Quên khi ôn" | xám |

**Cách hiện trong khối** (giữ đúng vị trí thẻ "Từ hay quên nhất"; đổi tên thành "Từ khó"):

- **Tiêu đề**: "Từ khó" kèm huy hiệu là tổng số từ khó. Dòng phụ: "Sai nhiều trong 30 ngày qua · đúng 3 lần liền (●●●) là ra khỏi danh sách".
- **Lưới ô**: 2 cột trên máy tính, 1 cột trên điện thoại. Mỗi ô có:
  - chữ Hán to,
  - pinyin tô màu theo thanh (dùng `tonedPinyinHtml` đã có),
  - nghĩa,
  - chip lý do,
  - 3 chấm bên phải (chấm đã đạt màu xanh lá).
  - Bấm vào ô thì phát âm (`speak`).
- **Thứ tự**: từ có nhiều lần sai trong 30 ngày đứng trước. Bằng nhau thì từ sai gần đây hơn đứng trước.
- **Tối đa 8 ô.** Khi có hơn 8 từ:
  - Dưới lưới có dòng viền nét đứt: "Đang hiện 8 từ khó nhất · **+N từ khác** đang chờ", bên phải có liên kết "Xem tất cả T từ ›".
  - Bấm liên kết thì mở rộng ngay trong khối để hiện hết, liên kết đổi thành "Thu gọn".
- **Nút cam to** (`btn-warning` hoặc `btn-primary`, rộng hết khối):
  - "▶ Kiểm tra N từ khó", với N = số từ khi có ≤ 8 từ.
  - "▶ Kiểm tra 8 từ khó nhất" khi có hơn 8 từ. Mỗi lượt kiểm tra 8 từ đang hiện. Từ nào ra khỏi danh sách thì từ đang chờ được đẩy lên.
- **Ngay sau khi kiểm tra** (quay về trang Hôm nay):
  - Hộp xanh lá ở đầu khối: "**Kết quả: đúng a / b**" và dòng "k từ được khắc phục: 那, 认识 → đã ra khỏi danh sách". Không có từ nào được khắc phục thì bỏ dòng này.
  - Nút đổi thành nút xám "↻ Kiểm tra lại (chấm chỉ tăng 1 lần mỗi ngày)".
  - Kết quả giữ trong bộ nhớ đến hết ngày hoặc đến khi tải lại trang.
- **Chưa có từ khó**: "Chưa có từ nào khó. Từ nào bạn sai 2 lần trở lên sẽ hiện ở đây để luyện riêng." Không có nút.

**Phiên "Kiểm tra từ khó"** (thay phiên `hard` cũ ở zh):
- Mỗi từ hỏi 1 câu, chọn đúng vào chỗ hay sai (theo nhãn hiện tại):
  - Nhầm với X: hiện nghĩa + pinyin, chọn chữ đúng trong 4 chữ. Phải có chữ X, 2 chữ còn lại lấy như `makeReverseQuestion`.
  - Sai thanh: phát âm từ và hiện chữ Hán, chọn pinyin đúng trong 4 cách viết **chỉ khác thanh** (đổi thanh của 1 âm tiết, không trùng nhau). Có nút nghe lại.
  - Quên cách đọc: hiện chữ Hán + nghĩa, chọn pinyin đúng trong 4 pinyin của các từ khác.
  - Quên nghĩa / Quên khi ôn: hiện chữ Hán + pinyin + nút nghe, chọn nghĩa đúng trong 4 nghĩa (`makeQuestion`).
- Thứ tự câu xáo trộn. Câu sai sẽ được hỏi lại ở cuối lượt cho đến khi đúng, nhưng chỉ lần trả lời đầu tiên được tính.
- Sau mỗi câu hiện đúng/sai và đáp án như phiên học theo bài, rồi bấm "Tiếp".
- **Không đổi lịch ôn**: không gọi `progress.grade`, không tăng `log.r` / `log.q`. Chỉ cập nhật dữ liệu từ khó.
- Xong lượt thì quay về trang Hôm nay và hiện hộp kết quả (không cần màn tổng kết riêng).

### Dữ liệu

- **Khoá mới `mistakes`** trong trạng thái tiến độ (`mnn-app-zh`): `{ [id]: { e: [{ d: 'YYYY-MM-DD', k: 'char'|'tone'|'read'|'meaning'|'forgot', x?: 'chữ nhầm' }], ok: 0..3, okd: 'YYYY-MM-DD' | null, t: thời điểm sửa }`.
  - Chỉ giữ các lần sai trong 30 ngày gần nhất, tối đa 10 lần mỗi từ.
  - Bỏ hẳn từ khi `e` rỗng và `ok` = 0.
- **Nhật ký ngày mới `log[ngày].ld`**: số bài học xong trong ngày.
  - Tăng 1 khi một bài chuyển từ còn từ mới sang hết từ mới, trong `completeGuidedChunk` trước `advanceIfDone()`.
  - Thêm `'ld'` vào danh sách khoá trong `merge()`.
- **Nâng `SCHEMA_VERSION` 6 → 7**.
  - Chuyển đổi: thêm `mistakes: {}` và giữ mọi thứ khác.
  - Gieo dữ liệu ban đầu: thẻ từ có `l ≥ 2` và `lr` trong 30 ngày qua được ghi 2 lần sai loại `forgot` vào ngày `lr`, để danh sách không trống sau khi cập nhật.
  - Không xoá, không đổi thẻ nào.
- **`merge()`** (sao lưu đám mây): với mỗi id trong `mistakes`, lấy bản có `t` mới hơn.
- `emptyState()` thêm `mistakes: {}`.

## Kịch bản người dùng

### Câu chuyện 1: Biết hôm nay phải làm gì chỉ bằng 1 nút (P1)
Người học mở Hôm nay và thấy "Hôm nay có 2 việc", vòng 0/2, "12 từ cần ôn" và "Học tiếp Bài 3". Họ bấm 1 nút, ôn xong thì tự sang bài. Quay lại thấy 2/2 và nút xanh "Học bài tiếp theo".
**Kiểm tra độc lập**: test hàm `todayGoal()` với tiến độ giả cho đủ 5 trạng thái trong bảng nút.

### Câu chuyện 2: Biết bao giờ xong cấp theo số bài (P1)
Người học thấy "Đã xong 7/19 bài", "Xong HSK 2 vào khoảng …". Bấm "5 bài" thì ngày sớm lên.
**Kiểm tra độc lập**: test `roadmapLessons()` và `defaultLessonPace()`.

### Câu chuyện 3: Luyện riêng từ khó và thấy chúng ra khỏi danh sách (P1)
Người học thấy 6 từ khó kèm lý do. Họ bấm "Kiểm tra 6 từ khó", trả lời 6 câu đúng vào lỗi hay mắc, rồi quay lại thấy "đúng 4/6 · 2 từ được khắc phục". Lịch ôn không đổi.
**Kiểm tra độc lập**: test các hàm `mistakes` (vào/ra danh sách, chấm 1 lần/ngày, sai thì về 0, cửa sổ 30 ngày, thứ tự, nhãn).

## Yêu cầu chức năng

- **FR-001** (lõi, `js/core/progress.js`): Thêm các hàm sau.
  - `recordMistake(id, kind, extra)`: ghi lần sai và đặt `ok = 0`.
  - `recordCorrect(id)`: tăng `ok` nếu `okd !== hôm nay`. Khi đủ 3 thì xoá `e`, đặt `ok = 0` và trả `{ fixed: true }`.
  - `hardList({ now } = {})`: trả `[{ id, count, last, kind, x, ok }]` đã lọc ≥ 2 lần trong 30 ngày và đã sắp xếp.
  - `mistakeOf(id)`.
  - Hằng số: `HARD_MIN_ERRORS = 2`, `HARD_WINDOW_DAYS = 30`, `HARD_FIX_STREAK = 3`, `HARD_SHOW = 8`.
- **FR-002**: Ghi lỗi tại các điểm sau (chỉ ở zh; tiếng Nhật không ghi gì mới):
  - `answerGuided` sai: `choice` → `meaning`; `reverse` → `char` với x = chữ đã chọn; `type` → `tone` hoặc `read`. Chỉ ghi ở lần sai đầu tiên của từ trong phiên.
  - `answer()` chấm AGAIN với từ đã có thẻ (cả phiên `practice`) → `forgot`, mỗi phiên 1 lần. Chấm Khó/Nhớ/Dễ mà chưa từng AGAIN trong phiên → `recordCorrect`.
  - `quiz.js`: sai `choice` → `meaning`, sai `type` → `tone`/`read`; đúng → `recordCorrect`.
  - Hàm phân biệt `tone`/`read`: so pinyin đã gõ với đáp án sau khi bỏ dấu và số thanh. Giống nhau thì là `tone`, khác thì là `read`. Dùng `js/core/pinyin.js` nếu có hàm bỏ thanh.
- **FR-003** (lõi, `js/core/learnflow.js`): `todayGoal()` trả các trường sau, đúng phần A, không đụng DOM:
  - `{ review: { due, done, frac, complete }, lesson: { lesson, nextLesson, frac, complete }, doneTasks, action }`.
  - `action` ∈ `first | review-then-lesson | review | lesson | next-lesson`.
- **FR-004** (lõi, `js/core/forecast.js`): Thêm các hàm sau; giữ hàm 009 cũ để test cũ vẫn chạy.
  - `roadmapLessons(perWeek, now)` trả `{ current, nodes: [{ key, name, lessons, doneLessons, state, finish }], weeksLeft, perWeek }`.
  - `defaultLessonPace()` trả `{ actual, pick }`.
  - Hằng số: `LESSON_PACES = [1, 2, 3, 5]`, `DEFAULT_LESSONS_PER_WEEK = 3`.
- **FR-005**: Giao diện phần A ở zh. Ẩn 3 nút cũ, `#t-ring` cũ và `#t-plan` ở zh; thêm vùng `#t-goal-zh`. Tiếng Nhật không đổi.
- **FR-006**: Giao diện phần B ở zh, thay nội dung `renderRoadZh()`.
- **FR-007**: Giao diện phần C ở zh.
  - Đổi tên thẻ thành "Từ khó", vẽ lưới, xử lý tràn trên 8 từ, hộp kết quả và trạng thái trống.
  - Ở zh, `#t-hard-go` cũ bị ẩn và nút mới nằm trong khối.
  - Tiếng Nhật giữ `renderHard()` và phiên `hard` cũ.
- **FR-008**: Phiên `hardcheck` trong `js/views/session.js` (hoặc file mới `js/views/hardcheck.js`, thêm thẻ `<script>` đúng thứ tự): 4 dạng câu như phần C, hỏi lại câu sai, không đổi lịch ôn, xong thì quay về Hôm nay kèm kết quả.
- **FR-009**: Dữ liệu như phần Dữ liệu. `SCHEMA_VERSION` 7, chuyển đổi không mất tiến độ, sửa `merge()`.
- **FR-010**: Chạy `file://`, không module, không CDN, không fetch. Dùng lớp daisyUI/Tailwind để đúng theme sáng/tối. CSS riêng trong `css/app.css`. Biểu tượng là SVG nét mảnh, không dùng emoji trong 3 khối mới.

## Tiêu chí thành công

- **SC-001** (`todayGoal`):
  - Chưa có thẻ nào → `first`.
  - 12 từ đến hạn, chưa học từ mới → `review-then-lesson`, `doneTasks` 0.
  - 0 đến hạn, chưa học → `lesson`, `doneTasks` 1.
  - 0 đến hạn, `newLeftToday()` = 0 → `next-lesson`, `doneTasks` 2.
  - 5 đến hạn, học bài xong → `review`.
  - Không đến hạn từ đầu ngày → `review.complete` = true.
- **SC-002** (`roadmapLessons`):
  - HSK 1 xong hết → `done`.
  - Cấp đang học 7/19 bài với 3 bài/tuần → `weeksLeft` = ceil(12/3) = 4, ngày xong = hôm nay + 28.
  - Với 5 bài/tuần → ngày sớm hơn.
  - Ngày của cấp sau luôn ≥ cấp trước.
  - Mỗi nút có `lessons` đúng số bài của cấp.
- **SC-003** (`defaultLessonPace`):
  - `ld` cộng 10 trong 28 ngày → actual 2,5 → pick 2 hoặc 3 (lấy số gần hơn; bằng nhau thì lấy số lớn hơn là 3).
  - Không có `ld` → actual null, pick 3.
  - `ld` cộng 20 → actual 5 → pick 5.
- **SC-004** (`mistakes`):
  - 1 lần sai → không trong `hardList`; 2 lần → có.
  - 2 lần sai cách nhau 31 ngày → không có.
  - `recordCorrect` 2 lần cùng ngày → ok = 1.
  - Đúng 3 ngày liền → `fixed`, ra khỏi danh sách.
  - Sai sau khi đã có 2 chấm → ok = 0.
  - Nhãn lấy lần sai gần nhất.
  - Thứ tự theo số lần sai rồi theo ngày.
- **SC-005** (chuyển đổi): tiến độ v6 có thẻ `l = 3`, `lr` 5 ngày trước → sau khi nạp: v = 7, thẻ giữ nguyên, từ đó có trong `hardList`. `merge` 2 bản `mistakes` thì lấy bản `t` mới hơn.
- **SC-006** (phiên kiểm tra): lịch ôn (`due`, `s`, `d` của thẻ) giống hệt trước và sau phiên `hardcheck`.
- **SC-007**: Thử tay, so khớp 3 bản vẽ trên máy tính và điện thoại, theme sáng và tối. Tiếng Nhật không đổi.
- **SC-008**: `node tests/core.test.js` qua hết.

## Làm rõ

- Q: Vòng tròn có ghi số từ mới không? → A: Không. Chỉ ghi số từ cần ôn; phần học ghi theo bài.
- Q: Có ghi thời gian ước tính (phút) trong Mục tiêu hôm nay không? → A: Không.
- Q: Nút tốc độ bài/tuần có lưu không? → A: Không, chỉ xem thử như 009.
- Q: Kiểm tra từ khó có đổi lịch ôn không? → A: Không, chỉ cập nhật 3 chấm.
- Q: Sai rất nhiều từ thì sao? → A: Khối chỉ hiện 8 từ khó nhất, có dòng "+N từ khác · Xem tất cả". Mỗi lượt kiểm tra 8 từ; từ ra khỏi danh sách thì từ đang chờ được đẩy lên.
- Q: Khối "Lịch ôn tuần này" (009) có đổi không? → A: Không.
