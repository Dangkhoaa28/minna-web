# Danh sách việc: Làm lại 2 khối cuối trang Hôm nay

Commit nhỏ tiếng Việt (feat:/style:/test:/docs:). KHÔNG push. Chỉ tiếng Trung; tiếng Nhật giữ nguyên. Bản vẽ: https://claude.ai/artifact/1Zs2mSwXjyzggJKZVpAwHj (khối trái = Phương án A, khối phải = Phương án B).

## Giai đoạn 1: Lõi tính toán
- [x] T001 `js/core/forecast.js` + thẻ script trong `index.html`; `weekLoad()` (+ `progress.overdueCount()` nếu cần); test SC-001
- [x] T002 `roadmap(pace, now)`; test SC-002
- [x] T003 `defaultPace()`; test SC-003

## Giai đoạn 2: Lịch ôn tuần này (US1, US2 — Phương án A)
- [ ] T004 Khung HTML `#t-week` trong khối 5 (zh), ẩn biểu đồ cột cũ ở zh
- [ ] T005 Câu to + dòng phút/quá hạn; 7 ô ngày với nhãn Nghỉ/Nhẹ/Vừa/Nặng; ô Hôm nay nổi bật và bấm được
- [ ] T006 Hai hộp giải thích "Vì sao ngày nhiều, ngày ít?" và "Bỏ một ngày thì sao?" (SVG, không emoji)

## Giai đoạn 3: Chặng đường học (US3 — Phương án B)
- [ ] T007 Khung HTML `#t-road` (zh), ẩn "Bao giờ học xong?" cũ ở zh
- [ ] T008 Câu to + dòng nhỏ; con đường 7 nút (done/current/next), nhãn "Bạn ở đây", đoạn đường đã đi tô màu; cuộn ngang trên điện thoại
- [ ] T009 Nút tốc độ 5/10/15/20 (xem thử, không lưu), giữ lựa chọn khi trang tự vẽ lại mỗi phút

## Hoàn thiện
- [ ] T010 CSS theme sáng/tối, máy tính/điện thoại; so khớp bản vẽ (SC-004)
- [ ] T011 Gửi chủ dự án ảnh chụp 2 khối (máy tính + điện thoại, sáng + tối). **DỪNG, đợi đồng ý**
- [ ] T012 README.md phần trang Hôm nay (tiếng Trung)
- [ ] T013 `node tests/core.test.js` qua hết; kiểm tra tiếng Nhật không đổi
- [ ] T014 Báo cáo cho chủ dự án. KHÔNG push
