# Kế hoạch: Làm lại thẻ chữ Hán

**Nhánh**: `007-chinese-hanzi-card` | **Đặc tả**: [spec.md](./spec.md)

## Thiết kế
1. **Dữ liệu** (`tools/hsk/build-mnemonics.py` hoặc `tools/hsk/build-hanzi-cards.py` mới): đọc `HANZI_ZH`, `MMAH_ZH`, `RADICALS_ZH`, override → ghi `parts`, `s`, `sa`, `e`, `vi` vào `data/hanzi-zh.js` (HSK 1–3) và `data/hanzi-zh-hsk4-6.js`, `data/hanzi-zh-hsk7-9.js` (mới).
   - `parts`: tách `dec` bỏ ký tự IDS; thành phần trùng `ety.semantic` → `role: 'nghia'`, trùng `ety.phonetic` → `role: 'am'` (kèm `py`), còn lại `'hinh'`.
   - `sa`: "Âm: <phonetic> <py> → <chữ> <py>" + "(âm gần)" nếu khác.
2. **Giao diện** (`js/ui/kanji-panel.js`, `css/kanji.css`): khối đầu thẻ, hàng ô thành phần (màu theo role, bấm → `openHanziModal`), khối Cách nhớ 2 dòng; bỏ dòng lặp.
3. **Màu thanh** (`js/core/pinyin.js` `toneOf`, `js/ui/components.js` `tonedPinyinHtml`): CSS biến `--tone1..5` cho theme sáng/tối.
4. **Chữ HSK 4–9**: chạy lại `tools/hsk/build-hanzi-libs.js` với danh sách chữ mở rộng (sửa script để nhận nhiều file `hanzi-zh*.js`, xuất `hanzi-writer-zh-<cấp>.js`, `makemeahanzi-zh-<cấp>.js`); `index.html` nạp theo cấp cần (cấp đang học + thấp hơn) hoặc nạp hết nếu tổng < 3 MB. Âm Hán Việt cho chữ mới: lấy từ nguồn mở có giấy phép (ví dụ trường kVietnamese của Unicode Unihan), ghi nguồn vào README.

## Đối chiếu hiến pháp
- Không build, `file://`: đạt.
- Không mất tiến độ: không đổi id thẻ.
- Nguồn rõ ràng: Unihan (Unicode License), makemeahanzi (LGPL), hanzi-writer-data (Arphic).
