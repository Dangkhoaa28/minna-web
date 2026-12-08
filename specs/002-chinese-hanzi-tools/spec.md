# Đặc tả tính năng: Công cụ chữ Hán cho chế độ tiếng Trung (pinyin-pro, hanzi-writer, makemeahanzi)

**Nhánh tính năng**: `002-chinese-hanzi-tools`
**Ngày tạo**: 2026-12-03
**Trạng thái**: Đã làm rõ, chờ chủ dự án duyệt rồi mới implement
**Yêu cầu gốc**: "pinyin-pro: tự đổi chữ Hán ra pinyin có dấu, hiện pinyin trên chữ trong câu ví dụ, ngữ pháp (giống furigana bên Nhật); hanzi-writer: hoạt hình nét và luyện viết bằng chuột/ngón tay có chấm đúng sai; makemeahanzi: dữ liệu nét, bộ thủ, cấu tạo chữ và gợi ý nguồn gốc chữ, dùng làm phần 💡 Cách nhớ."
**Liên quan**: kế thừa spec 001. Hai việc còn dở của 001 chuyển sang đây: T021 (Cách nhớ) và T027 (Bộ thủ tiếng Trung).

## Hiện trạng (đã có sẵn trong thư mục)

- `vendor/pinyin-pro.js` 3.29.5 (UMD, biến toàn cục `pinyinPro`, MIT)
- `vendor/hanzi-writer.min.js` 3.7.3 (biến toàn cục `HanziWriter`, MIT)
- `data/hanzi-writer-zh.js`: `window.HANZI_WRITER_DATA`, dữ liệu nét đủ 655/655 chữ trong `data/hanzi-zh.js` (Arphic PL)
- `data/makemeahanzi-zh.js`: `window.MMAH_ZH`, 927 mục (655 chữ HSK + 272 thành phần). Trường `def`, `py`, `dec` (IDS), `rad`, `ety {type, hint, semantic, phonetic}`, `part` (LGPL)
- `tools/hsk/build-hanzi-libs.js`: sinh lại 2 file dữ liệu trên
- Các file trên **chưa được nạp** vào `index.html` và chưa được dùng ở đâu.

## Kịch bản người dùng

### Câu chuyện 1: Pinyin hiện trên chữ (Ưu tiên P1)

Ở chế độ tiếng Trung, câu ví dụ ngữ pháp, mẫu câu, lời thoại Luyện nghe và câu ví dụ trên thẻ hiện pinyin nhỏ phía trên từng chữ Hán, giống furigana bên tiếng Nhật. Nút "Hiện pinyin" đang có vẫn bật/tắt được.

**Kiểm tra độc lập**: mở một mẫu ngữ pháp HSK 1, thấy 我是学生 có wǒ shì xué shēng trên từng chữ; tắt nút thì pinyin biến mất.

1. **Cho trước** câu 银行在哪儿, **khi** hiển thị, **thì** 行 đọc là háng (pinyin-pro đọc theo ngữ cảnh từ).
2. **Cho trước** câu có dấu câu, số, chữ Latinh, **khi** hiển thị, **thì** các ký tự đó giữ nguyên, không có pinyin.
3. **Cho trước** chế độ tiếng Nhật, **khi** mở bất kỳ trang nào, **thì** không có gì thay đổi.

### Câu chuyện 2: Xem nét và luyện viết (Ưu tiên P1)

Trong ô chữ Hán có nút "▶ Xem nét" (chữ tự viết từng nét theo đúng thứ tự) và "✍ Luyện viết" (người học viết bằng chuột hoặc ngón tay, app chấm từng nét).

**Kiểm tra độc lập**: mở chữ 好, bấm Luyện viết, viết sai 1 nét thì nét đó báo sai, viết đúng hết thì hiện "Đúng 6/6 nét" (hoặc số tương ứng nếu có nét sai).

1. **Khi** viết sai một nét 3 lần liền, **thì** app hiện nét gợi ý.
2. **Khi** viết xong chữ, **thì** hiện kết quả "Đúng x/y nét" và nút "Viết lại".
3. **Khi** dùng điện thoại, **thì** viết bằng ngón tay được và trang không bị cuộn theo ngón tay trong ô viết.
4. **Khi** chữ không có dữ liệu nét, **thì** vẫn hiện hình nét tĩnh như hiện nay, ẩn 2 nút.

### Câu chuyện 3: Cách nhớ chữ Hán (Ưu tiên P1)

Mỗi chữ trong ô chữ Hán có dòng "💡 Cách nhớ" tiếng Việt, kèm loại cấu tạo (tượng hình / chỉ sự-hội ý / hình thanh) và các thành phần có nghĩa.

**Kiểm tra độc lập**: 好 → "Hội ý: 女 (phụ nữ) + 子 (con) → người mẹ bế con là điều tốt."; 妈 → "Hình thanh: bộ 女 (phụ nữ) chỉ nghĩa + 马 (mǎ) gợi âm mā."

### Câu chuyện 4: Trang Bộ thủ ở tiếng Trung (Ưu tiên P2)

Trang Bộ thủ hiện ở chế độ tiếng Trung, dùng lại giao diện trang Bộ thủ tiếng Nhật. Mỗi bộ có tên Hán Việt, nghĩa, mẹo nhớ, nét viết và danh sách chữ HSK chứa bộ đó. Có thêm các dạng giản thể riêng của tiếng Trung (讠, 钅, 饣, 纟, 贝, 见, 车, 门, 马, 鸟, 页, 鱼…).

**Kiểm tra độc lập**: mở bộ 言/讠 ở tiếng Trung, thấy các chữ HSK 说, 话, 语, 请, 谁, 认, 识, 谢…

### Trường hợp đặc biệt

- 多音字: hiển thị theo pinyin-pro; pinyin dùng để chấm điểm vẫn lấy từ `data/vocab-zh-*.js`.
- Biến điệu thanh của 一 và 不: hiển thị pinyin gốc (tắt toneSandhi), vì giáo trình và dữ liệu từ vựng ghi pinyin gốc.
- Thành phần không có nghĩa rõ (？ trong IDS, nét lẻ): câu Cách nhớ bỏ qua thành phần đó.
- `etymology` thiếu: tạo câu từ `dec` + nghĩa các thành phần.
- Ô viết trên màn hình nhỏ: kích thước tự co theo bề ngang (tối thiểu 200px).
- `file://`: không được fetch; mọi dữ liệu đọc từ biến toàn cục.

## Yêu cầu

### Yêu cầu chức năng

- **FR-001**: Có hàm lõi `Minna.core.utils.pinyinRuby(text)` trả HTML `ruby` cho từng chữ Hán, escape HTML, giữ nguyên ký tự không phải chữ Hán.
- **FR-002**: Ở `zh`, pinyinRuby dùng cho: câu ví dụ và mẫu câu ở Ngữ pháp, lời thoại và câu trả lời ở Luyện nghe, câu ví dụ trong ô chữ Hán. Cài đặt "Hiện pinyin" có sẵn điều khiển việc hiện.
- **FR-003**: Ô chữ Hán ở `zh` có nút Xem nét và Luyện viết bằng hanzi-writer, đọc dữ liệu từ `window.HANZI_WRITER_DATA` qua `charDataLoader`.
- **FR-004**: Luyện viết chấm từng nét, gợi ý sau 3 lần sai (`showHintAfterMisses: 3`), cuối bài hiện "Đúng x/y nét".
- **FR-005**: Kết quả luyện viết lưu vào tiến độ tiếng Trung: `state.writing[chữ] = { n: số lần, best: số nét đúng tốt nhất, total: số nét, last: ngày }`. Đồng bộ Supabase theo đường có sẵn (nằm trong trạng thái `zh`). Đổi định dạng thì tăng `SCHEMA_VERSION` và có bước chuyển dữ liệu cũ.
- **FR-006**: Mọi chữ trong `data/hanzi-zh.js` có trường `s` (Cách nhớ, 1–2 câu tiếng Việt) và trường `e` (loại cấu tạo: `tuong-hinh`, `hoi-y`, `hinh-thanh`), sinh bằng script từ `MMAH_ZH`, rồi Claude/Antigravity rà sửa câu cho tự nhiên.
- **FR-007**: Ô chữ Hán hiện "💡 Cách nhớ" (đã có chỗ hiện `d.s`) và nhãn loại cấu tạo.
- **FR-008**: Trang Bộ thủ bật ở `zh` (bỏ `radicals` khỏi `disabledViews`). Dữ liệu bộ thủ tiếng Trung lấy từ `data/radicals.js` (214 bộ Khang Hy, tên Hán Việt, nghĩa, mẹo nhớ) cộng thêm trường giản thể, danh sách chữ HSK chứa bộ (tính từ `rad` và `dec` trong `MMAH_ZH`).
- **FR-009**: Tiếng Nhật không đổi hành vi; các file mới chỉ dùng khi `lang.getCode() === 'zh'`.
- **FR-010**: Web chạy được khi nhấp đúp `index.html`; không ES module, không CDN, không fetch.

### Thực thể chính

- **Dữ liệu nét** (`HANZI_WRITER_DATA[chữ]`): `strokes`, `medians`, `radStrokes`.
- **Dữ liệu cấu tạo** (`MMAH_ZH[chữ]`): `def`, `py`, `dec`, `rad`, `ety`, `part`.
- **Chữ Hán của app** (`HANZI_ZH[chữ]`): thêm `s` (Cách nhớ), `e` (loại cấu tạo).
- **Kết quả luyện viết** (`state.writing[chữ]`).
- **Bộ thủ tiếng Trung**: như `RADICALS` + `zs` (dạng giản thể), `hs` (chữ HSK có chứa bộ).

## Tiêu chí thành công

- **SC-001**: 655/655 chữ có `s` và `e` (test tự động).
- **SC-002**: pinyinRuby đúng với bộ câu mẫu, có 多音字 (银行, 行不行, 长大, 很长, 觉得, 睡觉); test tự động.
- **SC-003**: Luyện viết hoạt động bằng chuột trên máy tính và bằng ngón tay trên điện thoại; kết quả được lưu và còn sau khi tải lại trang.
- **SC-004**: `node tests/core.test.js` qua hết, có thêm test cho FR-001, FR-005, FR-006, FR-008.
- **SC-005**: Ở tiếng Nhật, mở mọi trang không có lỗi console và không có gì thay đổi so với trước.
- **SC-006**: Thời gian mở trang ở tiếng Nhật không tăng rõ rệt: dữ liệu tiếng Trung lớn (`hanzi-writer-zh.js` 1,5 MB) chỉ nạp khi đang ở `zh`.

## Làm rõ (Clarifications)

### Phiên 2026-12-03

- Q: Biến điệu thanh của 一/不 có hiện theo cách đọc thực tế không? → A: Không, hiện pinyin gốc cho khớp dữ liệu từ vựng và giáo trình.
- Q: Pinyin ruby hiện cả ở mặt thẻ Flashcard/Học không? → A: Không. Mặt trước thẻ để luyện nhớ mặt chữ, pinyin đã có ở mặt sau. Chỉ dùng cho câu (ngữ pháp, nghe, ví dụ).
- Q: Câu Cách nhớ viết tay hay sinh tự động? → A: Sinh tự động từ makemeahanzi theo mẫu, rồi rà sửa từng câu cho tự nhiên; ưu tiên dùng lại mẹo nhớ của bộ thủ trong `data/radicals.js`.
- Q: Kết quả luyện viết có ảnh hưởng lịch ôn FSRS không? → A: Không, chỉ lưu thống kê. Có thể nối vào FSRS ở spec sau.
- Q: Dữ liệu nét 1,5 MB nạp thế nào khi chạy file://? → A: Nạp bằng thẻ script chèn động (`document.createElement('script')`) chỉ khi ngôn ngữ là `zh`, trước khi khởi động các trang.

## Giả định

- Thư viện và dữ liệu trong mục "Hiện trạng" đã đúng phiên bản và giấy phép; không tải thêm từ mạng khi chạy web.
- Nghĩa tiếng Anh trong makemeahanzi được dịch sang tiếng Việt khi sinh Cách nhớ; nghĩa tiếng Việt của chữ vẫn lấy từ `HANZI_ZH[chữ].vi`.
- Chủ dự án kiểm tra trên Chrome/Edge trên Windows và trên điện thoại.
