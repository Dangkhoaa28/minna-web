#!/usr/bin/env python3
"""
Sinh trường `e` ('tuong-hinh' | 'hoi-y' | 'hinh-thanh' | '') và `s` (câu Cách nhớ tiếng Việt)
cho toàn bộ 655 chữ trong data/hanzi-zh.js từ MMAH_ZH + RADICALS + HANZI_ZH + mnemonics-override.json.
"""
import json
import os
import unicodedata

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HANZI_PATH = os.path.join(ROOT, 'data', 'hanzi-zh.js')
MMAH_PATH = os.path.join(ROOT, 'data', 'makemeahanzi-zh.js')
RAD_PATH = os.path.join(ROOT, 'data', 'radicals.js')
OVERRIDE_PATH = os.path.join(os.path.dirname(__file__), 'mnemonics-override.json')

IDS_OPS = set('⿰⿱⿲⿳⿴⿵⿶⿷⿸⿹⿺⿻？')

# Bản dịch tiếng Việt tự nhiên cho 63 chữ tượng hình (ety.type == 'pictographic') trong MMAH_ZH
HINT_VI = {
    '且': 'Bàn thờ đá nhiều tầng đặt đồ lễ.',
    '世': 'Ba chiếc lá mọc trên cành cây, tượng trưng cho một thế hệ nối tiếp.',
    '东': 'Mặt trời (日) đang mọc lên phía sau tán cây (木) ở phương đông.',
    '主': 'Ngọn đèn dầu (王) có ngọn lửa cháy sáng trên đỉnh (丶).',
    '九': 'Cánh tay gập khuỷu.',
    '了': 'Em bé được quấn tã gọn gàng.',
    '亮': 'Ngọn đèn dầu thắp sáng trên cao.',
    '人': 'Hai chân người đang bước đi.',
    '伞': 'Chiếc ô (dù) xòe rộng che mưa nắng.',
    '儿': 'Hình em bé với hai chân bước đi.',
    '元': 'Người (儿) với hai nét nhấn mạnh phần đầu (二) — đứng đầu, ban đầu.',
    '再': 'Hai con cá (冉) cùng mắc trên một dây câu (一) — lặp lại lần nữa.',
    '几': 'Chiếc bàn nhỏ thấp.',
    '北': 'Hai người ngồi quay lưng vào nhau (mượn âm chỉ phương bắc).',
    '南': 'Chiếc chuông nhạc cổ (mượn âm chỉ phương nam).',
    '又': 'Bàn tay phải, gợi ý làm thêm lần nữa.',
    '口': 'Cái miệng đang mở ra.',
    '女': 'Người phụ nữ ngồi nghiêng, hai tay đan trước ngực.',
    '子': 'Em bé quấn tã, hai tay dang ra.',
    '少': 'Vài hạt cát nhỏ li ti (小 gợi âm và nghĩa ít).',
    '山': 'Ba đỉnh núi nhô lên trùng điệp.',
    '工': 'Chiếc thước thợ / dụng cụ lao động.',
    '左': 'Bàn tay trái đang cầm dụng cụ (工).',
    '己': 'Sợi chỉ dệt trên khung cửi, uốn lượn rõ ràng.',
    '干': 'Cái khiên hoặc chày gỗ.',
    '平': 'Cái cân đòn thăng bằng hai bên.',
    '心': 'Quả tim với các ngăn và mạch máu.',
    '手': 'Bàn tay xòe năm ngón.',
    '文': 'Hình xăm hoa văn trên ngực, gợi chữ viết và văn chương.',
    '日': 'Vòng tròn mặt trời có chấm sáng ở giữa.',
    '月': 'Vầng trăng lưỡi liềm.',
    '水': 'Dòng sông chảy uốn lượn giữa hai bờ.',
    '火': 'Ngọn lửa bùng cháy bốc lên cao.',
    '片': 'Một nửa thân cây chẻ dọc thành mảnh ván.',
    '牛': 'Đầu con bò với cặp sừng cong vút.',
    '瓜': 'Dây leo có quả dưa lớn thõng xuống ở gốc.',
    '目': 'Con mắt đặt nằm ngang (xưa) dựng dọc thành chữ.',
    '离': 'Con vật đứng thẳng với cái đầu đội mũ (亠).',
    '米': 'Những hạt gạo trắng vương xung quanh thân lúa.',
    '网': 'Tấm lưới đan mắt cáo dùng bắt cá.',
    '羊': 'Đầu con dê/cừu với cặp sừng cong.',
    '羽': 'Hai chiếc lông vũ xếp cạnh nhau như đôi cánh.',
    '老': 'Người già tóc dài chống gậy đi.',
    '耳': 'Vành tai người nhìn nghiêng.',
    '肉': 'Miếng thịt có sườn bên trong.',
    '能': 'Hình con gấu mạnh mẽ với đầu (厶), thân (⺼) và móng vuốt (匕).',
    '自': 'Cái mũi — người xưa chỉ vào mũi mình khi nói "tự mình".',
    '衣': 'Chiếc áo dài có cổ và vạt xòe hai bên.',
    '西': 'Con chim bay về tổ lúc mặt trời lặn ở phương tây.',
    '角': 'Chiếc sừng thú nhọn cong.',
    '足': 'Đầu gối (口) phía trên bàn chân đang bước.',
    '身': 'Dáng người phụ nữ mang thai nhìn nghiêng.',
    '车': 'Chiếc xe hai bánh nhìn từ trên xuống (dạng giản thể của 車).',
    '门': 'Hai cánh cửa mở rộng.',
    '雨': 'Những giọt mưa rơi xuống từ đám mây trên trời.',
    '面': 'Khuôn mặt người nhìn thẳng.',
    '页': 'Cái đầu người — sau mở rộng thành trang sách.',
    '飞': 'Con chim đang dang rộng đôi cánh bay lên.',
    '马': 'Con ngựa đang phi nước đại sang trái (dạng giản thể của 馬).',
    '高': 'Tòa lầu cao nhiều tầng có mái nhọn.',
    '鱼': 'Con cá bơi ngược lên: đầu nhọn, thân có vảy, đuôi xòe.',
    '鸟': 'Con chim đậu trên cành với mỏ, mắt và đuôi (dạng giản thể của 烏).',
    '黄': 'Miếng ngọc bội màu vàng đeo bên hông.',
}

# Nghĩa tiếng Việt cho các thành phần phụ hay gặp trong MMAH_ZH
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
    '止': 'dừng lại', '歹': 'xấu/tàn', '殳': 'gậy', '母': 'mẹ', '比': 'so sánh',
    '毛': 'lông', '气': 'khí/hơi', '爪': 'móng vuốt', '爫': 'bàn tay',
    '父': 'cha', '片': 'mảnh', '牙': 'răng', '牛': 'trâu bò', '瓜': 'dưa',
    '瓦': 'ngói', '甘': 'ngọt', '生': 'sinh sống', '用': 'dùng', '田': 'ruộng',
    '疒': 'bệnh tật', '白': 'trắng', '皿': 'bát đĩa', '目': 'mắt', '矢': 'mũi tên',
    '石': 'đá', '禾': 'lúa', '穴': 'hang', '立': 'đứng', '米': 'gạo',
    '网': 'lưới', '羊': 'dê/cừu', '羽': 'lông vũ', '老': 'già', '耂': 'già',
    '而': 'râu/mà', '耳': 'tai', '肉': 'thịt', '自': 'tự mình/mũi', '舌': 'lưỡi',
    '舟': 'thuyền', '色': 'màu sắc', '虫': 'côn trùng', '行': 'đi', '衣': 'áo',
    '西': 'tây', '覀': 'che đậy', '角': 'sừng/góc', '言': 'lời nói', '走': 'chạy/đi',
    '足': 'chân', '身': 'thân thể', '酉': 'bình rượu', '里': 'làng/trong',
    '青': 'xanh', '非': 'không/sai', '面': 'mặt', '革': 'da thuộc', '音': 'âm thanh',
    '香': 'thơm', '高': 'cao', '黄': 'vàng', '黑': 'đen', '云': 'mây/nói',
    '旦': 'bình minh', '令': 'mệnh lệnh', '争': 'tranh giành', '隹': 'chim đuôi ngắn',
    '京': 'kinh đô', '昔': 'ngày xưa', '故': 'cố/xảy ra', '建': 'xây dựng',
    '象': 'voi/hình tượng', '至': 'đến nơi', '占': 'chiếm/bói', '良': 'tốt lành',
    '艮': 'cứng/dừng', '咸': 'tất cả/mặn', '原': 'nguyên gốc', '曼': 'dài rộng',
    '相': 'xem xét/cùng', '叚': 'giả/mượn', '尔': 'người đó', '乍': 'thoạt đầu',
    '更': 'thay đổi/hơn', '冉': 'từ từ', '与': 'cho/cùng', '夬': 'quyết đoán',
    '亥': 'giờ Hợi', '另': 'khác', '乞': 'xin', '巴': 'bám/mong', '尼': 'gần/ni cô',
    '昌': 'sáng sủa', '阿': 'gò đất', '卑': 'thấp', '畏': 'sợ', '曷': 'sao/nào',
    '觜': 'mỏ chim', '各': 'mỗi/đến', '豕': 'con lợn', '谷': 'thung lũng',
    '兵': 'binh lính', '帀': 'quay vòng', '邦': 'nước', '隶': 'nô lệ/thuộc',
    '刍': 'cỏ khô', '圣': 'thánh', '贯': 'xuyên suốt', '景': 'cảnh đẹp',
    '亡': 'mất/trốn', '甫': 'vườn/bắt đầu', '台': 'đài/nâng', '未': 'chưa',
    '昏': 'hoàng hôn', '夷': 'bằng phẳng', '乃': 'bèn', '成': 'thành công',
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


def strip_tone(py):
    nfd = unicodedata.normalize('NFD', py.lower().strip())
    return ''.join(c for c in nfd if unicodedata.category(c) != 'Mn').replace('ü', 'v')


def main():
    hanzi = load_json_after(HANZI_PATH, 'window.HANZI_ZH=')
    mmah = load_json_after(MMAH_PATH, 'window.MMAH_ZH=')
    radicals = load_json_after(RAD_PATH, 'window.RADICALS=')
    override = json.load(open(OVERRIDE_PATH, encoding='utf-8')) if os.path.exists(OVERRIDE_PATH) else {}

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
        seen = set()
        for c in dec or '':
            if c in IDS_OPS or c == ch or c in seen:
                continue
            m = comp_meaning(c)
            if m:
                seen.add(c)
                parts.append((c, m))
        return parts

    counts = {'tuong-hinh': 0, 'hoi-y': 0, 'hinh-thanh': 0, '': 0}

    for ch, d in hanzi.items():
        if ch in override:
            ov = override[ch]
            if 'vi' in ov and ov['vi']:
                d['vi'] = ov['vi']
            if 'e' in ov:
                d['e'] = ov['e']
            if 's' in ov and ov['s']:
                d['s'] = ov['s']
                counts[d['e']] = counts.get(d['e'], 0) + 1
                continue

        m = mmah.get(ch, {})
        ety = m.get('ety') or {}
        etype = ety.get('type')
        dec = m.get('dec') or d.get('d') or ''
        parts = extract_parts(ch, dec)
        vi = short_vi(d['vi'])
        py = d['py'].split(',')[0].strip()

        if etype == 'pictographic':
            e = 'tuong-hinh'
            s = HINT_VI.get(ch) or f'Chữ tượng hình vẽ lại hình ảnh “{vi}”.'
        elif etype == 'pictophonetic':
            e = 'hinh-thanh'
            sem = ety.get('semantic') or d.get('rad') or ''
            pho = ety.get('phonetic') or ''
            sem_vi = comp_meaning(sem) or (rad_vi.get(d.get('rad', ''), ''))
            pho_py = (mmah.get(pho, {}).get('py') or [''])[0]
            if sem and pho and sem_vi and pho_py:
                near = ', âm gần' if strip_tone(pho_py) != strip_tone(py) else ''
                s = f'Bộ {sem} ({sem_vi}) gợi nghĩa + {pho} ({pho_py}{near}) gợi âm đọc “{py}”.'
            elif sem and sem_vi:
                s = f'Bộ {sem} ({sem_vi}) gợi nghĩa “{vi}”, phần còn lại gợi âm đọc “{py}”.'
            elif parts:
                p_str = ' + '.join(f'{c} ({v})' for c, v in parts[:2])
                s = f'Kết hợp {p_str} để tạo âm “{py}” và nghĩa “{vi}”.'
            else:
                s = f'Một phần gợi nghĩa “{vi}”, phần còn lại gợi âm đọc “{py}”.'
        elif etype == 'ideographic':
            e = 'hoi-y'
            if len(parts) >= 2:
                p_str = ' và '.join(f'{c} ({v})' for c, v in parts[:3])
                s = f'Kết hợp {p_str} gợi nên ý nghĩa “{vi}”.'
            elif len(parts) == 1:
                c, v = parts[0]
                s = f'Từ hình ảnh {c} ({v}) mở rộng thành nghĩa “{vi}”.'
            else:
                r_vi = comp_meaning(d.get('rad', ''))
                s = f'Thuộc bộ {d.get("rad", "")} ({r_vi}), biểu thị ý “{vi}”.' if r_vi else f'Chữ biểu ý mang nghĩa “{vi}”.'
        else:
            # 79 chữ không có ety trong MakeMeAHanzi: không gán nhãn hoi-y
            e = ''
            if len(parts) >= 2:
                p_str = ' + '.join(f'{c} ({v})' for c, v in parts[:3])
                s = f'Ghép từ {p_str} để nhớ nghĩa “{vi}”.'
            elif len(parts) == 1:
                c, v = parts[0]
                s = f'Có thành phần {c} ({v}), nhớ nghĩa “{vi}”.'
            else:
                r_vi = comp_meaning(d.get('rad', ''))
                s = f'Thuộc bộ {d.get("rad", "")} ({r_vi}), nhớ nghĩa “{vi}”.' if r_vi else f'Chữ đơn cần nhớ trực tiếp: “{vi}”.'

        d['e'] = e
        d['s'] = s
        counts[e] += 1

    header = (
        '// Dữ liệu 655 chữ Hán giản thể trong HSK 1–3 (nét viết MakeMeAHanzi, giấy phép vendor/makemeahanzi-LICENSE.txt).\n'
        '// Các trường: lv (cấp HSK), py (pinyin), hv (Hán Việt), vi (nghĩa), rad (bộ thủ), d (cấu tạo), p (nét SVG), s (cách nhớ), e (loại cấu tạo).\n'
    )
    with open(HANZI_PATH, 'w', encoding='utf-8') as f:
        f.write(header + 'window.HANZI_ZH=' + json.dumps(hanzi, ensure_ascii=False, separators=(',', ':')) + ';\n')

    print('Tổng:', len(hanzi), counts)


if __name__ == '__main__':
    main()
