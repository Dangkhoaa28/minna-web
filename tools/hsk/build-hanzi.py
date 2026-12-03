#!/usr/bin/env python3
"""
Sinh data/hanzi-zh.js cho 248 chữ Hán giản thể xuất hiện trong từ vựng HSK 1.
Nguồn nét viết & bộ thủ: MakeMeAHanzi (skishore/makemeahanzi, Arphic/LGPL).
Âm Hán Việt & nghĩa: kế thừa từ data/kanji.js (150 chữ trùng) + bổ sung 98 chữ giản thể.
"""
import json
import os
import re

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SCRATCH = r'C:\Users\HP\.gemini\antigravity\brain\1085a93d-277f-4096-b8e1-cbea75b52a8b\scratch'
OUT_PATH = os.path.join(ROOT, 'data', 'hanzi-zh.js')

# 98 chữ giản thể chưa có trong data/kanji.js: (Hán Việt, nghĩa tiếng Việt)
EXTRA_HV_VI = {
    '东': ('ĐÔNG', 'phương đông'),
    '两': ('LƯỠNG', 'hai, cả hai'),
    '个': ('CÁ', 'cái, chiếc (lượng từ)'),
    '么': ('MA / YÊU', 'gì, sao (trong 什么, 怎么)'),
    '也': ('DÃ', 'cũng'),
    '习': ('TẬP', 'học tập, luyện tập'),
    '书': ('THƯ', 'sách, thư'),
    '买': ('MÃI', 'mua'),
    '些': ('TA', 'một vài, những'),
    '亮': ('LƯỢNG', 'sáng, đẹp'),
    '什': ('THẬP', 'gì (trong 什么)'),
    '们': ('MÔN', 'các, bọn (số nhiều)'),
    '你': ('NỄ', 'bạn, anh, chị'),
    '做': ('TỐ', 'làm, nấu'),
    '儿': ('NHI', 'con, trẻ nhỏ; đuôi cuốn lưỡi'),
    '关': ('QUAN', 'đóng; liên quan'),
    '兴': ('HỨNG', 'hứng thú, vui'),
    '几': ('KỶ', 'mấy, vài'),
    '卖': ('MẠI', 'bán'),
    '吃': ('NGẬT', 'ăn'),
    '后': ('HẬU', 'sau, phía sau'),
    '吗': ('MA', 'không (trợ từ nghi vấn)'),
    '吧': ('BA', 'nhé, nhỉ (trợ từ ngữ khí)'),
    '听': ('THÍNH', 'nghe'),
    '呢': ('NI', 'nhỉ, thế (trợ từ)'),
    '哥': ('CA', 'anh trai'),
    '哪': ('NA', 'nào, đâu'),
    '唱': ('XƯỚNG', 'hát'),
    '喂': ('ỦY', 'a lô; cho ăn'),
    '喝': ('HÁT', 'uống'),
    '坐': ('TỌA', 'ngồi'),
    '块': ('KHOÁI', 'miếng, cục; đồng (tiền)'),
    '奶': ('NÃI', 'sữa; bà'),
    '她': ('THA', 'cô ấy, chị ấy'),
    '妈': ('MỤ / MA', 'mẹ'),
    '姐': ('TỶ', 'chị gái'),
    '孩': ('HÀI', 'trẻ con, con'),
    '它': ('THA', 'nó (đồ vật, con vật)'),
    '宜': ('NGHI', 'thích hợp (trong 便宜: rẻ)'),
    '对': ('ĐỐI', 'đúng; đối với'),
    '岁': ('TUẾ', 'tuổi'),
    '师': ('SƯ', 'thầy, sư phụ'),
    '开': ('KHAI', 'mở, lái (xe)'),
    '很': ('NGẬN', 'rất'),
    '怎': ('CHẨM', 'thế nào, làm sao'),
    '您': ('NẪM', 'ngài, ông, bà (kính trọng)'),
    '找': ('TRẢO', 'tìm, trả lại tiền thừa'),
    '时': ('THÌ', 'thời gian, giờ'),
    '晚': ('VÃN', 'tối, muộn'),
    '朋': ('BẰNG', 'bạn bè'),
    '样': ('DẠNG', 'kiểu, dáng, thế'),
    '桌': ('TRÁC', 'cái bàn'),
    '欢': ('HOAN', 'vui mừng, thích'),
    '气': ('KHÍ', 'hơi, khí; thời tiết'),
    '汉': ('HÁN', 'chữ Hán, tiếng Hán'),
    '没': ('MỘT', 'không có, chưa'),
    '漂': ('PHIẾU', 'đẹp (trong 漂亮); trôi'),
    '热': ('NHIỆT', 'nóng'),
    '爱': ('ÁI', 'yêu, thích'),
    '爸': ('BA', 'bố, ba'),
    '牛': ('NGƯU', 'con bò'),
    '狗': ('CẨU', 'con chó'),
    '猫': ('MIÊU', 'con mèo'),
    '玩': ('NGOẠN', 'chơi'),
    '现': ('HIỆN', 'hiện tại, bây giờ'),
    '班': ('BAN', 'lớp, ca làm việc'),
    '电': ('ĐIỆN', 'điện'),
    '租': ('TÔ', 'thuê'),
    '穿': ('XUYÊN', 'mặc, đi (giày)'),
    '给': ('CẤP', 'cho, đưa cho'),
    '脑': ('NÃO', 'óc, não'),
    '苹': ('BÌNH', 'táo (trong 苹果)'),
    '菜': ('THÁI', 'rau, món ăn'),
    '蛋': ('ĐẢN', 'trứng'),
    '衣': ('Y', 'áo, quần áo'),
    '见': ('KIẾN', 'thấy, gặp'),
    '视': ('THỊ', 'nhìn, xem (trong 电视)'),
    '觉': ('GIÁC', 'cảm thấy; ngủ'),
    '认': ('NHẬN', 'nhận, quen (trong 认识)'),
    '识': ('THỨC', 'biết (trong 认识)'),
    '话': ('THOẠI', 'lời nói, tiếng nói'),
    '语': ('NGỮ', 'ngôn ngữ, tiếng'),
    '说': ('THUYẾT', 'nói'),
    '请': ('THỈNH', 'mời, xin'),
    '读': ('ĐỘC', 'đọc'),
    '课': ('KHÓA', 'bài học, tiết học'),
    '谁': ('THÙY', 'ai'),
    '谢': ('TẠ', 'cảm ơn'),
    '贵': ('QUÝ', 'đắt, quý'),
    '车': ('XA', 'xe'),
    '边': ('BIÊN', 'bên, phía, cạnh'),
    '还': ('HOÀN / HÀI', 'vẫn, còn; trả lại'),
    '这': ('GIÁ', 'này, đây'),
    '那': ('NA', 'kia, đó'),
    '钟': ('CHUNG', 'chuông, đồng hồ'),
    '钱': ('TIỀN', 'tiền'),
    '问': ('VẤN', 'hỏi'),
    '间': ('GIAN', 'khoảng, gian, phòng'),
    '院': ('VIỆN', 'viện, sân'),
    '零': ('LINH', 'số không (0)'),
    '非': ('PHI', 'rất, không (trong 非常)'),
    '面': ('DIỆN', 'mặt; mì'),
    '题': ('ĐỀ', 'đề bài, vấn đề'),
    '飞': ('PHI', 'bay'),
    '饭': ('PHẠN', 'cơm, bữa ăn'),
    '饺': ('GIẢO', 'sủi cảo (trong 饺子)'),
    '鸡': ('KÊ', 'con gà'),
}


def median_to_path(points):
    cmds = []
    for i, (x, y) in enumerate(points):
        sx = round(x * 109 / 1024, 1)
        sy = round((900 - y) * 109 / 1024, 1)
        cmds.append(f'{"M" if i == 0 else "L"}{sx},{sy}')
    return ''.join(cmds)


def main():
    vtxt = open(os.path.join(ROOT, 'data', 'vocab-zh-hsk1.js'), encoding='utf-8').read()
    m = re.search(r'window\.RAW_ZH_HSK1\s*=\s*\{(.*)\};', vtxt, re.S)
    chars = sorted(set(ch for ch in m.group(1) if '\u4e00' <= ch <= '\u9fff'))

    kline = open(os.path.join(ROOT, 'data', 'kanji.js'), encoding='utf-8').read().splitlines()[1]
    kjson = json.loads(kline.split('window.KANJI=', 1)[1].rstrip(';'))

    gfx = {}
    for line in open(os.path.join(SCRATCH, 'mmah_graphics.txt'), encoding='utf-8'):
        obj = json.loads(line)
        if obj['character'] in chars:
            gfx[obj['character']] = obj

    dic = {}
    for line in open(os.path.join(SCRATCH, 'mmah_dictionary.txt'), encoding='utf-8'):
        obj = json.loads(line)
        if obj['character'] in chars:
            dic[obj['character']] = obj

    out = {}
    for ch in chars:
        d = dic[ch]
        g = gfx[ch]
        if ch in EXTRA_HV_VI:
            hv, vi = EXTRA_HV_VI[ch]
        elif ch in kjson:
            hv = kjson[ch]['hv']
            vi = kjson[ch]['vi']
        else:
            raise KeyError(f'Thiếu Hán Việt cho chữ: {ch}')

        py = ', '.join(d.get('pinyin') or [])
        rad = d.get('radical') or ''
        decomp = d.get('decomposition') or ''
        paths = [median_to_path(med) for med in g['medians']]
        out[ch] = {
            'hv': hv,
            'vi': vi,
            'py': py,
            'rad': rad,
            'lv': 1,
            'p': paths,
        }
        if decomp and decomp != '？':
            out[ch]['d'] = decomp

    header = (
        '// Dữ liệu 248 chữ Hán giản thể trong HSK 1 (từ MakeMeAHanzi, giấy phép vendor/makemeahanzi-LICENSE.txt).\n'
        '// hv = âm Hán Việt, vi = nghĩa, py = pinyin, rad = bộ thủ, lv = cấp HSK, p = nét vẽ (0..109), d = cấu tạo.\n'
    )
    body = 'window.HANZI_ZH=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
    with open(OUT_PATH, 'w', encoding='utf-8') as f:
        f.write(header + body)

    print(f'Đã ghi {len(out)} chữ vào {OUT_PATH} ({os.path.getsize(OUT_PATH) // 1024} KB).')


if __name__ == '__main__':
    main()
