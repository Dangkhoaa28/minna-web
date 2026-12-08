# Báo cáo điều tra Lỗi 3: Văng ra khỏi phiên học (`004-chinese-learn-fixes`)

**Ngày kiểm tra**: 2026-12-04  
**Trạng thái**: Chờ chủ dự án duyệt trước khi sửa `T008`–`T012`

## Tổng hợp các nguyên nhân đã xác nhận

### a. Bấm bộ thủ trong ô chữ Hán hoặc hộp chi tiết chữ làm chuyển trang
- **Cách tái hiện**: Đang ở phiên `#session` (bước Làm quen hoặc Ôn tập), bấm vào tên bộ thủ (ví dụ `亻`) trong ô `#s-kp` hoặc trong hộp thoại chi tiết chữ `#hanzi-modal`.
- **Kết quả kiểm tra**: **Tái hiện được 100%**.
- **Code gây lỗi**:
  - `js/ui/kanji-panel.js` (dòng 172–177, 236): nút `[data-open-radical]` gọi `Minna.views.radicals.openRadical(...)`.
  - `js/views/radicals.js` (dòng 285–293): `openRadical()` gọi `Minna.router.go('kanji', 'radicals')`, đẩy người học rời khỏi `#session`.
- **Cách sửa đề xuất (`T008`)**: Khi đang ở `#session` (hoặc trong hộp thoại `#hanzi-modal`), bấm vào bộ thủ sẽ hiện thông tin bộ thủ (tên Hán Việt, nghĩa, mẹo nhớ, nét) **ngay tại chỗ** trong `KanjiPanel` thay vì gọi `router.go`.

### b. Nút "Dừng" nằm sát nút "Nghe phát âm" và thoát ngay không hỏi lại
- **Cách tái hiện**: Trên màn hình điện thoại khi đang học ở `#session`, bấm gần nút `🔊 Nghe phát âm (A)` (`#s-say`) rất dễ chạm nhầm sang nút `Dừng và về trang Hôm nay` (`#s-exit`) nằm ngay bên cạnh.
- **Kết quả kiểm tra**: **Tái hiện được 100%**.
- **Code gây lỗi**:
  - `index.html` (dòng 195–196): `#s-say` và `#s-exit` đặt cạnh nhau trong cùng một hàng nút ở cuối trang.
  - `js/views/session.js` (dòng 518): bấm `#s-exit` lập tức gán `session = null` và chuyển trang về `origin()` mà không hỏi xác nhận.
- **Cách sửa đề xuất (`T009`)**: Bỏ nút `#s-exit` ở cuối trang; đặt nút `✕` gọn ở góc trên bên phải thanh tiêu đề phiên học. Khi bấm `✕` lúc phiên còn dở, mở hộp xác nhận daisyUI: *"Dừng học? Các nhóm đã xong vẫn được lưu."* với 2 nút **Học tiếp** và **Dừng**.

### c. Tải lại trang / đổi ngôn ngữ giữa phiên làm mất phiên và đẩy về Hôm nay
- **Cách tái hiện**: Đang học dở ở `#session` (bước Làm quen, Viết, hoặc Kiểm tra), bấm F5 tải lại trang (hoặc trình duyệt di động tự tải lại tab sau khi chuyển ứng dụng).
- **Kết quả kiểm tra**: **Tái hiện được 100%**.
- **Code gây lỗi**:
  - `js/views/session.js` (dòng 19): biến `session` chỉ nằm trong RAM (`let session = null`).
  - `js/router.js` (dòng 31): khi mở `#session` mà `Minna.views.session.isActive()` trả `false`, router ép chuyển về `#today`.
- **Cách sửa đề xuất (`T010`)**: Lưu trạng thái phiên `guided` (`lesson`, danh sách `id` từ trong nhóm, `chunkNum`, `totalChunks`, `step`, `idx`, `charIdx`, `quizQueue`, `misses`, `totalWords`, `totalNewChars`, `totalWrong`, `ignoreQuota`) vào `sessionStorage` sau mỗi thao tác; khi mở `#session` sau khi tải lại trang, `session.js` / `router.js` tự khôi phục đúng vị trí đang học. Xoá `sessionStorage` khi phiên kết thúc hoặc người dùng xác nhận Dừng.

### d. Vuốt ở bước Viết trên điện thoại có thể cuộn trang hoặc kéo để tải lại (pull-to-refresh)
- **Cách tái hiện**: Ở bước Viết trên trình duyệt di động, đặt ngón tay sát mép ô viết hoặc kéo nhanh từ trên xuống khi viết nét dọc/phẩy.
- **Kết quả kiểm tra**: **Xác nhận qua CSS**: `.hw-box` và `.hw-quiz-box` đã có `touch-action: none` (`css/kanji.css` dòng 54), nhưng vùng `#v-session` và `body` khi đang ở phiên học chưa có `overscroll-behavior: contain` (và khung `#g-hw-box` chưa có đệm xung quanh chống chạm nhầm mép cuộn). Khi kéo xuống làm kích hoạt pull-to-refresh của trình duyệt, trang bị tải lại và kéo theo lỗi (c).
- **Cách sửa đề xuất (`T011`)**: Thêm `overscroll-behavior: contain` cho `#v-session` (và lớp trạng thái trên `body` khi đang mở phiên viết), giữ `touch-action: none` trên `#g-hw-box` và `.hw-quiz-box`.

### e. Ghi chú thêm khi rà soát code
- Ngoài 4 nguyên nhân trên, khi người dùng vô tình bấm nút **Back** của trình duyệt (hoặc vuốt cạnh màn hình trên điện thoại để quay lại), `hashchange` chuyển khỏi `#session`. Khi đã có `sessionStorage` (`T010`), nếu người dùng bấm Forward quay lại `#session` (hoặc tải lại `#session`), phiên vẫn tiếp tục được.

---

**Đề xuất**: Chờ chủ dự án duyệt báo cáo này trước khi triển khai `T008`–`T012`.
