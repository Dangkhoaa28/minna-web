#!/usr/bin/env python3
"""
Tra nghĩa từ vựng tiếng Trung theo từ hoàn chỉnh từ CC-CEDICT (CC BY-SA 4.0),
dịch sang tiếng Việt, chia bài HSK 4–6 theo chủ đề (40–60 từ/bài),
sinh bảng chuyển id (data/vocab-zh-idmap.js) và khử trùng HSK 7–9.
"""
import argparse
import json
import os
import re
import subprocess
import time

import requests

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DEFAULT_CEDICT = r'C:\Users\HP\.gemini\antigravity\brain\1085a93d-277f-4096-b8e1-cbea75b52a8b\scratch\cedict_ts.u8'
OVERRIDE_PATH = os.path.join(os.path.dirname(__file__), 'meanings-override.json')
CACHE_PATH = os.path.join(os.path.dirname(__file__), 'cedict-vi-cache.json')
IDMAP_PATH = os.path.join(ROOT, 'data', 'vocab-zh-idmap.js')
LESSONS_PATH = os.path.join(ROOT, 'data', 'lessons-zh.js')

TONE_MAP = {
    'ā': ('a', 1), 'á': ('a', 2), 'ǎ': ('a', 3), 'à': ('a', 4),
    'ē': ('e', 1), 'é': ('e', 2), 'ě': ('e', 3), 'è': ('e', 4),
    'ī': ('i', 1), 'í': ('i', 2), 'ǐ': ('i', 3), 'ì': ('i', 4),
    'ō': ('o', 1), 'ó': ('o', 2), 'ǒ': ('o', 3), 'ò': ('o', 4),
    'ū': ('u', 1), 'ú': ('u', 2), 'ǔ': ('u', 3), 'ù': ('u', 4),
    'ǖ': ('v', 1), 'ǘ': ('v', 2), 'ǚ': ('v', 3), 'ǜ': ('v', 4), 'ü': ('v', 0),
}

TOPICS = [
    ('Giao tiếp & ngôn ngữ', ['nói', 'hỏi', 'trả lời', 'thảo luận', 'giải thích', 'bày tỏ', 'cảm ơn', 'xin lỗi', 'lời', 'ngôn ngữ', 'đọc', 'viết', 'gọi', 'nhắn', 'kể']),
    ('Cảm xúc & thái độ', ['vui', 'buồn', 'giận', 'lo', 'sợ', 'thích', 'yêu', 'ghét', 'ngạc nhiên', 'xấu hổ', 'tự hào', 'hối hận', 'kiên nhẫn', 'nhiệt tình', 'thái độ', 'cảm giác', 'tâm']),
    ('Con người & quan hệ', ['người', 'bạn', 'gia đình', 'cha', 'mẹ', 'con', 'vợ', 'chồng', 'đồng nghiệp', 'hàng xóm', 'khách', 'thầy', 'trẻ', 'già', 'quan hệ', 'kết hôn']),
    ('Công việc & kinh tế', ['làm việc', 'công ty', 'kinh doanh', 'quản lý', 'nhân viên', 'lương', 'tiền', 'giá', 'mua', 'bán', 'thuế', 'ngân hàng', 'thị trường', 'sản xuất', 'công nghiệp', 'nghề']),
    ('Học tập & tri thức', ['học', 'thi', 'trường', 'sách', 'nghiên cứu', 'kiến thức', 'khoa học', 'giáo dục', 'chuyên ngành', 'bài', 'điểm', 'tốt nghiệp', 'kinh nghiệm', 'tư duy']),
    ('Đời sống & sinh hoạt', ['ăn', 'uống', 'mặc', 'ngủ', 'nhà', 'phòng', 'nấu', 'rửa', 'dọn', 'quần áo', 'giày', 'đồ dùng', 'siêu thị', 'chợ', 'nghỉ ngơi']),
    ('Sức khỏe & cơ thể', ['bệnh', 'thuốc', 'bác sĩ', 'bệnh viện', 'khỏe', 'đau', 'mệt', 'mắt', 'tay', 'chân', 'đầu', 'tim', 'máu', 'thể thao', 'tập']),
    ('Di chuyển & du lịch', ['đi', 'xe', 'tàu', 'máy bay', 'đường', 'du lịch', 'khách sạn', 'hộ chiếu', 'vé', 'giao thông', 'bản đồ', 'đến', 'về', 'chạy']),
    ('Văn hóa, nghệ thuật & giải trí', ['văn hóa', 'lịch sử', 'nhạc', 'phim', 'ảnh', 'vẽ', 'hát', 'nhảy', 'trò chơi', 'truyền thống', 'lễ hội', 'bảo tàng', 'tiểu thuyết']),
    ('Tự nhiên & môi trường', ['trời', 'đất', 'nước', 'lửa', 'gió', 'mưa', 'núi', 'biển', 'cây', 'hoa', 'động vật', 'môi trường', 'ô nhiễm', 'khí hậu', 'năng lượng']),
    ('Xã hội, pháp luật & công nghệ', ['xã hội', 'chính phủ', 'luật', 'quy định', 'an toàn', 'mạng', 'máy tính', 'điện thoại', 'tin tức', 'báo', 'truyền thông', 'kỹ thuật', 'hệ thống']),
    ('Thời gian, số lượng & vị trí', ['năm', 'tháng', 'ngày', 'giờ', 'lúc', 'sớm', 'muộn', 'lần', 'phần trăm', 'số', 'trên', 'dưới', 'trước', 'sau', 'giữa', 'bên']),
    ('Tính chất & trạng thái', ['tốt', 'xấu', 'lớn', 'nhỏ', 'cao', 'thấp', 'nhanh', 'chậm', 'mới', 'cũ', 'dễ', 'khó', 'quan trọng', 'đặc biệt', 'bình thường', 'rõ ràng']),
    ('Hành động & kết nối', ['làm', 'dùng', 'lấy', 'cho', 'nhận', 'giữ', 'đổi', 'tăng', 'giảm', 'bắt đầu', 'kết thúc', 'nếu', 'tuy', 'vì', 'nhưng', 'hoặc']),
]


def norm_py(py):
    out = []
    for ch in py.lower():
        if ch in TONE_MAP:
            out.append(TONE_MAP[ch][0])
        elif 'a' <= ch <= 'z':
            out.append(ch)
    return ''.join(out)


def load_cedict(path=DEFAULT_CEDICT):
    by_pair = {}
    by_simp = {}
    pat = re.compile(r'^(\S+)\s+(\S+)\s+\[([^\]]+)\]\s+/(.+)/\s*$')
    with open(path, encoding='utf-8') as f:
        for line in f:
            if line.startswith('#') or not line.strip():
                continue
            m = pat.match(line)
            if not m:
                continue
            _, simp, py, raw_gloss = m.groups()
            glosses = [
                g.strip() for g in raw_gloss.split('/')
                if g.strip()
                and not g.startswith(('CL:', 'variant of ', 'old variant of ', 'erhua variant of ', 'see ', 'surname ', 'abbr. for ', 'abbr. ', 'bound form ', 'used in ', 'Taiwan pr.', 'also pr.', 'old pr.'))
                and not re.search(r'\[[^\]]*\d\]', g)
            ]
            if not glosses:
                continue
            key = (simp, norm_py(py))
            # Ưu tiên nghĩa viết thường (nghĩa phổ thông) trước tên riêng viết hoa
            if key not in by_pair or (by_pair[key][0][:1].isupper() and glosses[0][:1].islower()):
                by_pair[key] = glosses
            if simp not in by_simp or (by_simp[simp][0][:1].isupper() and glosses[0][:1].islower()):
                by_simp[simp] = glosses
    return by_pair, by_simp


def lookup_cedict(word, py, by_pair, by_simp):
    glosses = by_pair.get((word, norm_py(py))) or by_simp.get(word) or []
    cleaned = []
    for g in glosses:
        g2 = re.sub(r'\([^)]*\)', '', g).strip()
        g2 = re.sub(r'^to ', '', g2).strip()
        if g2 and g2 not in cleaned:
            cleaned.append(g2)
        if len(cleaned) >= 2:
            break
    return ', '.join(cleaned)


def load_vocab_raw(level):
    path = os.path.join(ROOT, 'data', f'vocab-zh-hsk{level}.js')
    name = f'RAW_ZH_HSK{level}' if level != '7-9' else 'RAW_ZH_HSK7_9'
    js_code = f"const fs=require('fs'),vm=require('vm');const c={{window:{{}}}};c.window=c;vm.runInNewContext(fs.readFileSync({json.dumps(path)},'utf8'),c);console.log(JSON.stringify(c.{name}));"
    out = subprocess.check_output(['node', '-e', js_code], text=True, encoding='utf-8')
    return json.loads(out)


def save_vocab_raw(level, raw_obj, comment):
    path = os.path.join(ROOT, 'data', f'vocab-zh-hsk{level}.js')
    name = f'RAW_ZH_HSK{level}' if level != '7-9' else 'RAW_ZH_HSK7_9'
    with open(path, 'w', encoding='utf-8') as f:
        f.write(f'// {comment}\nwindow.{name} = {json.dumps(raw_obj, ensure_ascii=False, indent=2)};\n')


def clean_vi(text):
    parts = []
    for p in re.split(r'[,;]', text):
        p = p.strip()
        if p and p.lower() not in [x.lower() for x in parts]:
            parts.append(p)
    return ', '.join(parts[:3])


def batch_translate_en_vi(texts):
    out = []
    batch_size = 50
    for i in range(0, len(texts), batch_size):
        chunk = texts[i:i + batch_size]
        q = '\n'.join(chunk)
        for attempt in range(3):
            try:
                r = requests.get(
                    'https://translate.googleapis.com/translate_a/single',
                    params={'client': 'gtx', 'sl': 'en', 'tl': 'vi', 'dt': 't', 'q': q},
                    timeout=20,
                )
                r.raise_for_status()
                joined = ''.join(seg[0] for seg in r.json()[0])
                lines = [x.strip() for x in joined.splitlines()]
                if len(lines) == len(chunk):
                    out.extend(lines)
                    break
            except Exception:
                time.sleep(1.5 * (attempt + 1))
        else:
            # Fallback từng dòng nếu tách dòng lệch
            for item in chunk:
                r = requests.get(
                    'https://translate.googleapis.com/translate_a/single',
                    params={'client': 'gtx', 'sl': 'en', 'tl': 'vi', 'dt': 't', 'q': item},
                    timeout=20,
                )
                out.append(''.join(seg[0] for seg in r.json()[0]).strip())
        if i % 500 == 0 and i > 0:
            print(f'  đã dịch {i}/{len(texts)}...')
    return out


def classify_topic(vi):
    low = vi.lower()
    for name, kws in TOPICS:
        if any(kw in low for kw in kws):
            return name
    return 'Từ vựng tổng hợp'


def regroup_level(lv, entries, chunk_size=50):
    """Nhóm từ theo chủ đề, mỗi bài 40-60 từ (mặc định 50), giữ thứ tự phổ biến trong từng chủ đề."""
    buckets = {}
    for item in entries:
        t = classify_topic(item['vi'])
        buckets.setdefault(t, []).append(item)

    # Sắp xếp chủ đề theo thứ tự TOPICS, gộp chủ đề nhỏ (<25 từ) vào Từ vựng tổng hợp
    ordered_topics = [name for name, _ in TOPICS if name in buckets] + (['Từ vựng tổng hợp'] if 'Từ vựng tổng hợp' in buckets else [])
    small = []
    merged_buckets = []
    for t in ordered_topics:
        if t != 'Từ vựng tổng hợp' and len(buckets[t]) < 25:
            small.extend(buckets[t])
        else:
            merged_buckets.append((t, buckets[t]))
    if small:
        found = False
        for i, (t, lst) in enumerate(merged_buckets):
            if t == 'Từ vựng tổng hợp':
                lst.extend(small)
                found = True
                break
        if not found:
            merged_buckets.append(('Từ vựng tổng hợp', small))

    lessons = {}
    titles = {}
    base = lv * 1000
    num = 1
    for t, lst in merged_buckets:
        n_chunks = max(1, round(len(lst) / chunk_size))
        per = (len(lst) + n_chunks - 1) // n_chunks
        for part_idx in range(n_chunks):
            sub = lst[part_idx * per:(part_idx + 1) * per]
            if not sub:
                continue
            code = base + num
            lessons[str(code)] = '\n'.join(f"{x['w']}|{x['py']}|{x['vi']}" for x in sub)
            suffix = f' ({part_idx + 1})' if n_chunks > 1 else ''
            titles[code] = {'vi': f'{t}{suffix}', 'kind': 'chu-de'}
            num += 1
    return lessons, titles


def run_translate_and_regroup(levels):
    by_pair, by_simp = load_cedict(DEFAULT_CEDICT)
    override = json.load(open(OVERRIDE_PATH, encoding='utf-8')) if os.path.exists(OVERRIDE_PATH) else {}
    cache = json.load(open(CACHE_PATH, encoding='utf-8')) if os.path.exists(CACHE_PATH) else {}

    # Thu thập các cụm tiếng Anh cần dịch
    all_items = {}
    need_en = []
    need_seen = set()
    for lv in levels:
        raw = load_vocab_raw(lv)
        items = []
        for l_key in sorted(raw.keys(), key=int):
            for idx, line in enumerate(raw[l_key].splitlines()):
                w, py, old_m = [x.strip() for x in line.split('|')[:3]]
                old_id = f'{l_key}:{idx}:{py}'
                ov = override.get(f'{w}|{py}') or override.get(w)
                en = '' if ov else lookup_cedict(w, py, by_pair, by_simp)
                if not ov and en and en not in cache and en not in need_seen:
                    need_seen.add(en)
                    need_en.append(en)
                items.append({'w': w, 'py': py, 'old_id': old_id, 'ov': ov, 'en': en, 'old_m': old_m})
        all_items[lv] = items

    if need_en:
        print(f'Cần dịch {len(need_en)} cụm từ CC-CEDICT sang tiếng Việt...')
        vi_list = batch_translate_en_vi(need_en)
        for en, vi in zip(need_en, vi_list):
            cache[en] = clean_vi(vi)
        with open(CACHE_PATH, 'w', encoding='utf-8') as f:
            json.dump(cache, f, ensure_ascii=False, indent=1)

    # Tải IDMAP và LESSONS hiện tại
    idmap = {}
    if os.path.exists(IDMAP_PATH):
        js_code = f"const fs=require('fs'),vm=require('vm');const c={{window:{{}}}};c.window=c;vm.runInNewContext(fs.readFileSync({json.dumps(IDMAP_PATH)},'utf8'),c);console.log(JSON.stringify(c.VOCAB_ZH_ID_MAP||{{}}));"
        idmap = json.loads(subprocess.check_output(['node', '-e', js_code], text=True, encoding='utf-8'))

    js_l = f"const fs=require('fs'),vm=require('vm');const c={{window:{{}}}};c.window=c;vm.runInNewContext(fs.readFileSync({json.dumps(LESSONS_PATH)},'utf8'),c);console.log(JSON.stringify(c.ZH_LESSON_TITLES||{{}}));"
    lessons_titles = {int(k): v for k, v in json.loads(subprocess.check_output(['node', '-e', js_l], text=True, encoding='utf-8')).items()}

    for lv in levels:
        entries = []
        for it in all_items[lv]:
            vi = it['ov'] or cache.get(it['en']) or it['old_m']
            entries.append({'w': it['w'], 'py': it['py'], 'vi': clean_vi(vi), 'old_id': it['old_id']})

        new_raw, new_titles = regroup_level(lv, entries)
        # Ghi bảng chuyển id
        for l_key, txt in new_raw.items():
            for pos, line in enumerate(txt.splitlines()):
                w, py, _ = line.split('|', 2)
                new_id = f'{l_key}:{pos}:{py}'
                # tìm old_id tương ứng
                for e in entries:
                    if e['w'] == w and e['py'] == py and not e.get('_mapped'):
                        e['_mapped'] = True
                        if e['old_id'] != new_id:
                            idmap[e['old_id']] = new_id
                        break

        save_vocab_raw(lv, new_raw, f'Từ vựng HSK {lv} (nghĩa tiếng Việt từ CC-CEDICT, chia theo chủ đề).')
        for k in list(lessons_titles.keys()):
            if k // 1000 == lv:
                del lessons_titles[k]
        lessons_titles.update(new_titles)
        print(f'HSK {lv}: {len(entries)} từ -> {len(new_raw)} bài chủ đề')

    with open(IDMAP_PATH, 'w', encoding='utf-8') as f:
        f.write('// Bảng chuyển id từ vựng tiếng Trung khi chia lại bài theo chủ đề.\n'
                f'window.VOCAB_ZH_ID_MAP = {json.dumps(idmap, ensure_ascii=False)};\n')

    # Ghi lại data/lessons-zh.js
    ordered_titles = {str(k): lessons_titles[k] for k in sorted(lessons_titles.keys())}
    with open(LESSONS_PATH, 'w', encoding='utf-8') as f:
        f.write('// Tên bài đồng nhất cho mọi cấp HSK: { vi, zh?, py?, kind, pending? }.\n'
                f'window.ZH_LESSON_TITLES = {json.dumps(ordered_titles, ensure_ascii=False, indent=2)};\n')


def dedup_hsk79():
    raw = load_vocab_raw('7-9')
    seen = set()
    kept = []
    dups = 0
    for l_key in sorted(raw.keys(), key=int):
        for line in raw[l_key].splitlines():
            w, py, m = [x.strip() for x in line.split('|')[:3]]
            if w in seen:
                dups += 1
                continue
            seen.add(w)
            kept.append(f'{w}|{py}|{m}')
    new_raw = {}
    per = 50
    for i in range(0, len(kept), per):
        code = 7001 + (i // per)
        new_raw[str(code)] = '\n'.join(kept[i:i + per])
    save_vocab_raw('7-9', new_raw, 'Từ vựng HSK 7–9 (đã khử trùng, đang dịch nghĩa tiếng Việt).')

    js_l = f"const fs=require('fs'),vm=require('vm');const c={{window:{{}}}};c.window=c;vm.runInNewContext(fs.readFileSync({json.dumps(LESSONS_PATH)},'utf8'),c);console.log(JSON.stringify(c.ZH_LESSON_TITLES||{{}}));"
    lessons_titles = {int(k): v for k, v in json.loads(subprocess.check_output(['node', '-e', js_l], text=True, encoding='utf-8')).items()}
    for k in list(lessons_titles.keys()):
        if k // 1000 == 7:
            del lessons_titles[k]
    for k in new_raw:
        lessons_titles[int(k)] = {'vi': 'Đang dịch', 'kind': 'chu-de', 'pending': True}
    ordered_titles = {str(k): lessons_titles[k] for k in sorted(lessons_titles.keys())}
    with open(LESSONS_PATH, 'w', encoding='utf-8') as f:
        f.write('// Tên bài đồng nhất cho mọi cấp HSK: { vi, zh?, py?, kind, pending? }.\n'
                f'window.ZH_LESSON_TITLES = {json.dumps(ordered_titles, ensure_ascii=False, indent=2)};\n')
    print(f'HSK 7-9: bỏ {dups} từ trùng, còn {len(kept)} từ trong {len(new_raw)} bài (pending: true)')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--sample', action='store_true')
    ap.add_argument('--levels', nargs='*', type=int)
    ap.add_argument('--dedup79', action='store_true')
    args = ap.parse_args()

    if args.sample:
        by_pair, by_simp = load_cedict(DEFAULT_CEDICT)
        override = json.load(open(OVERRIDE_PATH, encoding='utf-8')) if os.path.exists(OVERRIDE_PATH) else {}
        for lv in [4, 5, 6]:
            raw = load_vocab_raw(lv)
            first = sorted(raw.keys(), key=int)[0]
            print(f'=== HSK {lv} ===')
            for line in raw[first].splitlines()[:10]:
                w, py, old_m = [x.strip() for x in line.split('|')[:3]]
                ced = lookup_cedict(w, py, by_pair, by_simp)
                vi = override.get(f'{w}|{py}') or override.get(w) or ced
                print(f'  {w} ({py}) -> {vi}')
    if args.levels:
        run_translate_and_regroup(args.levels)
    if args.dedup79:
        dedup_hsk79()


if __name__ == '__main__':
    main()
