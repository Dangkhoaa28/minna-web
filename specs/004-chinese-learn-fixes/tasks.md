# Danh sách việc: Sửa lỗi phiên "Học tiếp" tiếng Trung

**Đầu vào**: [spec.md](./spec.md), [plan.md](./plan.md)
Mỗi lỗi commit riêng, tiếng Việt (fix:/style:/test:/docs:). KHÔNG push. Tiếng Nhật không đổi.

## Lỗi 1: Ngữ pháp mở đúng bài (US1)
- [x] T001 [US1] Nút "Ngữ pháp bài này" / "Lật thẻ bài này" truyền `g.lesson` qua router; `grammar.js`, `cards.js` đọc `router.param`
- [x] T002 [US1] Test SC-001

## Lỗi 2: Chữ Hán vào ôn tập theo công tắc (US2)
- [x] T003 [US2] `progress.js`: `zhAutoChars` (mặc định false), tăng `SCHEMA_VERSION`, bước chuyển; hàng ôn zh bỏ `k:` khi tắt
- [x] T004 [US2] `learnflow.js` + `session.js`: chỉ tạo thẻ chữ khi bật, chỉ chữ của từ đã học; lần bật đầu bổ sung cho từ đã học trước đó
- [x] T005 [US2] `learn.js`: công tắc trong ⚙; màn tóm tắt không nói "chữ mới vào ôn tập" khi tắt
- [x] T006 [US2] Test SC-002; ghi chú vào spec 003 (FR-006 đã đổi)

## Lỗi 3: Văng ra khỏi phiên (US3) ⚠ báo cáo trước
- [x] T007 [US3] Thử tái hiện các nguyên nhân a–d (và tìm thêm), viết `specs/004-chinese-learn-fixes/bao-cao-loi-3.md`, gửi chủ dự án. **DỪNG, đợi đồng ý**
- [ ] T008 [US3] Bộ thủ hiện tại chỗ khi đang trong phiên/hộp chi tiết
- [ ] T009 [US3] Nút ✕ góc trên + hộp xác nhận daisyUI, bỏ `#s-exit`
- [ ] T010 [US3] Lưu/khôi phục phiên guided bằng `sessionStorage`; router khôi phục `#session`; test SC-003
- [ ] T011 [US3] `touch-action: none` vùng viết, `overscroll-behavior: contain` trang phiên
- [ ] T012 [US3] Sửa thêm các nguyên nhân khác ghi trong báo cáo (nếu có)

## Lỗi 4: Khung học từ to và cân xứng (US4)
- [ ] T013 [US4] Bỏ nút "Xem chữ"
- [ ] T014 [US4] Bố cục thẻ Làm quen + Kiểm tra nhanh: cỡ chữ, kích thước thẻ, 2 cột máy tính / dọc điện thoại, chữ bấm được không viền

## Hoàn thiện
- [ ] T015 Chạy `node tests/core.test.js`; thử tay SC-004, SC-005 trên máy tính và điện thoại, cả 2 ngôn ngữ
- [ ] T016 Báo cáo cho chủ dự án. KHÔNG push
