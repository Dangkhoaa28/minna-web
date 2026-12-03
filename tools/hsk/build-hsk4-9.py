#!/usr/bin/env python3
"""
Sinh data/vocab-zh-hsk4.js, hsk5.js, hsk6.js, hsk7-9.js từ danh sách HSK 3.0 bản 2025
(becky82/mteh) + pinyin & tần suất từ ivankra/hsk30 + MakeMeAHanzi fallback cho từ thiếu.
Chia phần ~50 từ, xếp theo độ phổ biến, số bài không trùng (4001+, 5001+, 6001+, 7001+).
"""
import csv
import json
import os
import re

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SCRATCH = r'C:\Users\HP\.gemini\antigravity\brain\1085a93d-277f-4096-b8e1-cbea75b52a8b\scratch'

# Từ điển dịch nhanh các nghĩa phổ biến từ CEDICT sang tiếng Việt
EN_VI = {
    'to be': 'là', 'to have': 'có', 'to do': 'làm', 'to make': 'làm, chế tạo',
    'to go': 'đi', 'to come': 'đến', 'to see': 'nhìn, thấy', 'to look': 'nhìn',
    'to say': 'nói', 'to speak': 'nói', 'to eat': 'ăn', 'to drink': 'uống',
    'to buy': 'mua', 'to sell': 'bán', 'to use': 'dùng, sử dụng',
    'to know': 'biết', 'to think': 'nghĩ', 'to want': 'muốn',
    'to give': 'cho, đưa', 'to take': 'lấy, cầm', 'to get': 'nhận, lấy',
    'to find': 'tìm thấy', 'to help': 'giúp đỡ', 'to work': 'làm việc',
    'to study': 'học', 'to learn': 'học', 'to read': 'đọc', 'to write': 'viết',
    'to open': 'mở', 'to close': 'đóng', 'to start': 'bắt đầu', 'to begin': 'bắt đầu',
    'to end': 'kết thúc', 'to finish': 'hoàn thành', 'to stop': 'dừng lại',
    'to change': 'thay đổi', 'to become': 'trở thành', 'to feel': 'cảm thấy',
    'to love': 'yêu', 'to like': 'thích', 'to hope': 'hy vọng', 'to believe': 'tin tưởng',
    'to understand': 'hiểu', 'to remember': 'nhớ', 'to forget': 'quên',
    'to wait': 'đợi, chờ', 'to ask': 'hỏi', 'to answer': 'trả lời',
    'to live': 'sống', 'to die': 'chết', 'to sleep': 'ngủ', 'to walk': 'đi bộ',
    'to run': 'chạy', 'to sit': 'ngồi', 'to stand': 'đứng', 'to play': 'chơi',
    'window': 'cửa sổ', 'bag': 'túi, bao', 'tiger': 'con hổ', 'body': 'cơ thể',
    'embassy': 'đại sứ quán', 'ticket seller': 'nhân viên bán vé',
    'gym': 'phòng tập gym', 'check in': 'nhận phòng', 'check out': 'trả phòng',
    'scan code': 'quét mã', 'transfer': 'chuyển tuyến, chuyển khoản',
}

MANUAL_HSK4_9 = {
    '窗': ('chuāng', 'cửa sổ'),
    '袋子': ('dàizi', 'túi, bao'),
    '动车': ('dòngchē', 'tàu động lực, tàu cao tốc'),
    '感': ('gǎn', 'cảm giác, cảm thấy'),
    '换乘': ('huànchéng', 'đổi tuyến, chuyển xe/tàu'),
    '健身房': ('jiànshēnfáng', 'phòng tập thể hình (gym)'),
    '结账': ('jiézhàng', 'thanh toán, tính tiền'),
    '聚餐': ('jùcān', 'tụ tập ăn uống, liên hoan'),
    '老虎': ('lǎohǔ', 'con hổ'),
    '嗯': ('èn', 'ừ, ừm (tiếng đáp)'),
    '入住': ('rùzhù', 'nhận phòng, dọn vào ở'),
    '扫码': ('sǎomǎ', 'quét mã QR'),
    '身': ('shēn', 'thân thể, mình'),
    '使馆': ('shǐguǎn', 'đại sứ quán'),
    '售票员': ('shòupiàoyuán', 'nhân viên bán vé'),
    '网购': ('wǎnggòu', 'mua sắm trực tuyến'),
    '微信': ('Wēixìn', 'WeChat'),
    '二维码': ('èrwéimǎ', 'mã QR'),
    '外卖员': ('wàimàiyuán', 'nhân viên giao đồ ăn'),
    '快递': ('kuàidì', 'chuyển phát nhanh'),
    '加班': ('jiābān', 'tăng ca, làm thêm giờ'),
    '熬夜': ('áoyè', 'thức khuya'),
    '打卡': ('dǎkǎ', 'chấm công; check-in'),
    '点赞': ('diǎnzàn', 'thả tim, bấm thích'),
    '直播': ('zhíbò', 'phát trực tiếp (livestream)'),
    '短视频': ('duǎnshìpín', 'video ngắn'),
    '高铁站': ('gāotiězhàn', 'ga tàu cao tốc'),
    '地铁站': ('dìtiězhàn', 'ga tàu điện ngầm'),
    '充电器': ('chōngdiànqì', 'cục sạc'),
    '充电宝': ('chōngdiànbǎo', 'sạc dự phòng'),
}


def load_hsk30():
    pmap = {}
    with open(os.path.join(SCRATCH, 'hsk30.csv'), encoding='utf-8') as f:
        for idx, r in enumerate(csv.DictReader(f), 1):
            s = r['Simplified'].strip()
            if s not in pmap:
                try:
                    rank = int(r['WebNo']) if r.get('WebNo') and r['WebNo'].isdigit() else idx + 50000
                except Exception:
                    rank = idx + 50000
                pmap[s] = (r['Pinyin'].strip(), r.get('CEDICT', '').strip(), rank)
    return pmap


def load_mmah():
    char_py = {}
    char_def = {}
    with open(os.path.join(SCRATCH, 'mmah_dictionary.txt'), encoding='utf-8') as f:
        for line in f:
            obj = json.loads(line)
            c = obj['character']
            if obj.get('pinyin'):
                char_py[c] = obj['pinyin'][0]
            if obj.get('definition'):
                char_def[c] = obj['definition']
    return char_py, char_def


def clean_cedict(ced, word, char_def):
    if ced:
        # Lấy phần nghĩa sau dấu '/'
        parts = [p.strip() for p in ced.split('/') if p.strip()]
        # Bỏ phần đầu kiểu '传统[chuan2 tong3]' và bỏ CL:
        glosses = []
        for p in parts:
            if '[' in p and ']' in p and any('\u4e00' <= ch <= '\u9fff' for ch in p):
                continue
            if p.startswith('CL:') or p.startswith('variant of ') or p.startswith('see '):
                continue
            glosses.append(p)
            if len(glosses) >= 2:
                break
        if glosses:
            text = '; '.join(glosses)
            low = text.lower()
            if low in EN_VI:
                return EN_VI[low]
            return text.replace('|', '/').replace('`', "'")
    defs = [char_def[ch].split(',')[0].split(';')[0].strip() for ch in word if ch in char_def]
    if defs:
        return ' · '.join(defs[:3]).replace('|', '/').replace('`', "'")
    return word


def build_level(lv, base_lesson, var_name, out_file, pmap, char_py, char_def):
    src_path = os.path.join(SCRATCH, f'HSK3.1_words_level{lv}.txt')
    words = [l.strip() for l in open(src_path, encoding='utf-8') if l.strip()]

    items = []
    manual_used = []
    for orig_idx, w in enumerate(words):
        if w in MANUAL_HSK4_9:
            py, vi = MANUAL_HSK4_9[w]
            rank = pmap[w][2] if w in pmap else 900000 + orig_idx
            manual_used.append(w)
        elif w in pmap:
            py, ced, rank = pmap[w]
            vi = clean_cedict(ced, w, char_def)
        else:
            py = ''.join(char_py.get(ch, ch) for ch in w)
            vi = clean_cedict('', w, char_def)
            rank = 900000 + orig_idx
            manual_used.append(w)
        items.append((rank, orig_idx, w, py.replace('|', '/'), vi))

    # Xếp theo độ phổ biến (rank nhỏ trước), giữ thứ tự ổn định
    items.sort(key=lambda x: (x[0], x[1]))

    chunk_size = 50
    by_lesson = {}
    for i, (_, _, w, py, vi) in enumerate(items):
        lesson = base_lesson + (i // chunk_size) + 1
        by_lesson.setdefault(lesson, []).append((w, py, vi))

    out_path = os.path.join(ROOT, 'data', out_file)
    lines = [
        f'// Từ vựng tiếng Trung HSK {lv} (đại cương HSK 3.0 bản 2025, chữ giản thể, xếp theo độ phổ biến).',
        '// Nguồn từ: becky82/mteh (HSK3.1); pinyin: ivankra/hsk30 (MIT) + bổ sung từ MakeMeAHanzi.',
        f'window.{var_name} = {{',
    ]
    for lesson in sorted(by_lesson):
        body = '\n'.join(f'{w}|{p}|{v}' for w, p, v in by_lesson[lesson])
        lines.append(f'  {lesson}: `{body}`,')
    lines.append('};')

    with open(out_path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines) + '\n')

    print(f'HSK {lv}: {len(items)} từ, {len(by_lesson)} phần -> {out_file} (điền/ghép tay pinyin: {len(manual_used)})')


def main():
    pmap = load_hsk30()
    char_py, char_def = load_mmah()
    build_level('4', 4000, 'RAW_ZH_HSK4', 'vocab-zh-hsk4.js', pmap, char_py, char_def)
    build_level('5', 5000, 'RAW_ZH_HSK5', 'vocab-zh-hsk5.js', pmap, char_py, char_def)
    build_level('6', 6000, 'RAW_ZH_HSK6', 'vocab-zh-hsk6.js', pmap, char_py, char_def)
    build_level('7-9', 7000, 'RAW_ZH_HSK7_9', 'vocab-zh-hsk7-9.js', pmap, char_py, char_def)


if __name__ == '__main__':
    main()
