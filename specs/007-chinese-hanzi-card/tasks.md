# Danh sách việc: Làm lại thẻ chữ Hán

Commit nhỏ tiếng Việt. KHÔNG push. Chỉ tiếng Trung.

## Giai đoạn 1: Giao diện thẻ mới (US1)
- [x] T001 `pinyin.toneOf` + `tonedPinyinHtml` + màu `--tone1..5`; test SC-002
- [x] T002 `kanji-panel.js` nhánh zh: đầu thẻ mới, bỏ dòng lặp, không còn ký tự IDS
- [x] T003 Hàng ô thành phần (màu theo vai trò nghĩa/âm/hình), bấm mở hộp chi tiết; thẻ rút gọn cho thành phần ngoài HSK
- [x] T004 Khối Cách nhớ 2 dòng (câu ngắn + dòng âm), đặt hình tượng hình cạnh câu nếu có
- [x] T005 CSS máy tính/điện thoại, theme sáng/tối

## Giai đoạn 2: Nội dung HSK 1–3 (US2)
- [x] T006 Script sinh `parts`, `s`, `sa`, `e`; dùng chung override với spec 005
- [x] T007 Rà tay 100% chữ HSK 1 (nghĩa, thành phần, câu ngắn có hình ảnh)
- [ ] T008 Gửi chủ dự án 20 thẻ mẫu (10 HSK 1, 5 HSK 2, 5 HSK 3). **DỪNG, đợi đồng ý**
- [ ] T009 Rà HSK 2, HSK 3; chạy script; test SC-001

## Giai đoạn 3: Chữ HSK 4–6 (US3)
- [ ] T010 Danh sách chữ mới HSK 4–6; sửa `build-hanzi-libs.js` nhận nhiều cấp; sinh dữ liệu nét + makemeahanzi
- [ ] T011 Âm Hán Việt + nghĩa + Cách nhớ cho chữ HSK 4–6 (rà tay chữ hay gặp); nạp theo cấp
- [ ] T012 Báo cáo số chữ, dung lượng

## Giai đoạn 4: Chữ HSK 7–9 (US4, làm sau cùng)
- [ ] T013 Như T010–T011 cho HSK 7–9, chia đợt, mỗi đợt báo cáo

## Hoàn thiện
- [ ] T014 README: nguồn dữ liệu mới
- [ ] T015 `node tests/core.test.js`; thử tay SC-003 cả 2 ngôn ngữ
- [ ] T016 Báo cáo cho chủ dự án. KHÔNG push
