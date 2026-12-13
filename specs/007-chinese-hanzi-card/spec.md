# Đặc tả: Làm lại thẻ chữ Hán (bố cục + nội dung) cho mọi cấp HSK

**Nhánh tính năng**: `007-chinese-hanzi-card`
**Ngày tạo**: 2026-12-03
**Trạng thái**: Chờ chủ dự án duyệt
**Yêu cầu gốc**: chủ dự án gửi ảnh thẻ chữ 谢 và hỏi cách nhớ với cấu tạo như vậy có hợp lý không; muốn "fix toàn bộ chữ Hán từ HSK 1 đến 3", và "HSK 7 tới 9 làm cũng được". Đã đồng ý 4 ý:
1. Bỏ ký hiệu ⿰ ở dòng Cấu tạo, thay bằng các ô thành phần (ví dụ `[讠 lời nói] + [射 bắn · gợi âm]`), bấm vào ô thì mở chữ đó.
2. Bỏ dòng "谢（TẠ） – cảm ơn" vì lặp với phần trên.
3. Câu Cách nhớ ngắn, có hình ảnh. Dòng gợi âm tách thành một dòng nhỏ riêng.
4. Phần nghĩa và phần âm mỗi phần một màu; pinyin tô màu theo thanh điệu.

**Liên quan**: kế thừa 002 (hanzi-writer, makemeahanzi) và 005 (Cách nhớ có hình, override rà tay). Nếu 005 chưa làm xong thì 007 dùng chung file override `tools/hsk/mnemonics-override.json`, không tạo file thứ hai. Chỉ chế độ tiếng Trung; tiếng Nhật không đổi.

## Hiện trạng (thẻ 谢 trong ảnh)

- Phần trên: ô nét chữ, "TẠ", "cảm ơn", Pinyin xiè, Bộ thủ 讠, Số nét 12, nút Xem nét / Luyện viết.
- Dòng lặp: "谢（TẠ） – cảm ơn · Cấu tạo: ⿰讠射". Ký hiệu IDS ⿰ khó hiểu với người học.
- Cách nhớ (Hình thanh): "Bộ 讠 (lời nói) bày tỏ lòng biết ơn + 射 (shè, âm gần) gợi âm đọc 'xiè'": dài, nghĩa và âm trộn trong một câu.
- Dữ liệu: `data/hanzi-zh.js` có 655 chữ (HSK 1: 248, HSK 2: 123, HSK 3: 284). Từ vựng HSK 4 → 7–9 có thêm **2.433 chữ chưa có thẻ** (HSK 4: 441, HSK 5: 688, HSK 6: 899, HSK 7–9: 2.186 chữ chưa có, đếm riêng từng cấp, có trùng giữa các cấp).

## Thiết kế thẻ mới (từ trên xuống)

1. **Đầu thẻ**: ô nét chữ (hanzi-writer) bên trái. Bên phải:
   - Âm Hán Việt (to, in hoa): TẠ
   - Nghĩa tiếng Việt: cảm ơn
   - Pinyin **tô màu theo thanh**: thanh 1 đỏ, thanh 2 cam, thanh 3 xanh lá, thanh 4 xanh dương, thanh nhẹ xám. Màu đủ tương phản ở theme sáng và tối. Có chú thích màu nhỏ khi rê chuột/chạm.
   - Bộ thủ (bấm được, hiện tại chỗ như spec 004) · Số nét.
2. **Nút**: ▶ Xem nét · ✍ Luyện viết (giữ như cũ).
3. **Cấu tạo**: hàng ô thành phần, không còn ký hiệu IDS:
   `[讠 lời nói] + [射 bắn]`
   - Ô **phần nghĩa** một màu (ví dụ nền xanh lá nhạt, nhãn nhỏ "nghĩa").
   - Ô **phần âm** màu khác (ví dụ nền cam nhạt, nhãn nhỏ "âm", hiện pinyin của thành phần: 射 shè).
   - Chữ hội ý/tượng hình: các ô cùng màu trung tính, không có nhãn âm.
   - Bấm ô → mở thẻ chữ đó (trong hộp chi tiết, không rời trang). Thành phần không phải chữ HSK vẫn mở được thẻ rút gọn (nghĩa + nét) từ `MMAH_ZH`.
   - Trên điện thoại các ô tự xuống dòng.
4. **💡 Cách nhớ** (nhãn loại cấu tạo nhỏ: Hình thanh / Hội ý / Tượng hình; không nhãn nếu không rõ):
   - Một câu ngắn (≤ 80 ký tự), có hình ảnh, nói về **nghĩa**: "Dùng lời (讠) để cảm ơn."
   - Dòng nhỏ riêng bên dưới, màu của phần âm: "🔊 Âm: 射 shè → 谢 xiè (âm gần)".
   - Chữ tượng hình có hình (spec 005) thì hình đặt cạnh câu.
5. **Bỏ** dòng "谢（TẠ） – cảm ơn · Cấu tạo: ⿰讠射".
6. **Từ có chữ này** (giữ nếu đang có), tối đa 5 từ, chữ bấm được.
7. Dòng nguồn nhỏ ở cuối giữ nguyên.

## Kịch bản người dùng

### Câu chuyện 1: Thẻ chữ mới dễ nhìn (P1)
Mở 谢 thấy đúng bố cục trên; không còn ⿰; nghĩa/âm khác màu; pinyin có màu thanh; bấm ô 射 mở thẻ 射.

### Câu chuyện 2: Nội dung đúng và gọn cho 655 chữ HSK 1–3 (P1)
1. Mọi chữ có: `vi` nghĩa chính đúng, `parts` (danh sách thành phần có vai trò), `s` câu Cách nhớ ngắn, `sa` dòng gợi âm (chỉ chữ hình thanh), `e` loại cấu tạo hoặc rỗng.
2. **HSK 1 rà tay 100%**, rồi HSK 2, HSK 3.
3. Gửi chủ dự án **20 thẻ mẫu** (10 HSK 1, 5 HSK 2, 5 HSK 3) trước khi chốt hàng loạt.

### Câu chuyện 3: Thêm thẻ cho chữ HSK 4–6 (P2)
Sinh thẻ cho chữ mới của HSK 4, 5, 6 cùng định dạng (nét, Hán Việt, nghĩa, thành phần, Cách nhớ); dữ liệu nét và makemeahanzi sinh lại bằng `tools/hsk/build-hanzi-libs.js`. Rà tay các chữ hay gặp; còn lại rà theo đợt.

### Câu chuyện 4: Thêm thẻ cho chữ HSK 7–9 (P3, làm sau cùng)
Như câu chuyện 3 cho các chữ HSK 7–9 còn thiếu. Làm theo đợt, mỗi đợt báo cáo. Nếu dữ liệu quá nặng (> ~3 MB cho nét), tách file theo cấp và chỉ nạp cấp đang học.

## Yêu cầu chức năng

- **FR-001**: Định dạng dữ liệu chữ: `{ hv, vi, py, rad, lv, p, e, s, sa?, parts: [{ c, vi, role: 'nghia' | 'am' | 'hinh', py? }] }`. `parts` sinh từ `MMAH_ZH` (`dec`, `ety.semantic`, `ety.phonetic`) + nghĩa tiếng Việt (ưu tiên `HANZI_ZH`, `RADICALS_ZH`, override).
- **FR-002**: `js/ui/kanji-panel.js` nhánh zh vẽ thẻ theo "Thiết kế thẻ mới"; bỏ dòng lặp; không hiện ký tự IDS (⿰⿱⿲⿳⿴⿵⿶⿷⿸⿹⿺⿻) ở bất kỳ đâu.
- **FR-003**: Hàm lõi `pinyin.toneOf(syllable)` và hàm UI tô màu pinyin theo thanh (dùng cả ở thẻ từ, Flashcard, phiên học nếu hợp).
- **FR-004**: Ô thành phần bấm được, mở hộp chi tiết chữ (dùng lại `openHanziModal`); thành phần ngoài HSK mở thẻ rút gọn.
- **FR-005**: Câu Cách nhớ ≤ 80 ký tự, không chứa ký tự IDS, không lặp lại nguyên văn nghĩa ở đầu thẻ; dòng âm `sa` chỉ cho chữ hình thanh.
- **FR-006**: Rà tay lưu trong `tools/hsk/mnemonics-override.json` (dùng chung với spec 005), script luôn ưu tiên override.
- **FR-007**: HSK 4–6 rồi HSK 7–9: thêm chữ vào dữ liệu (có thể tách file theo cấp), sinh lại dữ liệu nét/makemeahanzi cho đủ chữ; chỉ nạp file của cấp cần dùng nếu tổng dung lượng lớn.
- **FR-008**: Không đổi định dạng tiến độ; thẻ ôn chữ `k:<chữ>` giữ nguyên. Tiếng Nhật không đổi. Chạy `file://`.

## Tiêu chí thành công

- **SC-001**: Test: 655 chữ HSK 1–3 có `parts` không rỗng (trừ chữ đơn thể ghi rõ), `s` ≤ 80 ký tự, không ký tự IDS; chữ hình thanh có `sa`.
- **SC-002**: Test: hàm màu thanh đúng cho 5 thanh (mā má mǎ mà ma).
- **SC-003**: Thử tay: thẻ 谢, 好, 山, 妈, 明 đúng bố cục, ở máy tính và điện thoại, theme sáng và tối.
- **SC-004**: Chủ dự án duyệt 20 thẻ mẫu trước khi chốt HSK 1–3.
- **SC-005**: Báo cáo số chữ đã thêm cho HSK 4–6 và HSK 7–9, dung lượng dữ liệu thêm.
- **SC-006**: `node tests/core.test.js` qua hết.

## Làm rõ

- Q: "HSK 7 tới 9 làm cũng được" nghĩa là gì? → A (hiểu theo ghi chú của trợ lý điều phối): đưa cả chữ HSK 7–9 vào spec này, làm sau cùng. HSK 4–6 nằm giữa (làm trước 7–9) để không bị hổng. Nếu chủ dự án chỉ muốn HSK 1–3 và 7–9 thì bỏ câu chuyện 3.
- Q: Màu thanh? → A: 1 đỏ, 2 cam, 3 xanh lá, 4 xanh dương, nhẹ xám (giống nhiều app học tiếng Trung).
