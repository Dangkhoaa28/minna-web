# Danh sách việc: Học tiếng Trung trong cùng web

**Đầu vào**: [spec.md](./spec.md), [plan.md](./plan.md)
**Định dạng**: `[ID] [P?] [Câu chuyện] Mô tả`. `[P]` = làm song song được.
Chỉ bắt đầu khi chủ dự án nói "làm bước 1". Mỗi việc một commit nhỏ.

## Giai đoạn 1: Nền tảng (bước 1)

- [x] T001 [US1] Tạo `js/core/lang.js`: đọc/ghi `mnn-lang`, khai báo gói `ja` và `zh`
- [x] T002 [US1] Test cho `lang.js` trong `tests/core.test.js`
- [x] T003 [US1] `js/core/progress.js`: khoá lưu theo ngôn ngữ, giữ `mnn-app` cho tiếng Nhật
- [x] T004 [US1] Test: đổi ngôn ngữ không làm đổi thẻ tiếng Nhật
- [x] T005 [US1] `js/core/cloud.js`: gộp/đẩy trường `zh`, chịu được payload cũ; thêm test
- [x] T006 [US1] `index.html` + `js/ui/theme.js` (hoặc file mới): nút 🇯🇵/🇨🇳 trên thanh trên và menu điện thoại
- [x] T007 [US1] `js/ui/components.js`: giọng đọc theo gói ngôn ngữ
- [x] T008 [US1] Ẩn trang chưa có bản tiếng Trung (Bộ thủ, Luyện nghe) khi ở `zh`
- [x] T009 [US1] Chép file đã đổi sang `C:\Users\HP\Downloads\minna-web`

**Điểm dừng**: bấm đổi được, tiến độ tiếng Nhật nguyên vẹn, tiếng Trung còn trống dữ liệu.

## Giai đoạn 2: Từ vựng HSK 1 (bước 2)

- [x] T010 [P] [US2] `tools/hsk/`: script đọc danh sách 300 từ HSK 1 (đại cương 2025, qua becky82/mteh), ghép pinyin từ ivankra/hsk30, xuất `data/zh/vocab-hsk1.js`
- [x] T011 [US2] Dịch nghĩa tiếng Việt cho HSK 1, rà lại các từ nhiều cách đọc
- [x] T012 [US2] Xếp từ vào 15 bài HSK Standard Course 1 theo chủ đề/ngữ pháp từng bài; phần còn lại vào "HSK 1 bổ sung" (khoảng 25 từ mỗi phần)
- [x] T013 [P] [US2] `js/core/pinyin.js`: so pinyin dấu / số thanh / không dấu; có test
- [x] T014 [US2] `js/core/vocab.js` đọc dữ liệu theo gói; tab cấp độ HSK ở Học, Flashcard
- [x] T015 [US2] `js/views/quiz.js`: kiểu gõ pinyin khi ở `zh`
- [x] T016 [US2] Trang Hôm nay, Thống kê: nhãn "Bao giờ học xong?" theo HSK
- [x] T017 [US2] README: mục tiếng Trung, nguồn dữ liệu, giấy phép
- [x] T018 [US2] Chép file đã đổi sang thư mục trên máy chủ dự án

**Điểm dừng (MVP)**: học, ôn, kiểm tra được HSK 1.

## Giai đoạn 3: Ô chữ Hán (bước 3)

- [x] T019 [P] [US3] Kiểm tra giấy phép Hanzi Writer và dữ liệu nét; chép vào `vendor/`
- [x] T020 [P] [US3] `data/zh/hanzi.js`: Hán Việt, pinyin, nghĩa, thành phần cho chữ HSK 1
- [x] T021 [US3] Câu chuyện nhớ cho từng chữ HSK 1 *(Chuyển sang spec `002` — làm bằng dữ liệu MakeMeAHanzi)*
- [x] T022 [US3] `ui/kanji-panel.js` + `views/kanji.js`: chế độ "Chữ Hán" cho `zh`

## Giai đoạn 4: Ngữ pháp HSK 1 (bước 4)

- [x] T023 [US4] `data/zh/grammar-hsk1.js`: mẫu, nghĩa, cách ghép, ví dụ có pinyin
- [x] T024 [US4] `views/grammar.js` đọc bộ ngữ pháp theo gói

## Giai đoạn 5: Mở rộng (bước 5)

- [x] T025 [US5] Từ vựng HSK 2, 3 (rồi 4–6, 7–9) theo cùng quy trình T010–T012
- [x] T026 [US5] Luyện nghe HSK: dạng câu hỏi, tranh, giọng `zh-CN`
- [x] T027 [US5] Bộ thủ tiếng Trung (dùng lại `radicals.js` với dữ liệu giản thể)

## Giai đoạn 6: Hội tụ (Convergence)

- [x] T028 [US3] Bổ sung câu "Cách nhớ" (trường `s`) cho 655 chữ trong `data/hanzi-zh.js` *(Chuyển sang spec `002` — làm bằng dữ liệu MakeMeAHanzi)*
- [x] T029 [US5] Từ vựng HSK 4, 5, 6 và nhóm 7–9 (HSK 3.0 bản 2025: `becky82/mteh` + pinyin `ivankra/hsk30`): `data/vocab-zh-hsk4.js`, `hsk5.js`, `hsk6.js`, `hsk7-9.js`, nghĩa Việt, phần ~50 từ, số bài không trùng, tab cấp độ, "Bao giờ học xong?", có test đếm số từ
- [x] T030 [US5] Bật trang Bộ thủ cho tiếng Trung (bỏ `'radicals'` khỏi `disabledViews` trong `js/core/lang.js`), dùng lại `js/views/radicals.js` với dữ liệu bộ thủ giản thể, có test

## Thứ tự

Giai đoạn 1 phải xong trước mọi giai đoạn khác. Giai đoạn 3 và 4 làm song song được sau giai đoạn 2.
