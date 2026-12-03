# Đặc tả tính năng: Học tiếng Trung trong cùng web (nút đổi Nhật/Trung)

**Nhánh tính năng**: `001-chinese-language`
**Ngày tạo**: 2026-12-03
**Trạng thái**: Nháp, chờ chủ dự án duyệt
**Yêu cầu gốc**: "từ web đó tôi muốn có thêm tiếng trung nữa chỉ cần bấm đổi ngôn ngữ"; chọn chữ giản thể, HSK 3.0 (9 cấp), theo giáo trình HSK Standard Course.

## Kịch bản người dùng

### Câu chuyện 1: Đổi ngôn ngữ bằng một nút (Ưu tiên P1)

Người học bấm nút 🇯🇵/🇨🇳 ở thanh trên cùng. Web chuyển sang tiếng Trung: menu, dữ liệu, giọng đọc đổi theo. Bấm lại thì về tiếng Nhật, tiến độ tiếng Nhật còn nguyên.

**Vì sao P1**: mọi phần khác đều cần nút này và việc tách tiến độ.

**Kiểm tra độc lập**: đổi qua lại nhiều lần, tải lại trang; ngôn ngữ đang chọn được nhớ, số thẻ đến hạn của mỗi thứ tiếng không đổi.

1. **Cho trước** người học đã có tiến độ tiếng Nhật, **khi** bấm 🇨🇳, **thì** web hiện dữ liệu tiếng Trung và trang Hôm nay chỉ đếm thẻ tiếng Trung.
2. **Cho trước** đang ở tiếng Trung, **khi** bấm 🇯🇵, **thì** tiến độ tiếng Nhật y như trước khi đổi.
3. **Cho trước** đang ở tiếng Trung, **khi** tải lại trang, **thì** web vẫn mở ở tiếng Trung.

### Câu chuyện 2: Học từ vựng HSK 1 có pinyin (Ưu tiên P1)

Người học chọn bài HSK 1 (chia theo bài của giáo trình HSK Standard Course), học từ mới, ôn bằng FSRS, lật flashcard, làm kiểm tra chọn nghĩa và kiểm tra gõ pinyin. Bấm 🔊 nghe giọng tiếng Trung.

**Kiểm tra độc lập**: học 10 từ HSK 1, chấm điểm, thấy lịch ôn; làm 10 câu kiểm tra gõ pinyin có/không dấu thanh đều được chấm đúng.

1. **Cho trước** ở tiếng Trung, **khi** mở Flashcard, **thì** mặt trước hiện chữ Hán giản thể, mặt sau hiện pinyin có dấu và nghĩa tiếng Việt.
2. **Khi** gõ `ni3hao3`, `nǐhǎo` hoặc `nihao` cho 你好, **thì** được tính đúng (bỏ dấu chỉ khi người học bật tuỳ chọn "không cần dấu thanh").
3. **Khi** bấm 🔊, **thì** trình duyệt đọc bằng giọng `zh-CN`.

### Câu chuyện 3: Ô chữ Hán (Ưu tiên P2)

Bên cạnh từ có chữ Hán, có ô hiện thứ tự nét (chữ giản thể), âm Hán Việt, pinyin, nghĩa, bộ thủ thành phần và câu chuyện dễ nhớ, giống ô kanji hiện nay.

### Câu chuyện 4: Ngữ pháp HSK (Ưu tiên P2)

Trang Ngữ pháp có bộ ngữ pháp HSK 1 trở lên: mẫu, nghĩa, cách ghép, ví dụ có pinyin, kiểm tra nhóm.

### Câu chuyện 5: Mở rộng HSK 2–9 và luyện nghe HSK (Ưu tiên P3)

Thêm từ vựng HSK 2 đến 7–9 theo từng đợt; trang Luyện nghe có dạng câu hỏi theo đề HSK.

### Trường hợp đặc biệt

- Từ có nhiều cách đọc (多音字, ví dụ 行 háng/xíng): pinyin lấy theo từ, không theo chữ.
- Biến điệu thanh (不, 一, hai thanh 3 liền nhau): hiển thị pinyin gốc theo từ điển, chấp nhận cả hai khi gõ.
- Trình duyệt không có giọng `zh-CN`: hiện thông báo nhẹ, không làm hỏng trang.
- Người dùng cũ đã đồng bộ Supabase: bản trên mây chưa có phần tiếng Trung thì gộp không được làm mất gì.
- Chữ giản thể trùng hình với kanji Nhật nhưng khác nghĩa/nét: dữ liệu chữ Hán tách riêng, không dùng chung `data/kanji.js`.

## Yêu cầu

### Yêu cầu chức năng

- **FR-001**: Có nút đổi ngôn ngữ Nhật/Trung ở thanh trên (máy tính và điện thoại), nhớ lựa chọn qua các lần mở.
- **FR-002**: Tiến độ, nhật ký học, cấu hình bài đã chọn được lưu riêng cho từng ngôn ngữ; tiến độ tiếng Nhật hiện có không bị đổi.
- **FR-003**: Đồng bộ Supabase lưu cả hai ngôn ngữ mà không bắt chủ dự án chạy lại SQL.
- **FR-004**: Từ vựng tiếng Trung dùng chữ giản thể, theo **đại cương HSK 3.0 bản 2025** (cấp 1: 300 từ, cấp 2: 200 từ mới, cấp 3: 500 từ mới, …, nhóm 7–9), có pinyin dấu thanh và nghĩa tiếng Việt.
- **FR-005**: Từ HSK 1 chia thành **15 bài theo HSK Standard Course 1** (tên bài giữ như sách: 你好, 谢谢你, 你叫什么名字, …, 我是坐飞机来的). Từ của HSK 1 bản 2025 mà sách không dạy được gom vào các phần **"HSK 1 bổ sung"** sau bài 15, mỗi phần khoảng 25 từ, xếp theo chủ đề.
- **FR-006**: Các trang Hôm nay, Ôn tập, Học, Flashcard, Kiểm tra, Thống kê dùng chung cho cả hai ngôn ngữ.
- **FR-007**: Kiểm tra gõ cách đọc ở tiếng Trung nhận pinyin (dấu, số thanh, hoặc không dấu nếu bật tuỳ chọn).
- **FR-008**: Phát âm dùng `zh-CN` khi ở tiếng Trung.
- **FR-009**: Trang chỉ có ở tiếng Nhật (Bộ thủ kiểu Nhật, Luyện nghe JLPT) bị ẩn hoặc thay bằng bản tiếng Trung khi đổi sang tiếng Trung.
- **FR-010**: Web vẫn chạy bằng `file://` và GitHub Pages, không cần build.

### Thực thể chính

- **Gói ngôn ngữ**: mã (`ja`, `zh`), tên hiển thị, giọng đọc, danh sách cấp/bài, các trang được bật, nguồn dữ liệu.
- **Từ vựng tiếng Trung**: chữ giản thể, pinyin, nghĩa tiếng Việt, cấp HSK, bài.
- **Chữ Hán**: chữ, Hán Việt, pinyin, nghĩa, nét viết, thành phần, câu chuyện nhớ.
- **Tiến độ theo ngôn ngữ**: thẻ FSRS, nhật ký, cấu hình, như kho tiến độ hiện có nhưng tách theo mã ngôn ngữ.

## Tiêu chí thành công

- **SC-001**: Đổi ngôn ngữ mất dưới 1 giây và không làm thay đổi bất kỳ thẻ tiếng Nhật nào (test tự động kiểm tra).
- **SC-002**: Người học hoàn thành được một phiên học HSK 1 (học, ôn, kiểm tra) chỉ trong tiếng Trung.
- **SC-003**: 100% từ HSK 1 có pinyin và nghĩa tiếng Việt.
- **SC-004**: `node tests/core.test.js` vẫn chạy qua, có thêm test cho tách tiến độ.

## Giả định

- Bắt đầu từ HSK 1; các cấp sau làm dần.
- Danh sách từ: đại cương chính thức 《新版HSK考试大纲（词汇、汉字、语法）》 công bố tháng 12/2025 (chinesetest.cn), bản chép thành file chữ ở repo becky82/mteh (`sources/HSK3.1`). Đã kiểm tra: cấp 1 có 300 từ.
- Pinyin: ghép từ ivankra/hsk30 (MIT); 9 từ cấp 1 không có ở đó (你好, 这个, 一下, …) thì điền tay và kiểm tra với CC-CEDICT.
- Nghĩa tiếng Việt do Claude dịch, chủ dự án sửa nếu sai.
- Sách HSK Standard Course 1 soạn cho HSK cũ (khoảng 150 từ, 15 bài). Nhà xuất bản BLCU đã phát hành gói nâng cấp miễn phí cho HSK 3.0 nhưng không có danh sách từ công khai. Không tìm thấy nguồn mở nào ghi từ theo từng bài, nên việc xếp từ vào bài do Claude làm dựa trên chủ đề và ngữ pháp từng bài (nguồn tên bài và ngữ pháp: AllSet Learning Chinese Grammar Wiki). Đây là bản gần đúng, chủ dự án đối chiếu với sách và báo lại nếu lệch.
- Không chép nội dung sách (hội thoại, bài tập); chỉ dùng tên bài để nhóm từ.
- Giao diện vẫn bằng tiếng Việt cho cả hai ngôn ngữ.

## Câu hỏi còn mở

- Nếu chủ dự án có sách, đối chiếu từ của từng bài để sửa chỗ xếp lệch.
- Có cần tuỳ chọn ẩn/hiện pinyin trên thẻ (để luyện nhớ mặt chữ) không?
