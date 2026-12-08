#!/usr/bin/env python3
"""
Sinh dữ liệu chữ Hán mở rộng cho HSK 4–6 (data/hanzi-zh-hsk4-6.js) và HSK 7–9 (data/hanzi-zh-hsk7-9.js).
Nguồn nét viết & cấu tạo: MakeMeAHanzi (skishore/makemeahanzi, LGPL) + hanzi-writer-data (Arphic PL).
Nguồn âm Hán Việt: data/kanji.js + Unicode Unihan kVietnamese (Unicode License) + bổ sung từ điển Hán Việt.
Nguồn nghĩa tiếng Việt: data/kanji.js + từ đơn HSK + CC-CEDICT Việt hóa (cedict-vi-cache.json).
"""
import argparse
import json
import os
import re
import unicodedata

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SCRATCH = r'C:\Users\HP\.gemini\antigravity\brain\1085a93d-277f-4096-b8e1-cbea75b52a8b\scratch'

IDS_OPS = set('⿰⿱⿲⿳⿴⿵⿶⿷⿸⿹⿺⿻？')

# Bổ sung âm Hán Việt cho các chữ HSK 4-6 chưa có trong Unihan kVietnamese / kanji.js
EXTRA_HV = {
    '乒': 'BINH', '乓': 'BÀNG', '乡': 'HƯƠNG', '亚': 'Á', '伙': 'HỎA', '估': 'CỔ',
    '佩': 'BỘI', '侄': 'ĐIỆT', '俩': 'LÃNG', '值': 'TRỊ', '偷': 'THÂU', '傻': 'SỎA',
    '允': 'DOÃN', '兰': 'LAN', '击': 'KÍCH', '刹': 'SÁT', '剩': 'THẶNG', '匀': 'QUÂN',
    '匆': 'THÔNG', '卧': 'NGỌA', '厅': 'SẢNH', '叉': 'XOA', '吞': 'THÔN', '启': 'KHẢI',
    '咨': 'TƯ', '咸': 'HÀM', '哎': 'AI', '售': 'THỤ', '啦': 'LẠ', '喊': 'HÁM',
    '嗓': 'TẢNG', '嗯': 'ÂN', '嗽': 'THẤU', '嘉': 'GIA', '嘛': 'MA', '嘿': 'HẮC',
    '圾': 'CẤP', '堵': 'ĐỔ', '塑': 'TỐ', '壶': 'HỒ', '够': 'CẤU', '奔': 'BÔN',
    '套': 'SÁO', '娃': 'OA', '娱': 'NGU', '媳': 'TỨC', '宏': 'HOÀNH', '宵': 'TIÊU',
    '尬': 'GIỚI', '尴': 'GIAM', '岗': 'CƯƠNG', '峰': 'PHONG', '帆': 'PHÀM', '幽': 'U',
    '庞': 'BÀNG', '弃': 'KHÍ', '弥': 'DI', '弯': 'LOAN', '归': 'QUY', '恢': 'KHÔI',
    '恰': 'KHÁP', '悄': 'TIỂU', '惧': 'CỤ', '慧': 'TUỆ', '懒': 'LÃN', '戴': 'ĐÁI',
    '扭': 'NỮU', '扮': 'PHẪN', '抢': 'THƯỞNG', '抬': 'ĐÀI', '拨': 'BÁT', '挖': 'OÁT',
    '挡': 'ĐÁNG', '挤': 'TỄ', '捡': 'KIỂM', '摔': 'SUẤT', '晒': 'SÁI', '晰': 'TÍCH',
    '晾': 'LƯỢNG', '档': 'ĐÁNG', '棉': 'MIÊN', '棕': 'TÔNG', '橡': 'TƯỢNG', '歉': 'KHIẾM',
    '氛': 'PHÂN', '氧': 'DƯỠNG', '汇': 'HỐI', '沟': 'CÂU', '泼': 'BÁT', '浆': 'TƯƠNG',
    '济': 'TẾ', '浏': 'LƯU', '浪': 'LÃNG', '涌': 'DŨNG', '涵': 'HÀM', '漱': 'THẤU',
    '炸': 'TẠC', '烫': 'NĂNG', '熬': 'NGAO', '牵': 'KHIÊN', '犹': 'DO', '狠': 'NGẬN',
    '猜': 'SAI', '玫': 'MAI', '玻': 'PHA', '瑰': 'KHÔI', '甥': 'SANH', '痒': 'DƯƠNG',
    '盐': 'DIÊM', '盼': 'PHÁN', '睁': 'TRANH', '瞧': 'TIỀU', '砍': 'KHẢM', '砖': 'CHUYÊN',
    '碌': 'LỤC', '碰': 'BÍNH', '碳': 'THÁN', '祥': 'TƯỜNG', '稍': 'SAO', '稻': 'ĐẠO',
    '窄': 'TRÁCH', '竖': 'THỤ', '笨': 'BỔN', '筹': 'TRÙ', '签': 'THIÊM', '篇': 'THIÊN',
    '粘': 'NIÊM', '粥': 'CHÚC', '粽': 'TỐNG', '糟': 'TAO', '纠': 'CỦ', '线': 'TUYẾN',
    '综': 'TỔNG', '罐': 'QUÁN', '罕': 'HÃN', '羞': 'TU', '翅': 'SÍ', '耐': 'NẠI',
    '肃': 'TÚC', '肖': 'TIÊU', '肚': 'ĐỖ', '肠': 'TRÀNG', '脆': 'THÚY', '脖': 'BỘT',
    '膀': 'BÀNG', '膊': 'BÁC', '臂': 'TÝ', '艘': 'SƯU', '萄': 'ĐÀO', '营': 'DOANH',
    '葡': 'BỒ', '蔬': 'SƠ', '薪': 'TÂN', '薯': 'THỰ', '藏': 'TÀNG', '蚁': 'NGHĨ',
    '蚂': 'MÃ', '衡': 'HÀNH', '袜': 'MẠT', '裹': 'QUẢ', '讯': 'TẤN', '讶': 'NHA',
    '询': 'TUÂN', '谊': 'NGHỊ', '谓': 'VỊ', '豫': 'DỰ', '貌': 'MẠO', '账': 'TRƯỚNG',
    '购': 'CẤU', '贴': 'THIẾP', '赔': 'BỒI', '赖': 'LẠI', '赚': 'TRÁM', '赞': 'TÁN',
    '赢': 'DOANH', '赶': 'CẢN', '趟': 'THẢNG', '践': 'TIỄN', '踩': 'THẢI', '蹲': 'TỒN',
    '躲': 'ĐÓA', '辅': 'PHỤ', '辑': 'TẬP', '迅': 'TẤN', '逗': 'ĐẬU', '逛': 'CUỐNG',
    '邀': 'YÊU', '醉': 'TÚY', '醋': 'THỐ', '鉴': 'GIÁM', '钥': 'THƯỢC', '钻': 'TOẢN',
    '链': 'LIÊN', '闪': 'THIỂM', '阔': 'KHOÁT', '陌': 'MẠCH', '陪': 'BỒI', '靠': 'KHÁO',
    '颈': 'CẢNH', '频': 'TẦN', '颗': 'KHOA', '餐': 'XAN', '馈': 'QUỸ', '馒': 'MÀN',
    '驶': 'SỬ', '鲨': 'SA', '鸭': 'ÁP', '龄': 'LINH', '龟': 'QUY',
}


def load_var(path, var):
    txt = open(path, encoding='utf-8').read()
    m = re.search(rf'window\.{var}\s*=\s*(?:window\.{var}\|\|\{{}},)?', txt)
    return json.JSONDecoder().raw_decode(txt, m.end())[0]


def median_to_path(med):
    pts = [f'{round(x * 109 / 1024)} {round((900 - y) * 109 / 1024)}' for x, y in med]
    return 'M' + 'L'.join(pts)


def short_vi(text):
    return text.split(';')[0].split(',')[0].strip()


def strip_tone(py):
    nfd = unicodedata.normalize('NFD', py.lower().strip())
    return ''.join(c for c in nfd if unicodedata.category(c) != 'Mn').replace('ü', 'v')


def clamp_s(text, limit=80):
    t = ''.join(c for c in text if c not in IDS_OPS).strip()
    if len(t) <= limit:
        return t
    return t[:limit - 1].rstrip(' ,;:') + '…'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--group', choices=['4-6', '7-9'], required=True)
    args = ap.parse_args()

    is_cjk = lambda c: '\u4e00' <= c <= '\u9fff'
    h13 = load_var(os.path.join(ROOT, 'data', 'hanzi-zh.js'), 'HANZI_ZH')
    kanji_ja = load_var(os.path.join(ROOT, 'data', 'kanji.js'), 'KANJI')
    radicals = load_var(os.path.join(ROOT, 'data', 'radicals.js'), 'RADICALS')
    ce_cache = json.load(open(os.path.join(ROOT, 'tools', 'hsk', 'cedict-vi-cache.json'), encoding='utf-8'))
    override = json.load(open(os.path.join(ROOT, 'tools', 'hsk', 'mnemonics-override.json'), encoding='utf-8'))

    # Import COMP_VI từ build-mnemonics.py
    import importlib.util
    spec = importlib.util.spec_from_file_location('bm', os.path.join(ROOT, 'tools', 'hsk', 'build-mnemonics.py'))
    bm = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(bm)
    comp_vi_map = bm.COMP_VI
    hint_vi_map = bm.HINT_VI

    unihan_hv = {}
    for line in open(os.path.join(SCRATCH, 'Unihan_Readings.txt'), encoding='utf-8'):
        if line.startswith('#') or not line.strip():
            continue
        p = line.rstrip('\n').split('\t')
        if len(p) >= 3 and p[1] == 'kVietnamese':
            ch = chr(int(p[0][2:], 16))
            unihan_hv[ch] = ' / '.join(w.upper() for w in p[2].split())

    trad_map = {}
    for line in open(os.path.join(SCRATCH, 'Unihan_Variants.txt'), encoding='utf-8'):
        if line.startswith('#') or not line.strip():
            continue
        p = line.rstrip('\n').split('\t')
        if len(p) >= 3 and p[1] == 'kTraditionalVariant':
            ch = chr(int(p[0][2:], 16))
            trad_map[ch] = [chr(int(t.split('<')[0][2:], 16)) for t in p[2].split() if t.startswith('U+')]

    # Nghĩa đơn tự từ từ vựng HSK 1-9
    single_vocab_vi = {}
    for fn, var in [
        ('data/vocab-zh-hsk4.js', 'RAW_ZH_HSK4'),
        ('data/vocab-zh-hsk5.js', 'RAW_ZH_HSK5'),
        ('data/vocab-zh-hsk6.js', 'RAW_ZH_HSK6'),
        ('data/vocab-zh-hsk7-9.js', 'RAW_ZH_HSK7_9'),
    ]:
        for block in load_var(os.path.join(ROOT, fn), var).values():
            for line in block.splitlines():
                if not line.strip():
                    continue
                parts = line.split('|')
                if len(parts) >= 3 and len(parts[0].strip()) == 1:
                    c = parts[0].strip()
                    if c not in single_vocab_vi:
                        single_vocab_vi[c] = parts[2].strip()

    known = set(h13.keys())
    if args.group == '7-9':
        h46_path = os.path.join(ROOT, 'data', 'hanzi-zh-hsk4-6.js')
        if os.path.exists(h46_path):
            known.update(load_var(h46_path, 'HANZI_ZH').keys())

    char_level = {}
    sources = (
        [(4, 'data/vocab-zh-hsk4.js', 'RAW_ZH_HSK4'), (5, 'data/vocab-zh-hsk5.js', 'RAW_ZH_HSK5'), (6, 'data/vocab-zh-hsk6.js', 'RAW_ZH_HSK6')]
        if args.group == '4-6'
        else [(7, 'data/vocab-zh-hsk7-9.js', 'RAW_ZH_HSK7_9')]
    )
    for lv, fn, var in sources:
        for block in load_var(os.path.join(ROOT, fn), var).values():
            for line in block.splitlines():
                if not line.strip():
                    continue
                for c in line.split('|', 1)[0]:
                    if is_cjk(c) and c not in known and c not in char_level:
                        char_level[c] = lv

    target_chars = set(char_level.keys())
    gfx = {}
    for line in open(os.path.join(SCRATCH, 'mmah_graphics.txt'), encoding='utf-8'):
        obj = json.loads(line)
        if obj['character'] in target_chars:
            gfx[obj['character']] = obj

    dic = {}
    for line in open(os.path.join(SCRATCH, 'mmah_dictionary.txt'), encoding='utf-8'):
        obj = json.loads(line)
        dic[obj['character']] = obj

    rad_vi = {}
    for r in radicals:
        rad_vi[r['c']] = short_vi(r['vi'])
        for v in (r.get('v') or '').split():
            if v:
                rad_vi[v] = short_vi(r['vi'])

    def get_hv(c):
        if c in EXTRA_HV:
            return EXTRA_HV[c]
        if c in kanji_ja:
            return kanji_ja[c]['hv']
        if c in unihan_hv:
            return unihan_hv[c]
        for t in trad_map.get(c, []):
            if t in kanji_ja:
                return kanji_ja[t]['hv']
            if t in unihan_hv:
                return unihan_hv[t]
        return '—'

    def get_vi(c, raw_def):
        if c in single_vocab_vi:
            v = single_vocab_vi[c]
            if not re.search(r'[a-zA-Z]{3,}', v):
                return v
        if c in kanji_ja:
            return kanji_ja[c]['vi']
        for t in trad_map.get(c, []):
            if t in kanji_ja:
                return kanji_ja[t]['vi']
        if raw_def:
            if raw_def in ce_cache:
                return ce_cache[raw_def]
            first = raw_def.split(';')[0].split(',')[0].strip()
            if first in ce_cache:
                return ce_cache[first]
            return first
        return ''

    def comp_meaning(c):
        if c in comp_vi_map:
            return comp_vi_map[c]
        if c in h13:
            return short_vi(h13[c]['vi'])
        if c in rad_vi:
            return rad_vi[c]
        if c in single_vocab_vi:
            return short_vi(single_vocab_vi[c])
        if c in kanji_ja:
            return short_vi(kanji_ja[c]['vi'])
        return ''

    out = {}
    missing_mmah = []
    for ch in sorted(char_level):
        d = dic.get(ch)
        g = gfx.get(ch)
        if not d or not g:
            missing_mmah.append(ch)
            continue

        hv = get_hv(ch)
        vi_full = get_vi(ch, d.get('definition') or '')
        vi = short_vi(vi_full)
        py_list = d.get('pinyin') or []
        py_str = ', '.join(py_list)
        py = py_list[0].strip() if py_list else ''
        rad = d.get('radical') or ''
        decomp = d.get('decomposition') or ''
        paths = [median_to_path(med) for med in g['medians']]

        ety = d.get('etymology') or {}
        etype = ety.get('type')
        sem = ety.get('semantic') or rad
        pho = ety.get('phonetic') or ''
        pho_py = (dic.get(pho, {}).get('pinyin') or [''])[0]

        parts = []
        seen = set()
        for c in decomp:
            if c in IDS_OPS or c == ch or c in seen:
                continue
            seen.add(c)
            vi_c = comp_meaning(c)
            if etype == 'pictophonetic':
                if c == pho:
                    item = {'c': c, 'vi': vi_c, 'role': 'am'}
                    if pho_py:
                        item['py'] = pho_py
                    parts.append(item)
                elif c == sem and vi_c:
                    parts.append({'c': c, 'vi': vi_c, 'role': 'nghia'})
                elif vi_c:
                    parts.append({'c': c, 'vi': vi_c, 'role': 'hinh'})
            elif etype == 'ideographic':
                if vi_c:
                    parts.append({'c': c, 'vi': vi_c, 'role': 'nghia'})
            else:
                if vi_c:
                    parts.append({'c': c, 'vi': vi_c, 'role': 'nghia' if c == rad else 'hinh'})

        sa = ''
        if etype == 'pictographic':
            e = 'tuong-hinh'
            s = hint_vi_map.get(ch) or f'Chữ tượng hình vẽ lại hình ảnh “{vi}”.'
        elif etype == 'pictophonetic':
            e = 'hinh-thanh'
            sem_vi = comp_meaning(sem) or rad_vi.get(rad, '')
            if sem and sem_vi:
                s = f'Bộ {sem} ({sem_vi}) gợi nghĩa “{vi}”.'
            elif parts:
                s = f'{parts[0]["c"]} ({parts[0]["vi"]}) gợi nghĩa “{vi}”.'
            else:
                s = f'Chữ mang nghĩa “{vi}”.'
            if pho and pho_py:
                near = ' (âm gần)' if strip_tone(pho_py) != strip_tone(py) else ''
                sa = f'Âm: {pho} {pho_py} → {ch} {py}{near}'
        elif etype == 'ideographic':
            e = 'hoi-y'
            if len(parts) >= 2:
                s = f'{parts[0]["c"]} ({parts[0]["vi"]}) + {parts[1]["c"]} ({parts[1]["vi"]}) → “{vi}”.'
            elif len(parts) == 1:
                s = f'Từ {parts[0]["c"]} ({parts[0]["vi"]}) → nghĩa “{vi}”.'
            else:
                r_vi = comp_meaning(rad)
                s = f'Bộ {rad} ({r_vi}) → “{vi}”.' if r_vi else f'Chữ biểu ý mang nghĩa “{vi}”.'
        else:
            e = ''
            if len(parts) >= 2:
                s = f'{parts[0]["c"]} ({parts[0]["vi"]}) + {parts[1]["c"]} ({parts[1]["vi"]}) → “{vi}”.'
            elif len(parts) == 1:
                s = f'Có {parts[0]["c"]} ({parts[0]["vi"]}) → nghĩa “{vi}”.'
            else:
                r_vi = comp_meaning(rad)
                s = f'Bộ {rad} ({r_vi}) → “{vi}”.' if r_vi else f'Chữ đơn mang nghĩa “{vi}”.'

        entry = {
            'hv': hv,
            'vi': vi_full,
            'py': py_str,
            'rad': rad,
            'lv': char_level[ch],
            'p': paths,
            'e': e,
            's': clamp_s(s),
            'parts': parts,
        }
        if decomp and decomp != '？':
            entry['d'] = decomp
        if sa:
            entry['sa'] = sa
        if ch in override:
            ov = override[ch]
            if ov.get('vi'): entry['vi'] = ov['vi']
            if 'e' in ov: entry['e'] = ov['e']
            if ov.get('s'): entry['s'] = clamp_s(ov['s'])
            if 'sa' in ov:
                if ov['sa']: entry['sa'] = ov['sa']
                else: entry.pop('sa', None)
        out[ch] = entry

    out_path = os.path.join(ROOT, 'data', f'hanzi-zh-hsk{args.group}.js')
    header = (
        f'// Dữ liệu {len(out)} chữ Hán giản thể mới trong HSK {args.group} (MakeMeAHanzi LGPL + Unihan kVietnamese).\n'
        '// Các trường: lv, py, hv, vi, rad, d, p, s, sa, e, parts.\n'
    )
    body = 'Object.assign(window.HANZI_ZH=window.HANZI_ZH||{},' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ');\n'
    with open(out_path, 'w', encoding='utf-8') as f:
        f.write(header + body)

    print(f'Đã ghi {len(out)}/{len(char_level)} chữ vào {out_path} ({os.path.getsize(out_path) // 1024} KB). Thiếu MMAH: {len(missing_mmah)} {"".join(missing_mmah)}')


if __name__ == '__main__':
    main()
