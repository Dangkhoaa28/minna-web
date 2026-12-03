# Danh sách việc: Công cụ chữ Hán cho chế độ tiếng Trung

**Đầu vào**: [spec.md](./spec.md), [plan.md](./plan.md)
**Định dạng**: `[ID] [P?] [Câu chuyện] Mô tả`. `[P]` = làm song song được.
Mỗi việc một commit nhỏ tiếng Việt. KHÔNG push. Chỉ implement khi chủ dự án đồng ý.

## Giai đoạn 1: Nạp thư viện

- [x] T001 `index.html`: thêm thẻ script `vendor/pinyin-pro.js`, `vendor/hanzi-writer.min.js`, `data/makemeahanzi-zh.js` đúng thứ tự (trước `js/core/utils.js` và `js/ui/kanji-panel.js`)
- [x] T002 `index.html`: nạp `data/hanzi-writer-zh.js` bằng `document.write` chỉ khi `lang.getCode() === 'zh'`
- [x] T003 Kiểm tra mở trang ở `ja` và `zh` không có lỗi console

## Giai đoạn 2: Pinyin trên chữ (US1)

- [x] T004 [US1] `js/core/utils.js`: hàm `pinyinRuby(text)` (toneSandhi tắt, escape HTML, giữ ký tự không phải chữ Hán)
- [x] T005 [P] [US1] Test `pinyinRuby` với 银行, 行不行, 长大, 很长, 觉得, 睡觉, câu có dấu câu và số
- [x] T006 [US1] `js/views/grammar.js`: câu ví dụ và mẫu câu ở `zh` dùng `pinyinRuby`, nút "Hiện pinyin" điều khiển
- [x] T007 [US1] `js/views/listen.js`: lời thoại và lựa chọn ở `zh` dùng `pinyinRuby`

## Giai đoạn 3: Xem nét và luyện viết (US2)

- [x] T008 [US2] `js/ui/hanzi-writer.js`: bọc HanziWriter (mount, animate, quiz) với `charDataLoader` đọc `HANZI_WRITER_DATA`
- [x] T009 [US2] `js/ui/kanji-panel.js` nhánh `isZh`: nút "▶ Xem nét", "✍ Luyện viết", kết quả "Đúng x/y nét", nút "Viết lại"; dự phòng `strokeSvg`
- [x] T010 [US2] `css/kanji.css`: ô viết co theo màn hình, `touch-action: none`
- [x] T011 [US2] `js/core/progress.js`: `state.writing`, `recordWriting`, tăng `SCHEMA_VERSION`, bước chuyển; test lưu và chuyển dữ liệu

## Giai đoạn 4: Cách nhớ (US3, thay T021 của spec 001)

- [x] T012 [US3] `tools/hsk/build-mnemonics.py`: sinh `s` và `e` cho 655 chữ từ `MMAH_ZH` + `RADICALS` + `HANZI_ZH`, rồi rà sửa câu cho tự nhiên
- [x] T013 [P] [US3] Test: 655/655 chữ có `s` không rỗng và `e` thuộc 3 loại
- [x] T014 [US3] `js/ui/kanji-panel.js`: hiện nhãn loại cấu tạo cạnh Cách nhớ ở `zh`

## Giai đoạn 5: Bộ thủ tiếng Trung (US4, thay T027 của spec 001)

- [x] T015 [US4] `tools/hsk/build-radicals-zh.py`: sinh `data/radicals-zh.js` (214 bộ + dạng giản thể + `hs`)
- [x] T016 [US4] `index.html` nạp `data/radicals-zh.js`; `js/views/radicals.js` chọn dữ liệu theo ngôn ngữ, ẩn tên tiếng Nhật ở `zh`
- [x] T017 [US4] `js/core/lang.js`: bỏ `radicals` khỏi `disabledViews` của `zh`
- [x] T018 [P] [US4] Test: có đủ các bộ giản thể (讠钅饣纟贝见车门马鸟页鱼), mỗi chữ HSK thuộc ít nhất một bộ

## Giai đoạn 6: Hoàn thiện

- [x] T019 README: mục pinyin trên chữ, luyện viết, Cách nhớ, Bộ thủ tiếng Trung; nguồn và giấy phép (pinyin-pro MIT, hanzi-writer MIT, hanzi-writer-data Arphic PL, makemeahanzi LGPL)
- [x] T020 `specs/001-chinese-language/tasks.md`: ghi T021 và T027 đã chuyển sang 002, đánh dấu theo kết quả thật
- [x] T021 Chạy `node tests/core.test.js` (qua hết); mở `index.html` kiểm tra cả `ja` và `zh` trên máy tính và điện thoại
- [x] T022 Báo cáo cho chủ dự án: việc đã xong, ảnh chụp hoặc mô tả, việc còn lại. KHÔNG push

## Thứ tự

Giai đoạn 1 trước. Sau đó giai đoạn 2, 3, 4, 5 làm song song được (4 trước 5 thì tiện, vì dùng chung bảng dịch bộ thủ). Giai đoạn 6 cuối cùng.
