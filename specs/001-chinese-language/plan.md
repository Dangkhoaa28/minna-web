# Kế hoạch triển khai: Học tiếng Trung trong cùng web

**Nhánh**: `001-chinese-language` | **Ngày**: 2026-12-03 | **Đặc tả**: [spec.md](./spec.md)

## Tóm tắt

Thêm khái niệm "gói ngôn ngữ" vào web hiện có. Một biến `Minna.lang` (`ja` hoặc `zh`) quyết định dữ liệu nào được nạp, giọng đọc nào được dùng và trang nào hiện. Kho tiến độ tách theo ngôn ngữ. Tiếng Nhật giữ nguyên mọi thứ đang có.

## Bối cảnh kỹ thuật

- **Ngôn ngữ**: JavaScript thuần (script thường, không module), HTML, CSS daisyUI 5 + Tailwind browser.
- **Thư viện có sẵn**: ts-fsrs (lịch ôn), supabase-js (đồng bộ), wanakana (chỉ cho tiếng Nhật).
- **Thư viện có thể thêm**: Hanzi Writer + dữ liệu nét chữ giản thể (vẽ thứ tự nét), chép vào `vendor/`. Kiểm tra giấy phép trước khi thêm.
- **Lưu trữ**: localStorage + một dòng JSON trên Supabase mỗi tài khoản.
- **Test**: `node tests/core.test.js`.
- **Ràng buộc**: chạy bằng `file://`, không build; dữ liệu tiếng Trung chỉ tải khi cần nếu được (để trang tiếng Nhật không chậm thêm).

## Đối chiếu hiến pháp

- I. Không build: đạt, dữ liệu là `data/zh/*.js`, script thường.
- II. Không mất tiến độ: khoá `mnn-app` giữ nguyên cho tiếng Nhật; tiếng Trung dùng khoá mới `mnn-app-zh`. Supabase: thêm trường `zh` trong cùng JSON, gộp có kiểm tra.
- III. Lõi tách DOM: phần chọn ngôn ngữ và tách tiến độ nằm trong `js/core/`, có test.
- IV. Nguồn rõ ràng: ghi nguồn danh sách HSK, pinyin, nét chữ, Hán Việt trong README.
- V. Đơn giản: không viết lại các trang dùng chung, chỉ cho chúng đọc dữ liệu qua gói ngôn ngữ.

## Thiết kế

### 1. Gói ngôn ngữ (`js/core/lang.js`, mới)
- Đọc ngôn ngữ đã chọn từ localStorage (`mnn-lang`), mặc định `ja`.
- Mỗi gói khai báo: `code`, `label`, `speechLang` (`ja-JP` / `zh-CN`), `levels` (N5…N2 hoặc HSK1…HSK7-9), `views` được bật, cách kiểm tra cách đọc (wanakana hay pinyin).
- Đổi ngôn ngữ = lưu lựa chọn rồi tải lại trang. Cách này đơn giản và an toàn hơn đổi nóng, vì `progress.js` và `vocab.js` đang khởi tạo một lần lúc nạp.

### 2. Tách tiến độ (`js/core/progress.js`, `js/core/cloud.js`)
- `STORAGE_KEY` lấy theo ngôn ngữ: `mnn-app` (ja, giữ nguyên) và `mnn-app-zh`.
- Cloud: payload là `{ ...trạng thái ja, zh: trạng thái zh }`. Bản cũ không có `zh` thì coi như tiếng Trung rỗng. Không cần sửa `schema.sql`.
- Theme vẫn dùng chung.

### 3. Dữ liệu (`data/zh/`, mới)
- `vocab-hsk1.js`: `window.RAW_ZH = { bài: "chữ|pinyin|nghĩa\n..." }`, cùng định dạng với `vocab.js` nên `core/vocab.js` dùng lại được. Bài đánh số 1001+ để không trùng số bài tiếng Nhật.
- `hanzi.js`: `{ 字: { hv, vi, py, s, p, story } }` cho các chữ trong HSK 1.
- `grammar-hsk1.js`: cùng định dạng `grammar.js`.
- Script sinh dữ liệu trong `tools/hsk/` (không chạy trên web).

### 4. Giao diện
- `index.html`: nút 🇯🇵/🇨🇳 cạnh ô theme; thẻ `<script>` dữ liệu nạp theo ngôn ngữ (`document.write` hoặc chèn script động trước `main.js`).
- `ui/components.js`: phát âm lấy `speechLang` từ gói.
- `views/quiz.js`: kiểu "Gõ cách đọc" dùng bộ so pinyin (`core/pinyin.js`, mới: đổi số thanh ↔ dấu, bỏ dấu, bỏ khoảng trắng).
- `views/kanji.js` + `ui/kanji-panel.js`: ở tiếng Trung đổi tên "Chữ Hán", đọc `data/zh/hanzi.js`, vẽ nét bằng Hanzi Writer.
- `views/radicals.js`, `views/listen.js`: ẩn khỏi menu khi ở tiếng Trung cho tới khi có bản tiếng Trung.
- Menu cấp độ (tab N5/N4/N3/N2) lấy từ `levels` của gói.

## Cấu trúc thay đổi

```
js/core/lang.js          mới
js/core/pinyin.js        mới
js/core/progress.js      sửa: khoá lưu theo ngôn ngữ
js/core/cloud.js         sửa: gộp trường zh
js/core/vocab.js         sửa: đọc RAW theo gói
js/ui/components.js      sửa: giọng đọc
js/ui/kanji-panel.js     sửa: nguồn chữ Hán, Hanzi Writer
js/views/quiz.js         sửa: gõ pinyin
js/views/*.js            sửa nhỏ: nhãn cấp độ theo gói
data/zh/*.js             mới
tools/hsk/               mới
vendor/hanzi-writer*     mới (nếu giấy phép phù hợp)
tests/core.test.js       thêm test
```

## Rủi ro

- Nghĩa tiếng Việt do máy dịch có thể sai: ghi rõ trong README, cho chủ dự án sửa trực tiếp file dữ liệu.
- Dữ liệu nét chữ giản thể khá nặng: chỉ đóng gói chữ thuộc các cấp đã có.
- Đổi định dạng cloud: test gộp với payload cũ trước khi đẩy.
