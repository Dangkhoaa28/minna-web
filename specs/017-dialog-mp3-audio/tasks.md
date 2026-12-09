# Danh sách việc: Phát MP3 cho Nghe hội thoại

- Commit nhỏ bằng tiếng Việt (feat:/test:/docs:). KHÔNG push.
- File `audio/dlg/**`, `data/audio-dialogs.js`, `tools/tts_dialogs.py`, `tools/tts-dialogs-cache.json` đã có sẵn: commit nguyên trạng, KHÔNG sửa.

## Giai đoạn 0: Chụp mốc
- [x] T000 Chụp trang Nghe zh (1001) và ja (bài 1)

## Giai đoạn 1: Dữ liệu
- [x] T001 Commit các file âm thanh + manifest + script có sẵn (`chore: thêm file MP3 hội thoại`)
- [x] T002 `index.html` nạp `data/audio-dialogs.js`
- [x] T003 `dialogAudioUrl` trong `js/ui/components.js`; test SC-001, SC-002, SC-003

## Giai đoạn 2: Phát MP3
- [x] T004 `listen-zh.js`: phát MP3, đọc chậm, Dừng, dự phòng giọng trình duyệt
- [x] T005 `listen-ja.js`: giống T004
- [x] T006 Kiểm tra tay SC-004, SC-005, SC-006 (máy tính + khổ điện thoại)

## Hoàn thiện
- [x] T007 `node tests/core.test.js` qua hết; cập nhật README; đánh dấu xong spec

## Ghi chú
