# Danh sách việc: Cách nhớ có hình + giọng người thật

**Đầu vào**: [spec.md](./spec.md), [plan.md](./plan.md)
Commit nhỏ tiếng Việt. KHÔNG push. Chỉ tiếng Trung; tiếng Nhật không đổi.

## Giai đoạn 1: Hình tượng hình (US1)
- [x] T001 [US1] Tách `pictureSection(ch)` dùng chung trong `js/ui/kanji-panel.js`
- [x] T002 [US1] Hiện mục "📜 Nhìn hình nhớ chữ" ở zh; ghi chú dạng phồn thể
- [x] T003 [P] [US1] Test: 72 chữ zh có hình (SC-003)

## Giai đoạn 2: Cách nhớ (US2)
- [x] T004 [US2] Viết lại `tools/hsk/build-mnemonics.py` theo 4 loại (tượng hình từ ety.hint, hội ý thành chuyện, hình thanh có "âm gần", không rõ nguồn gốc không gán nhãn)
- [x] T005 [US2] `tools/hsk/mnemonics-override.json`: rà tay 100% chữ HSK 1 (câu + nghĩa), sửa 好 và mọi chữ sai nghĩa
- [x] T006 [US2] Rà HSK 2, HSK 3: sửa câu cứng và nghĩa sai (ghi vào override)
- [x] T007 [US2] Chạy script, cập nhật `data/hanzi-zh.js`; panel hiện "Cách nhớ" không nhãn khi `e` rỗng
- [x] T008 [P] [US2] Test SC-001, SC-002
- [ ] T009 [US2] Gửi chủ dự án 20 câu mẫu (10 HSK 1, 5 HSK 2, 5 HSK 3) trước khi chốt. **DỪNG, đợi đồng ý**

## Giai đoạn 3: Giọng người thật (US3)
- [ ] T010 [US3] Clone audio-cmn (chỉ thư mục `24k-abr`), viết `tools/hsk/build-audio.js`, chép file cần vào `audio/zh/`, sinh `data/audio-zh.js`
- [ ] T011 [US3] `vendor/audio-cmn.LICENSE.md` (CC BY-SA, người thu âm), README
- [ ] T012 [US3] `speak()` ở zh: mp3 trước, Web Speech dự phòng; dừng file cũ khi phát mới
- [ ] T013 [P] [US3] Test tra file: từ có/không có file, chữ đơn → âm tiết
- [ ] T014 [US3] Ghi tỉ lệ từ HSK 1–3 có file và dung lượng `audio/zh/` (SC-005)

## Hoàn thiện
- [ ] T015 `node tests/core.test.js`; thử tay cả 2 ngôn ngữ, nhấp đúp `index.html`, tắt mạng thử phát âm
- [ ] T016 Báo cáo cho chủ dự án. KHÔNG push
