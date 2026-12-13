# Đặc tả: Sửa lỗi phiên "Học tiếp" tiếng Trung

**Nhánh tính năng**: `004-chinese-learn-fixes`
**Ngày tạo**: 2026-12-03
**Trạng thái**: Chờ chủ dự án duyệt
**Yêu cầu gốc** (chủ dự án, 2026-12-03):
1. Ngữ pháp nhảy sang bài 2: học xong bài 1 thì app đã chuyển sang bài 2 trước khi bấm nút. Sửa để nút mở đúng bài vừa học.
2. Chữ Hán tự vào ôn tập. Sửa bằng một công tắc, mặc định tắt. Chỉ thêm những từ đã học trong bài.
3. Hay bị văng ra (4 nguyên nhân nghi ngờ). Sửa để phiên học được lưu lại, muốn thoát phải bấm ✕ rồi xác nhận. **Báo cáo lỗi để tôi xem trước khi sửa.**
4. Nút "Xem chữ" vô dụng. Bỏ nút, làm khung học từ và chữ của từ to khoảng gấp đôi, thiết kế lại cho cân xứng và dễ nhìn.

**Liên quan**: sửa lại một phần spec 003 (FR-006 tự thêm thẻ chữ). Chỉ chế độ tiếng Trung; tiếng Nhật không đổi.

## Kịch bản người dùng

### Câu chuyện 1: Nút "Ngữ pháp bài này" mở đúng bài (P1)

**Nguyên nhân đã tìm thấy**: `js/views/session.js` › `completeGuidedChunk()` gọi `learnflow.advanceIfDone()` trước khi hiện màn tóm tắt, nên `zhCurrent` đã thành bài kế tiếp. Nút `data-gfin="grammar"` gọi `router.go('grammar')`, và `grammar.js` mở `learnflow.currentLesson()`.

1. **Cho trước** vừa học xong bài 1 (bài hết từ mới), **khi** bấm "Ngữ pháp bài này", **thì** mở ngữ pháp bài 1.
2. **Khi** bấm "Lật thẻ bài này", **thì** mở thẻ của bài 1.
3. **Khi** quay lại trang Học, **thì** bài đang học là bài 2 (vẫn tự chuyển bài như cũ).

### Câu chuyện 2: Ôn tập chỉ có từ đã học; chữ Hán chỉ vào khi bật công tắc (P1)

**Nguyên nhân**: `completeGuidedChunk()` gọi `learnflow.addCharCards(w)` cho mọi từ (FR-006 của spec 003).

1. **Cho trước** công tắc "Thêm chữ Hán vào ôn tập" đang tắt (mặc định), **khi** học xong một nhóm từ, **thì** chỉ các từ vừa học vào Ôn tập, không có thẻ chữ nào.
2. **Cho trước** công tắc bật, **khi** học xong nhóm từ, **thì** chỉ các chữ Hán nằm trong những từ đã học của bài đó được thêm (không thêm chữ của từ chưa học).
3. **Cho trước** đã có thẻ chữ tạo tự động từ trước, **khi** công tắc tắt, **thì** các thẻ đó không hiện trong Ôn tập và không bị xoá; bật lại thì chúng xuất hiện lại.
4. **Khi** bật công tắc lần đầu, **thì** app thêm thẻ chữ cho các từ đã học trước đó của những bài đã học (để không bị thiếu).

### Câu chuyện 3: Không bị văng ra khỏi phiên học (P1, có bước báo cáo trước)

**Nguyên nhân nghi ngờ** (phải xác nhận lại bằng cách thử):
- a. Bấm bộ thủ trong ô chữ Hán bên phải phiên học (`#s-kp`) hoặc trong hộp chi tiết chữ → `Minna.views.radicals.openRadical()` → `router.go('kanji','radicals')`, rời phiên.
- b. Nút "Dừng và về trang Hôm nay" (`#s-exit`) nằm sát nút "🔊 Nghe phát âm", dễ bấm nhầm trên điện thoại.
- c. Phiên chỉ nằm trong bộ nhớ: tải lại trang (kể cả đổi ngôn ngữ, vì `lang-switch.js` gọi `location.reload()`) làm mất phiên, router đẩy về Hôm nay (`resolve()`: `session` không active → `today`).
- d. Trên điện thoại, vuốt ở bước Viết có thể cuộn trang hoặc kéo để tải lại (pull-to-refresh).

**Quy trình bắt buộc**: Trước khi sửa, viết `specs/004-chinese-learn-fixes/bao-cao-loi-3.md`. Với từng nguyên nhân a–d (và nguyên nhân khác nếu tìm thấy) ghi: cách tái hiện, đã tái hiện được không, file/dòng code gây lỗi, cách sửa đề xuất. Gửi chủ dự án xem và **đợi đồng ý** mới sửa.

Kết quả mong muốn sau khi sửa:
1. Bấm bộ thủ khi đang học: thông tin bộ hiện ngay trong ô/hộp, không chuyển trang.
2. Không còn nút "Dừng" ở dưới; thay bằng nút ✕ ở góc trên phiên học. Bấm ✕ khi phiên còn dở → hộp xác nhận daisyUI (không dùng `confirm()`): "Dừng học? Các nhóm đã xong vẫn được lưu." với 2 nút "Học tiếp" / "Dừng".
3. Tải lại trang (hoặc đổi ngôn ngữ rồi đổi lại) giữa phiên → mở lại đúng bài, nhóm, bước, vị trí.
4. Vuốt ở bước Viết trên điện thoại không làm trang cuộn hay tải lại.

### Câu chuyện 4: Khung học từ to, cân xứng, dễ nhìn (P2)

1. Bỏ nút "Xem chữ" (`data-g="show-char"`, nó gọi `kanjiPanel.show(w)` mà ô chữ đã hiện sẵn).
2. Thiết kế lại thẻ ở bước Làm quen và Kiểm tra nhanh:
   - Chữ Hán của từ to khoảng gấp đôi hiện nay (≈ 5rem máy tính, ≈ 3.75rem điện thoại), pinyin ≈ 1.75rem, nghĩa ≈ 1.375rem.
   - Thẻ rộng hơn (tối đa ≈ 720px), cao tối thiểu ≈ 320px, nội dung căn giữa theo cả chiều dọc, khoảng cách đều: chữ → pinyin → nghĩa → nút 🔊.
   - Trên máy tính, phiên học chia 2 cột cân đối: thẻ từ (≈ 60%) và ô chữ Hán (≈ 40%); trên điện thoại xếp dọc, ô chữ Hán thu gọn được.
   - Từng chữ trong từ vẫn bấm được để mở hộp chi tiết, nhưng không có viền nút; chỉ gạch chân chấm nhẹ và đổi màu khi rê chuột/chạm.
   - Thanh bước (Làm quen · Viết · Kiểm tra) và nút "Tiếp →" giữ nguyên vị trí giữa các bước để không nhảy bố cục.
   - Đẹp ở cả theme sáng và tối.

## Yêu cầu chức năng

- **FR-001**: Màn tóm tắt mở Ngữ pháp/Lật thẻ theo `g.lesson` của phiên (truyền qua tham số router, ví dụ `#grammar/<bài>`, `#learn/cards/<bài>`); `grammar.js` và `cards.js` ưu tiên tham số này.
- **FR-002**: Cấu hình `zhAutoChars` (mặc định `false`), có công tắc trong ⚙ trang Học.
- **FR-003**: Khi `zhAutoChars` tắt: không tạo thẻ chữ; hàng ôn zh bỏ thẻ `k:`. Khi bật: chỉ tạo thẻ chữ cho chữ thuộc các từ đã học (trạng thái khác NEW) của bài; lần bật đầu tiên bổ sung cho các từ đã học trước đó.
- **FR-004**: Không xoá thẻ `k:` có sẵn.
- **FR-005**: Báo cáo `bao-cao-loi-3.md` được viết và duyệt trước khi sửa lỗi văng ra.
- **FR-006**: Khi đang ở phiên học, bấm bộ thủ không đổi trang.
- **FR-007**: Nút ✕ + hộp xác nhận thay cho `#s-exit`.
- **FR-008**: Lưu trạng thái phiên guided vào `sessionStorage` (bài, danh sách id từ của nhóm, bước, vị trí, số lần sai) sau mỗi thao tác; router khôi phục khi mở `#session`.
- **FR-009**: Vùng viết có `touch-action: none`; trang phiên học có `overscroll-behavior: contain`.
- **FR-010**: Bỏ nút "Xem chữ"; bố cục thẻ như Câu chuyện 4.
- **FR-011**: Tiếng Nhật không đổi; tiến độ cũ giữ nguyên; tăng `SCHEMA_VERSION` nếu thêm trường cấu hình (mặc định `zhAutoChars: false`).

## Tiêu chí thành công

- **SC-001**: Test: phiên học bài 1 kết thúc → tham số Ngữ pháp là bài 1.
- **SC-002**: Test: công tắc tắt → học 5 từ có 8 chữ → 5 thẻ từ, 0 thẻ chữ trong hàng ôn; bật → chỉ thêm chữ của 5 từ đó.
- **SC-003**: Test: lưu/khôi phục phiên guided từ `sessionStorage` cho đúng bài, nhóm, bước, vị trí.
- **SC-004**: Thử tay: học hết 2 nhóm trên máy tính và trên điện thoại (hoặc giả lập cảm ứng) không bị văng ra; tải lại giữa chừng vẫn học tiếp được.
- **SC-005**: Thử tay: chữ của từ to khoảng gấp đôi, bố cục cân đối ở máy tính và điện thoại, theme sáng và tối.
- **SC-006**: `node tests/core.test.js` qua hết; tiếng Nhật không đổi.

## Làm rõ

- Q: "Chỉ thêm những từ đã học trong bài" nghĩa là gì? → A: Ôn tập chỉ chứa từ đã học. Nếu bật công tắc thì chỉ thêm chữ Hán của những từ đã học trong bài, không thêm chữ của từ chưa học.
- Q: Có xoá các thẻ chữ đã lỡ tạo không? → A: Không xoá, chỉ ẩn khi công tắc tắt.
- Q: Lỗi 3 sửa ngay hay báo cáo trước? → A: Báo cáo trước, đợi chủ dự án đồng ý.
