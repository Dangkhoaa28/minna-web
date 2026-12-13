# Kế hoạch: Tên bài đồng nhất và nghĩa tiếng Việt

**Nhánh**: `006-chinese-lessons-meanings` | **Đặc tả**: [spec.md](./spec.md)

## Thiết kế
1. **Tên bài**: viết lại `ZH_LESSON_TITLES` (trong `data/vocab-zh-hsk1.js` hoặc tách ra `data/lessons-zh.js`) thành `{ vi, zh, py, kind }`. HSK 1–3 bài theo sách: dịch tên chữ Hán sang tiếng Việt; bài bổ sung: đổi thành bài thường có `kind: 'mo-rong'`. Hàm `vocab.lessonLabel(l, { short })` trả về dòng chính/phụ; thay mọi chỗ đang dùng `vocab.title` ở zh.
2. **Nghĩa**: tải CC-CEDICT (`cedict_ts.u8`) vào thư mục tạm; `tools/hsk/translate-vi.py` tra theo từ giản thể + pinyin, lấy 1–3 nghĩa chính tiếng Anh, dịch sang tiếng Việt (bảng dịch + rà tay), ghi override vào `tools/hsk/meanings-override.json`, xuất lại `data/vocab-zh-hsk4/5/6.js`.
3. **Chia bài HSK 4+**: gom theo chủ đề (dựa vào nghĩa + từ loại), 40–60 từ/bài, sắp xếp theo độ phổ biến trong chủ đề; sinh tên chủ đề tiếng Việt.
4. **Tiến độ**: nếu thứ tự/bài đổi, sinh `data/vocab-zh-idmap.js` (id cũ → id mới), bước chuyển trong `progress.js` cho trạng thái zh, tăng `SCHEMA_VERSION`.
5. **HSK 7–9**: cờ `pending: true` trong tên bài → nhãn "Đang dịch", `learnflow.currentLesson()` bỏ qua.

## Đối chiếu hiến pháp
- Không build: dữ liệu vẫn là `data/*.js`.
- Không mất tiến độ: bảng chuyển id + test.
- Nguồn rõ ràng: CC-CEDICT CC BY-SA ghi trong README.
