#!/usr/bin/env python3
"""
Sinh trường `e` (loại cấu tạo: tuong-hinh | hoi-y | hinh-thanh) và `s` (câu Cách nhớ tiếng Việt)
cho toàn bộ 655 chữ trong data/hanzi-zh.js từ MMAH_ZH + RADICALS + HANZI_ZH.
"""
import json
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HANZI_PATH = os.path.join(ROOT, 'data', 'hanzi-zh.js')
MMAH_PATH = os.path.join(ROOT, 'data', 'makemeahanzi-zh.js')
RAD_PATH = os.path.join(ROOT, 'data', 'radicals.js')

IDS_OPS = set('⿰⿱⿲⿳⿴⿵⿶⿷⿸⿹⿺⿻？')

# Nghĩa tiếng Việt cho các thành phần phụ hay gặp trong MMAH_ZH (part: 1)
COMP_VI = {
    '亻': 'người', '氵': 'nước', '忄': 'tâm/lòng', '扌': 'tay', '艹': 'cỏ cây',
    '讠': 'lời nói', '钅': 'kim loại', '饣': 'ăn uống', '纟': 'sợi tơ',
    '辶': 'bước đi', '阝': 'gò đất/vùng', '犭': 'loài thú', '灬': 'lửa',
    '王': 'ngọc', '⺮': 'tre', '⺼': 'thịt/cơ thể', '衤': 'áo', '礻': 'lễ/thần',
    '刂': 'dao', '攵': 'đánh nhẹ', '冫': 'băng giá', '冖': 'mái che',
    '宀': 'mái nhà', '广': 'mái hiên', '厂': 'vách đá', '尸': 'thân người/mái',
    '彳': 'bước chân', '廴': 'bước dài', '门': 'cửa', '马': 'ngựa',
    '车': 'xe', '见': 'nhìn', '贝': 'tiền/vỏ sò', '鸟': 'chim', '鱼': 'cá',
    '页': 'đầu/trang', '风': 'gió', '长': 'dài', '欠': 'há miệng/thiếu',
    '戈': 'cây giáo', '斤': 'cái rìu', '斗': 'cái đấu', '方': 'phương hướng',
    '欠': 'thiếu/ngáp', '止': 'dừng lại', '歹': 'xấu/tàn', '殳': 'gậy',
    '母': 'mẹ', '比': 'so sánh', '毛': 'lông', '气': 'khí/hơi', '爪': 'móng vuốt',
    '爫': 'bàn tay', '父': 'cha', '片': 'mảnh', '牙': 'răng', '牛': 'trâu bò',
    '瓜': 'dưa', '瓦': 'ngói', '甘': 'ngọt', '生': 'sinh sống', '用': 'dùng',
    '田': 'ruộng', '疒': 'bệnh tật', '白': 'trắng', '皿': 'bát đĩa', '目': 'mắt',
    '矢': 'mũi tên', '石': 'đá', '禾': 'lúa', '穴': 'hang', '立': 'đứng',
    '米': 'gạo', '网': 'lưới', '羊': 'dê/cừu', '羽': 'lông vũ', '老': 'già',
    '耂': 'già', '而': 'râu/mà', '耳': 'tai', '肉': 'thịt', '自': 'tự mình/mũi',
    '舌': 'lưỡi', '舟': 'thuyền', '色': 'màu sắc', '虫': 'côn trùng', '行': 'đi',
    '衣': 'áo', '西': 'tây', '覀': 'che đậy', '角': 'sừng/góc', '言': 'lời nói',
    '走': 'chạy/đi', '足': 'chân', '身': 'thân thể', '酉': 'bình rượu', '里': 'làng/trong',
    '青': 'xanh', '非': 'không/sai', '面': 'mặt', '革': 'da thuộc', '音': 'âm thanh',
    '香': 'thơm', '高': 'cao', '黄': 'vàng', '黑': 'đen',
    '云': 'mây/nói', '旦': 'bình minh', '令': 'mệnh lệnh', '争': 'tranh giành',
    '隹': 'chim đuôi ngắn', '京': 'kinh đô', '昔': 'ngày xưa', '故': 'cố/xảy ra',
    '建': 'xây dựng', '象': 'voi/hình tượng', '至': 'đến nơi', '占': 'chiếm/bói',
    '良': 'tốt lành', '艮': 'cứng/dừng', '咸': 'tất cả/mặn', '原': 'nguyên gốc',
    '曼': 'dài rộng', '相': 'xem xét/cùng', '叚': 'giả/mượn', '尔': 'người đó',
    '乍': 'thoạt đầu', '更': 'thay đổi/hơn', '冉': 'từ từ', '与': 'cho/cùng',
    '夬': 'quyết đoán', '亥': 'giờ Hợi', '另': 'khác', '乞': 'xin', '巴': 'bám/mong',
    '尼': 'gần/ni cô', '昌': 'sáng sủa', '阿': 'gò đất', '卑': 'thấp', '畏': 'sợ',
    '曷': 'sao/nào', '觜': 'mỏ chim', '各': 'mỗi/đến', '豕': 'con lợn', '谷': 'thung lũng',
    '兵': 'binh lính', '帀': 'quay vòng', '邦': 'nước', '隶': 'nô lệ/thuộc',
    '刍': 'cỏ khô', '圣': 'thánh', '贯': 'xuyên suốt', '景': 'cảnh đẹp',
    '亡': 'mất/trốn', '甫': 'vườn/bắt đầu', '台': 'đài/nâng', '未': 'chưa',
    '昏': 'hoàng hôn', '夷': 'bằng phẳng', '乃': 'bèn/vú', '成': 'thành công',
    '竟': 'rốt cuộc', '少': 'ít', '壴': 'trống', '凡': 'tất cả', '亼': 'họp lại',
    '井': 'giếng', '丰': 'tươi tốt', '予': 'trao cho', '矛': 'cây mâu',
}


def load_json_after(path, marker):
    txt = open(path, encoding='utf-8').read()
    for line in txt.splitlines():
        if marker in line:
            raw = line.split(marker, 1)[1].strip()
            if raw.endswith(';'):
                raw = raw[:-1]
            return json.loads(raw)
    raise ValueError(f'Không tìm thấy {marker} trong {path}')


def short_vi(text):
    return text.split(';')[0].split(',')[0].strip()


def main():
    hanzi = load_json_after(HANZI_PATH, 'window.HANZI_ZH=')
    mmah = load_json_after(MMAH_PATH, 'window.MMAH_ZH=')
    radicals = load_json_after(RAD_PATH, 'window.RADICALS=')

    rad_vi = {}
    for r in radicals:
        rad_vi[r['c']] = short_vi(r['vi'])
        for v in (r.get('v') or '').split():
            if v:
                rad_vi[v] = short_vi(r['vi'])

    def comp_meaning(ch):
        if ch in COMP_VI:
            return COMP_VI[ch]
        if ch in hanzi:
            return short_vi(hanzi[ch]['vi'])
        if ch in rad_vi:
            return rad_vi[ch]
        return ''

    def extract_parts(ch, dec):
        parts = []
        for c in dec or '':
            if c in IDS_OPS or c == ch or c in parts:
                continue
            m = comp_meaning(c)
            if m:
                parts.append((c, m))
        return parts

    counts = {'tuong-hinh': 0, 'hoi-y': 0, 'hinh-thanh': 0}

    for ch, d in hanzi.items():
        m = mmah.get(ch, {})
        ety = m.get('ety') or {}
        etype = ety.get('type')
        dec = m.get('dec') or d.get('d') or ''
        parts = extract_parts(ch, dec)
        vi = short_vi(d['vi'])
        py = d['py'].split(',')[0].strip()

        if etype == 'pictographic':
            e = 'tuong-hinh'
            if parts:
                p_str = ' + '.join(f'{c} ({v})' for c, v in parts[:2])
                s = f'Tượng hình: nét vẽ mô phỏng hình dáng gắn với ý “{vi}” (qua {p_str}).'
            else:
                s = f'Tượng hình: nét chữ mô phỏng trực tiếp hình ảnh gợi lên ý “{vi}”.'
        elif etype == 'pictophonetic':
            e = 'hinh-thanh'
            sem = ety.get('semantic') or d.get('rad') or ''
            pho = ety.get('phonetic') or ''
            sem_vi = comp_meaning(sem) or (rad_vi.get(d.get('rad', ''), ''))
            pho_py = (mmah.get(pho, {}).get('py') or [''])[0]
            if sem and pho and sem_vi and pho_py:
                s = f'Hình thanh: bộ {sem} ({sem_vi}) gợi nghĩa + {pho} ({pho_py}) gợi âm đọc “{py}”.'
            elif sem and sem_vi:
                s = f'Hình thanh: bộ {sem} ({sem_vi}) chỉ ý nghĩa “{vi}”, phần còn lại gợi âm đọc “{py}”.'
            elif parts:
                p_str = ' + '.join(f'{c} ({v})' for c, v in parts[:2])
                s = f'Hình thanh: kết hợp {p_str} để tạo âm đọc “{py}” và nghĩa “{vi}”.'
            else:
                s = f'Hình thanh: một phần gợi nghĩa “{vi}”, một phần gợi âm đọc “{py}”.'
        else:
            if len(parts) >= 2:
                e = 'hoi-y'
                p_str = ' + '.join(f'{c} ({v})' for c, v in parts[:3])
                s = f'Hội ý: {p_str} → gợi ý nghĩa “{vi}”.'
            elif len(parts) == 1:
                e = 'hoi-y'
                c, v = parts[0]
                s = f'Hội ý: kết hợp từ {c} ({v}) mở rộng thành nghĩa “{vi}”.'
            else:
                e = 'tuong-hinh'
                r_vi = comp_meaning(d.get('rad', ''))
                if r_vi:
                    s = f'Tượng hình: chữ thuộc bộ {d["rad"]} ({r_vi}), mang nghĩa “{vi}”.'
                else:
                    s = f'Tượng hình: chữ đơn mang nghĩa “{vi}”.'

        d['e'] = e
        d['s'] = s
        counts[e] += 1

    header = (
        '// Dữ liệu 655 chữ Hán giản thể trong HSK 1–3 (nét viết MakeMeAHanzi, giấy phép vendor/makemeahanzi-LICENSE.txt).\n'
        '// hv = âm Hán Việt, vi = nghĩa, py = pinyin, rad = bộ thủ, lv = cấp HSK, p = nét vẽ, d = cấu tạo, e = loại cấu tạo, s = cách nhớ.\n'
    )
    body = 'window.HANZI_ZH=' + json.dumps(hanzi, ensure_ascii=False, separators=(',', ':')) + ';\n'
    with open(HANZI_PATH, 'w', encoding='utf-8') as f:
        f.write(header + body)

    print(f'Đã cập nhật e và s cho {len(hanzi)} chữ:', counts)


if __name__ == '__main__':
    main()
