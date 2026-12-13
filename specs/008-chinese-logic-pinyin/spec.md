# Đặc tả: Sửa logic học tiếng Trung và thêm Bài 0 (pinyin, thanh điệu)

**Nhánh tính năng**: `008-chinese-logic-pinyin` (làm trên nhánh git `001-chinese-language` như các spec trước)
**Ngày tạo**: 2026-12-08
**Trạng thái**: Chờ chủ dự án duyệt
**Yêu cầu gốc**: chủ dự án nhờ rà soát toàn bộ web học tiếng Trung, đề xuất cho đơn giản, dễ học với người mới bắt đầu. Sau khi xem bản rà soát, chủ dự án chốt:
1. **Giữ nguyên trang Hôm nay** (chuỗi ngày, lịch, huy hiệu, "Bao giờ học xong?"…), không rút gọn.
2. Chỉ **sửa các chỗ logic chưa ổn**.
3. **Thêm Bài 0** (pinyin và thanh điệu) cho người mới.

**Liên quan**: kế thừa 003 (luồng "Học tiếp"), 004 (sửa lỗi phiên học), 007 (thẻ chữ HSK 1–9, màu thanh `py-t1..5`). Chỉ chế độ tiếng Trung; tiếng Nhật không đổi.

## Hiện trạng (Claude đọc code nhánh `001-chinese-language`, commit 7017ac1)

| # | Chỗ | Hiện trạng | File |
| --- | --- | --- | --- |
| 1 | Nút "Bắt đầu hôm nay" khi có từ đến hạn | Gọi `session.start('daily')`. Phiên `daily` lấy từ mới theo `config.learnLessons`, ở zh luôn là `[1001]` (HSK 1 Bài 1), không phải `learnflow.currentLesson()`. Từ mới học bằng lật thẻ tự chấm, bỏ qua Làm quen → Viết → Kiểm tra. | `js/views/today.js`, `js/views/session.js` (`newWords`, `buildQueue`), `js/core/progress.js` |
| 2 | Vòng tròn + chữ trên nút Hôm nay | Đếm "đến hạn + `learnflow.nextChunk(...)` của bài đang học", nhưng phiên `daily` lấy từ Bài 1. Học xong Bài 1 thì phần từ mới biến mất khỏi phiên. | `js/views/today.js` (`renderGoal`) |
| 3 | Nút "Ôn trước" trang Học | Chỉ hiện khi đã hết chỉ tiêu ngày (`canOverQuota`). | `js/views/learn.js` |
| 4 | Tab cấp ở trang Chữ Hán | `LEVELS` zh chỉ có HSK 1–3; 1.285 chữ HSK 4–6 (lv 4–6) và 1.148 chữ HSK 7–9 (lv 7) không duyệt được. | `js/views/kanji.js` |
| 5 | Nút "Ngữ pháp bài này" ở màn Xong nhóm | Luôn hiện; ngữ pháp zh chỉ có HSK 1–3 nên bài ≥ 4001 ra ngữ pháp không liên quan. | `js/views/session.js` (`finishGuided`) |
| 6 | Chữ ghi sai | Tên app luôn "HSK 1"; trang Chữ Hán ghi "HSK 1–3", "655 chữ"; Hôm nay ghi "trang Học mới", "bấm 'Chỉ học từ mới'" trong khi nút ghi "Học thêm từ mới"; chân trang Thống kê ghi nguồn tiếng Nhật. | `js/ui/lang-switch.js`, `js/core/lang.js`, `js/views/today.js`, `index.html` |
| 7 | Pinyin cho người mới | Không có bài nào dạy pinyin/thanh điệu, dù app bắt gõ pinyin và tô màu thanh. | — |

Ghi chú: `js/views/session.js` và `css/app.css` đang có thay đổi chưa commit (sửa âm thanh Học → Kiểm tra, từ thread khác). Không được ghi đè.

## Kịch bản người dùng

### Câu chuyện 1: Bấm "Bắt đầu hôm nay" học đúng bài (P1)
Người học đang ở HSK 1 Bài 4, có 6 từ đến hạn, còn chỉ tiêu 10 từ mới. Trang Hôm nay ghi "Bắt đầu hôm nay (16 từ)" (hoặc số thật theo FR-002). Bấm vào: ôn 6 từ đến hạn bằng thẻ như cũ. Ôn xong, màn kết thúc có nút chính "Học tiếp Bài 4 (n từ mới)"; bấm vào thì vào luồng Làm quen → Viết → Kiểm tra của Bài 4.
**Kiểm tra độc lập**: test với tiến độ giả (Bài 1–3 đã học, zhCurrent = 1004, có từ đến hạn).

### Câu chuyện 2: Ôn lại bài đang học bất cứ lúc nào (P2)
Bài đang học đã có từ đã học → trang Học luôn có nút "Ôn lại bài này" (không đổi lịch ôn), kể cả khi còn chỉ tiêu.

### Câu chuyện 3: Duyệt chữ Hán HSK 4–9 (P2)
Trang Chữ Hán có tab HSK 1, 2, 3, 4, 5, 6, 7–9; mỗi tab hiện đúng số chữ và số đã thuộc.

### Câu chuyện 4: Chữ trên giao diện đúng với dữ liệu (P2)
Tên app ghi cấp đang học; trang Chữ Hán ghi HSK 1–9 và số chữ thật; câu hướng dẫn ở Hôm nay khớp tên tab và tên nút; chân trang ghi nguồn tiếng Trung; màn Xong nhóm chỉ có nút ngữ pháp khi bài có ngữ pháp.

### Câu chuyện 5: Người mới học Bài 0 pinyin (P1)
1. Lần đầu mở tiếng Trung (chưa có tiến độ zh): hộp daisyUI "Bạn đã biết pinyin chưa?" với 2 nút "Chưa, học Bài 0" / "Biết rồi, vào Bài 1". Chỉ hỏi một lần.
2. Trang Học, khi đang ở HSK 1 và Bài 0 chưa xong/chưa bỏ qua: thẻ nổi bật phía trên "Bài đang học": "Mới học tiếng Trung? Bắt đầu với Bài 0: Pinyin và thanh điệu (khoảng 15 phút)", nút "Học Bài 0" và nút nhỏ "Tôi biết pinyin rồi, bỏ qua".
3. Bài 0 mở ở `#learn/pinyin`, đi từng màn (nút Tiếp/Quay lại, thanh tiến độ màn), mọi ví dụ có nút 🔊.
4. Cuối bài: 10–15 câu bài tập nghe. Đúng ≥ 80% → Bài 0 hoàn thành, hiện nút "Vào Bài 1". Dưới 80% → gợi ý xem lại màn thanh điệu, có thể làm lại.
5. Xong hoặc bỏ qua → thẻ nổi bật thu thành liên kết "Ôn lại Bài 0: Pinyin" trong mục "Luyện thêm".

## Nội dung Bài 0 (tiếng Việt đơn giản, mỗi màn một ý)

| Màn | Nội dung | Ví dụ nghe |
| --- | --- | --- |
| 1 | Pinyin là gì: chữ La-tinh ghi cách đọc. Một chữ Hán = một âm tiết = phụ âm đầu + vần + thanh. | 你 nǐ, 好 hǎo |
| 2 | 4 thanh + thanh nhẹ trên âm "ma", mỗi thanh có hình đường cao độ (SVG) và màu `py-t1..5`. So với tiếng Việt: thanh 1 ngang nhưng cao, giữ đều; thanh 2 gần sắc; thanh 3 xuống thấp rồi lên (gần hỏi); thanh 4 rơi mạnh (gần nặng nhưng dứt khoát). | 妈妈 māma, 麻 má, 马 mǎ, 骂 mà, 吗 ma |
| 3 | Phụ âm đầu dễ nhầm: b/p, d/t, g/k (p, t, k bật hơi); zh/ch/sh/r (uốn lưỡi); z/c/s; j/q/x. | 2–3 từ HSK 1 mỗi nhóm, có file âm thanh |
| 4 | Vần đặc biệt: ü (绿 lǜ, 女 nǚ); viết u sau j/q/x/y (去 qù, 学 xué); i sau zh/ch/sh/r/z/c/s (知 zhī, 四 sì); er (二 èr). | như cột trái |
| 5 | Biến thanh: 3+3 → 2+3 (你好 nǐ hǎo đọc ní hǎo); 不 bú trước thanh 4 (不是 bú shì); 一 yí/yì (一个 yí gè, 一天 yì tiān). | như cột trái |
| 6 | Cách gõ pinyin trong app: không dấu (nihao) hoặc kèm số (ni3hao3), v thay ü (lv). Khớp đúng `js/core/pinyin.js`. | — |
| 7 | Bài tập: "Nghe và chọn thanh" (4 nút có màu + hình thanh) và "Nghe và chọn pinyin đúng" (cặp dễ nhầm: zhī/zī, qù/cù, bā/pā…). Xáo ngẫu nhiên. | từ có file âm thanh |

Âm thanh: ưu tiên file `audio/zh/hsk/cmn-<từ>.mp3` (đã có: 麻, 马, 骂, 吗, 妈妈; KHÔNG có `cmn-妈.mp3`). Thiếu file thì dùng giọng zh-CN của trình duyệt như Luyện nghe. Bài tập chỉ dùng từ có file, để tránh giọng máy đọc sai thanh.

## Yêu cầu chức năng

- **FR-001**: Ở zh, nút "Bắt đầu hôm nay" khi có từ đến hạn chạy phiên ôn chỉ gồm từ đến hạn; màn kết thúc phiên đó có nút chính "Học tiếp <tên bài> (n từ mới)" mở `session.start('guided', { lesson: learnflow.currentLesson() })` nếu còn chỉ tiêu. Không có từ đến hạn: vào thẳng guided như hiện tại. Ở zh, phiên `daily`/`newWords` không dùng `config.learnLessons`.
- **FR-002**: Số "Còn x từ", vòng tròn và chữ trên nút "Bắt đầu hôm nay (x từ)" bằng đúng số thẻ người học sẽ làm (đến hạn + từ mới còn trong chỉ tiêu của bài đang học, tính như `startGuided`). Bố cục trang Hôm nay không đổi.
- **FR-003**: Trang Học hiện nút "Ôn lại bài này" khi bài đang học có ít nhất một từ đã học; phiên `practice`, không đổi lịch ôn.
- **FR-004**: Trang Chữ Hán zh có tab HSK 1, 2, 3, 4, 5, 6, 7–9 (lv 7). Đếm đã thuộc như hiện tại.
- **FR-005**: Màn Xong nhóm chỉ hiện "Ngữ pháp bài này" khi `grammar.byGroup['hsk<lv>-<num>']` tồn tại.
- **FR-006**: Sửa chữ: tên app/tiêu đề tab "Hán ngữ · HSK <cấp đang học>"; `kanjiHeading` "Chữ Hán HSK 1–9", `kanjiDesc` lấy số chữ từ `Object.keys(HANZI_ZH).length`; câu hướng dẫn Hôm nay khớp tên tab "Học" và nút "Học thêm từ mới"; chân trang Thống kê ở zh ghi nguồn HSK 3.0, MakeMeAHanzi, Hanzi Writer, CC-CEDICT, pinyin-pro (tiếng Nhật giữ nguyên).
- **FR-007**: Dữ liệu Bài 0 trong `data/pinyin-zh.js` (`window.PINYIN_LESSON_ZH = { screens: [...], quiz: [...] }`), nạp trong `index.html` chỉ khi zh.
- **FR-008**: Bài 0 là công cụ `#learn/pinyin` trong `renderZh` (như cards/quiz/list), không thêm mục menu. Phím tắt: A nghe lại, 1–4 chọn, Enter/→ tiếp.
- **FR-009**: Thẻ mời Bài 0 trên trang Học (câu chuyện 5 bước 2 và 5); hộp hỏi lần đầu (bước 1) bằng daisyUI `<dialog>`, không dùng `confirm()`.
- **FR-010**: Lưu trong `progress.config`: `zhPinyinDone`, `zhPinyinSkipped`, `zhPinyinBest` (0–100), `zhOnboarded`. Có giá trị mặc định khi đọc tiến độ cũ; đồng bộ Supabase như các config khác. Nếu đổi định dạng thì tăng `SCHEMA_VERSION` và viết bước chuyển.
- **FR-011**: Bài 0 không tạo thẻ FSRS, không tính vào chỉ tiêu từ mới, không đổi số trên trang Hôm nay. Học lại không làm mất trạng thái đã xong; `zhPinyinBest` giữ điểm cao nhất.
- **FR-012**: Tiếng Nhật không đổi. Chạy được bằng `file://` (không module, không CDN, không fetch).

## Tiêu chí thành công

- **SC-001**: Test: zh, zhCurrent = 1004, có từ đến hạn → hàng đợi phiên ôn chỉ gồm từ đến hạn; từ mới gợi ý sau đó thuộc bài 1004, không thuộc 1001.
- **SC-002**: Test: số trên nút "Bắt đầu hôm nay" bằng (số từ đến hạn + số từ guided sẽ học) với 3 bộ tiến độ giả.
- **SC-003**: Test: tổng số chữ các tab trang Chữ Hán = `Object.keys(HANZI_ZH).length` khi đã nạp đủ dữ liệu.
- **SC-004**: Test: tiến độ cũ không có khoá Bài 0 → đọc ra `zhPinyinDone = false`, `zhOnboarded = false`; chấm bài tập 12/15 → `zhPinyinDone = true`, `zhPinyinBest = 80`; không có thẻ nào mới trong `progress.cards`.
- **SC-005**: Test: mọi ví dụ trong bài tập Bài 0 có file âm thanh trong `data/audio-zh.js`.
- **SC-006**: Thử tay: luồng câu chuyện 1 và 5 trên máy tính và điện thoại (giả lập), theme sáng và tối.
- **SC-007**: `node tests/core.test.js` qua hết; tiếng Nhật không đổi.

## Làm rõ

- Q: Có rút gọn trang Hôm nay không? → A: Không. Chủ dự án muốn giữ nguyên để xem chuỗi ngày và "Bao giờ học xong?". Chỉ sửa logic nút và con số.
- Q: Ôn tập 2 nút Quên/Nhớ, câu hỏi nghe trong Kiểm tra nhanh, menu 4 mục, tải dữ liệu theo cấp? → A: Ngoài phạm vi 008 (chủ dự án chỉ chốt sửa logic + Bài 0).
- Q: Bài 0 có tạo thẻ ôn không? → A: Không (FR-011).
