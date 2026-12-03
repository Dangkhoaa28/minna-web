# Đặc tả tính năng: Gộp và sắp xếp lại luồng học tiếng Trung

**Nhánh tính năng**: `003-chinese-learning-flow`
**Ngày tạo**: 2026-12-03
**Trạng thái**: Đã làm rõ, chờ chủ dự án duyệt rồi mới implement
**Yêu cầu gốc**: "rà soát lại logic của phần học tiếng trung chỗ nào cần gộp thuận tiện thì đề xuất"; chủ dự án đồng ý đề xuất 8 điểm và dặn: "cái số 2 khi gộp thiết kế lại bố cục logic thuận tiện cho người học".
**Liên quan**: dựa trên 001 (chế độ tiếng Trung) và 002 (pinyin, luyện viết, Cách nhớ, Bộ thủ tiếng Trung, đã xong 22/22). Trang Bộ thủ riêng của 002 được chuyển vào trang Chữ Hán.

## Hiện trạng (chế độ tiếng Trung)

- Menu có 9 mục: Hôm nay, Ôn tập, Học & kiểm tra, Flashcard, Chữ Hán, Bộ thủ, Ngữ pháp, Luyện nghe, Thống kê.
- Ba "đường học" tách rời, mỗi đường có thẻ ôn và chỉ tiêu học mới riêng: từ vựng (thẻ theo id từ), chữ Hán (`k:<chữ>`, `kanjiNewLeftToday`), bộ thủ (`r:<số>`, `radicalNewLeftToday`).
- "Học từ mới", "Kiểm tra", "Flashcard" là 3 trang riêng, người học phải tự chọn bài ở từng trang (`learnLessons`, `quizLessons`, `cardLessons`).
- Lỗi đã biết: còn chữ "kanji" ở vài chỗ khi đang ở tiếng Trung; ô chữ Hán vẽ đường kẻ giữa (lưới 田) quá mảnh, khó nhìn.

## Kịch bản người dùng

### Câu chuyện 1: Một trang "Học" có lộ trình rõ ràng (Ưu tiên P1)

Người học mở **Học**, thấy ngay bài đang học (ví dụ "HSK 1 · Bài 3 · 你叫什么名字"), thanh tiến độ của bài, và một nút lớn **"Học tiếp"**. Bấm vào là vào một phiên có hướng dẫn, gồm nhiều nhóm nhỏ:

1. **Làm quen** (5 từ một nhóm): mỗi từ hiện chữ, pinyin, nghĩa, nghe phát âm. Có nút "Xem chữ" mở chi tiết từng chữ Hán ngay tại chỗ. Chữ mới (chưa gặp ở từ nào trước đó) có bước **viết 1 lần** (bật/tắt được).
2. **Kiểm tra nhanh**: ngay sau nhóm, 5 câu xen kẽ (chọn nghĩa / chọn chữ theo nghĩa / gõ pinyin). Câu sai được hỏi lại cuối nhóm.
3. **Ghi lịch ôn tự động**: kết quả kiểm tra nhanh thành lần chấm đầu tiên (đúng ngay → Nhớ; sai rồi mới đúng → Khó; sai 2 lần → Quên). Người học không phải tự chấm ở lần đầu.

Lặp nhóm cho tới hết chỉ tiêu từ mới hôm nay hoặc hết bài. Màn hình kết thúc hiện tóm tắt (số từ, số chữ mới, câu sai) và gợi ý bước tiếp: "Ngữ pháp bài này", "Lật thẻ bài này", "Học tiếp bài sau".

Phía dưới nút chính có khu **Luyện thêm**, gồm các công cụ không đổi lịch ôn: Lật thẻ (flashcard tự do), Kiểm tra cả bài/nhiều bài, Danh sách từ của bài kèm trạng thái.

**Kiểm tra độc lập**: người mới mở app lần đầu, bấm "Học tiếp", học xong 10 từ HSK 1 bài 1 mà không phải chọn gì; hôm sau trang Ôn tập có đúng các từ đó theo lịch.

1. **Cho trước** chưa chọn bài nào, **khi** mở Học, **thì** bài mặc định là bài đầu tiên chưa học xong của cấp thấp nhất.
2. **Khi** học xong một bài, **thì** bài kế tiếp tự thành "bài đang học"; vẫn đổi bài thủ công được (ô chọn cấp + bài gọn trong 1 dòng).
3. **Khi** bấm "Lật thẻ" trong Luyện thêm, **thì** lịch ôn không đổi.
4. **Khi** đang giữa phiên mà thoát, **thì** những nhóm đã xong vẫn được lưu.

### Câu chuyện 2: Từ vựng là cửa chính, chữ Hán mở ngay trong từ (Ưu tiên P1)

Ở bất kỳ đâu có một từ (Làm quen, Lật thẻ, Danh sách từ, Ôn tập), bấm vào một chữ trong từ sẽ mở **chi tiết chữ** ngay tại chỗ (ngăn trượt/hộp): pinyin, Hán Việt, nghĩa, Cách nhớ, loại cấu tạo, bộ thủ, Xem nét, Luyện viết, các từ khác có chữ này.

**Kiểm tra độc lập**: trong phiên học từ 汉语, bấm 汉 thấy chi tiết chữ 汉 mà không rời phiên.

### Câu chuyện 3: Một hàng ôn tập chung (Ưu tiên P1)

Chữ Hán được tự thêm vào hàng ôn khi người học học xong lần đầu một từ có chứa chữ đó (nếu chữ đó chưa có thẻ). Trang Ôn tập và nút "Bắt đầu hôm nay" ôn chung từ và chữ, xen kẽ nhau. Chỉ còn **một** chỉ tiêu "từ mới mỗi ngày". Bộ thủ không còn thẻ ôn.

**Kiểm tra độc lập**: học từ 学生 (chữ 学, 生 chưa có thẻ) → có thêm 2 thẻ chữ; hôm nay không đếm vào chỉ tiêu từ mới.

### Câu chuyện 4: Trang Chữ Hán có tab Bộ thủ (Ưu tiên P2)

Trang **Chữ Hán** có 2 tab: **Chữ** (danh sách theo cấp HSK, lọc "đã học / chưa học", tìm theo chữ, pinyin hoặc Hán Việt) và **Bộ thủ** (lưới bộ thủ như trang Bộ thủ hiện nay, có dạng giản thể). Bấm một bộ → danh sách chữ HSK chứa bộ đó. Trong chi tiết chữ, bấm bộ thủ → nhảy sang tab Bộ thủ, mở đúng bộ đó.

### Câu chuyện 5: Trang "Ngữ pháp & Nghe" (Ưu tiên P2)

Một trang có 2 tab **Ngữ pháp** và **Nghe**, dùng chung ô chọn cấp/bài. Ngữ pháp mặc định mở bài đang học. Nghe chọn theo cấp HSK.

### Câu chuyện 6: Sửa lỗi hiển thị (Ưu tiên P1)

Không còn chữ "kanji" nào ở chế độ tiếng Trung. Ô chữ Hán và ô luyện viết dùng lưới 田 rõ ràng: viền ngoài liền, 2 đường giữa nét đứt, đủ đậm ở cả theme sáng và tối.

### Trường hợp đặc biệt

- Người dùng cũ đã có thẻ bộ thủ (`r:`) ở tiếng Trung: giữ nguyên dữ liệu, chỉ không đưa vào hàng ôn; Thống kê vẫn đếm lịch sử cũ.
- Người dùng cũ đã có thẻ chữ (`k:`) học riêng: giữ nguyên lịch; chữ đã có thẻ thì không tạo lại.
- Đường dẫn cũ `#quiz`, `#cards`, `#radicals`, `#listen` vẫn mở được (chuyển sang trang và tab mới).
- Từ không có chữ Hán mới: bỏ bước viết.
- Bài ít hơn 5 từ còn lại: nhóm cuối nhỏ hơn.
- Chỉ tiêu từ mới đã hết: nút chính đổi thành "Ôn trước" hoặc "Học thêm (vượt chỉ tiêu)", có ghi rõ.

## Yêu cầu

### Yêu cầu chức năng

- **FR-001**: Ở `zh`, menu (máy tính và thanh dưới điện thoại) còn 6 mục: Hôm nay · Học · Ôn tập · Chữ Hán · Ngữ pháp & Nghe · Thống kê.
- **FR-002**: Trang Học có: ô chọn cấp/bài (1 dòng), tiến độ bài, nút "Học tiếp", khu Luyện thêm (Lật thẻ, Kiểm tra, Danh sách từ). Một cấu hình bài chung thay cho `learnLessons`/`quizLessons`/`cardLessons` ở `zh`.
- **FR-003**: Phiên "Học tiếp" chạy theo nhóm 5 từ: Làm quen → (Viết chữ mới) → Kiểm tra nhanh → ghi lịch ôn tự động theo bảng ở Câu chuyện 1.
- **FR-004**: Có tuỳ chọn trong trang Học: số từ mỗi nhóm (3–8, mặc định 5), bật/tắt bước viết (mặc định bật), kiểu kiểm tra nhanh (trộn / chỉ chọn / chỉ gõ, mặc định trộn), từ mới mỗi ngày (mặc định 10).
- **FR-005**: Bấm chữ trong một từ mở chi tiết chữ tại chỗ (dùng lại `KanjiPanel` ở chế độ zh), có ở Làm quen, Lật thẻ, Danh sách từ, phiên Ôn tập.
- **FR-006**: *(Đã sửa theo spec 004 `zhAutoChars`, mặc định tắt)* Khi bật công tắc "Thêm chữ Hán vào ôn tập", tạo thẻ `k:<chữ>` cho các chữ thuộc những từ đã học có trong `HANZI_ZH` mà chưa có thẻ.
- **FR-007**: Ở `zh`, bỏ chỉ tiêu học chữ mới riêng và học bộ thủ mới riêng; thẻ `r:` không vào hàng ôn; dữ liệu cũ không bị xoá.
- **FR-008**: Trang Chữ Hán có tab Chữ và tab Bộ thủ (dùng lại `radicals.js` làm nội dung tab), tìm kiếm theo chữ/pinyin/Hán Việt.
- **FR-009**: Trang Ngữ pháp & Nghe gộp `grammar.js` và `listen.js` thành 2 tab, chung ô chọn cấp/bài.
- **FR-010**: Router đổi hướng `#quiz`, `#cards` → `#learn` (mở đúng công cụ), `#radicals` → `#kanji` tab Bộ thủ, `#listen` → trang Ngữ pháp & Nghe tab Nghe.
- **FR-011**: Không còn chữ "kanji" ở `zh` (mọi nhãn đi qua `lang.t`); lưới 田 rõ ràng ở ô chữ và ô viết.
- **FR-012**: Tiếng Nhật giữ nguyên menu, trang và hành vi.
- **FR-013**: Đổi định dạng tiến độ zh thì tăng `SCHEMA_VERSION`, có bước chuyển (gộp 3 danh sách bài cũ thành 1, đặt bài đang học), có test.

### Thực thể chính

- **Bài đang học** (`config.zhCurrent`: cấp + bài) và **danh sách bài đã chọn** (`config.zhLessons`).
- **Phiên học có hướng dẫn**: nhóm từ, bước hiện tại, kết quả kiểm tra nhanh từng từ.
- **Thẻ ôn**: từ (id từ), chữ (`k:<chữ>`); bộ thủ (`r:`) chỉ còn là dữ liệu cũ.
- **Tuỳ chọn học** (`config.zhChunk`, `config.zhWriteStep`, `config.zhQuizMode`, `config.newPerDay`).

## Tiêu chí thành công

- **SC-001**: Từ lúc mở app tới khi bắt đầu học từ mới: tối đa 2 lần bấm (Học → Học tiếp), không phải chọn bài.
- **SC-002**: Menu tiếng Trung có đúng 6 mục; mọi đường dẫn cũ vẫn mở được (test router).
- **SC-003**: Học 1 từ có 2 chữ mới → đúng 1 thẻ từ + 2 thẻ chữ được tạo; chỉ tiêu từ mới giảm 1 (test).
- **SC-004**: Tiến độ cũ (thẻ từ, thẻ chữ, thẻ bộ thủ, 3 danh sách bài) được giữ sau khi chuyển định dạng (test).
- **SC-005**: Ở `zh`, không chuỗi giao diện nào chứa "kanji" (test quét bảng chữ của `lang.js` + kiểm tra tay).
- **SC-006**: Tiếng Nhật: mọi test cũ vẫn qua, menu và trang không đổi.
- **SC-007**: `node tests/core.test.js` qua hết.

## Làm rõ (Clarifications)

### Phiên 2026-12-03

- Q: Bộ thủ có cần thẻ ôn riêng không? → A: Không. Bộ thủ chỉ để tra cứu (đề xuất của Claude; chủ dự án không phản đối).
- Q: Đổi menu cho cả tiếng Nhật? → A: Không, chỉ tiếng Trung; tiếng Nhật giữ nguyên.
- Q: Trang Học chỉ là 3 tab ghép lại? → A: Không. Chủ dự án yêu cầu thiết kế lại thành một lộ trình có hướng dẫn (Làm quen → Kiểm tra nhanh → lịch ôn tự động), công cụ phụ để ở khu Luyện thêm.
- Q: Lần chấm đầu của từ mới do người học tự chấm hay tự động? → A: Tự động từ kết quả kiểm tra nhanh, để phiên học nhanh hơn. Các lần ôn sau vẫn tự chấm 4 nút như cũ.
- Q: Chữ Hán có tính vào chỉ tiêu từ mới không? → A: Không. Chữ tự thêm theo từ, không giới hạn riêng.

## Giả định

- Ngữ pháp đã chia theo bài HSK; Luyện nghe chưa chia theo bài nên tab Nghe lọc theo cấp.
- Giao diện dùng lớp daisyUI/Tailwind sẵn có (tabs, steps, progress, modal/drawer).
- Chưa đổi gì phía Supabase ngoài nội dung trạng thái zh.
