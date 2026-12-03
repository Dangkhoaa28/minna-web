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
    # 204 chữ giản thể mới ở HSK 2–3
    '且': ('THẢ', 'vả lại, mà còn'),
    '业': ('NGHIỆP', 'nghề nghiệp, bài tập'),
    '丢': ('ĐẦU', 'mất, ném, vứt'),
    '为': ('VI / VỊ', 'làm; vì'),
    '乎': ('HỒ', 'gần như (trong 几乎)'),
    '乐': ('LẠC / NHẠC', 'vui vẻ; âm nhạc'),
    '于': ('Ư', 'ở, tại, về'),
    '从': ('TÙNG', 'từ, theo'),
    '伞': ('TẢN', 'cái ô, dù'),
    '假': ('GIẢ / GIÁ', 'giả; kỳ nghỉ'),
    '其': ('KỲ', 'cái đó, khác'),
    '养': ('DƯỠNG', 'nuôi, dưỡng'),
    '冰': ('BĂNG', 'nước đá, băng'),
    '决': ('QUYẾT', 'quyết định'),
    '净': ('TỊNH', 'sạch sẽ'),
    '准': ('CHUẨN', 'chuẩn bị, chuẩn'),
    '凉': ('LƯƠNG', 'mát mẻ'),
    '凌': ('LĂNG', 'kem (trong 冰激凌)'),
    '刚': ('CƯƠNG', 'vừa mới'),
    '别': ('BIỆT', 'đừng; khác'),
    '刮': ('QUÁT', 'thổi (gió), cạo'),
    '办': ('BIỆN', 'làm, xử lý'),
    '务': ('VỤ', 'phục vụ, công việc'),
    '动': ('ĐỘNG', 'cử động, chuyển động'),
    '勺': ('THƯỢC', 'cái thìa, muỗng'),
    '单': ('ĐƠN', 'đơn giản, danh sách'),
    '卡': ('TẠP', 'thẻ (bài/ngân hàng)'),
    '卫': ('VỆ', 'bảo vệ, vệ sinh'),
    '历': ('LỊCH', 'lịch sử'),
    '又': ('HỰU', 'lại, nữa'),
    '发': ('PHÁT', 'phát, gửi; tóc'),
    '变': ('BIẾN', 'thay đổi, biến hóa'),
    '员': ('VIÊN', 'nhân viên, thành viên'),
    '咖': ('CA', 'cà (trong 咖啡)'),
    '咱': ('TÁN', 'chúng ta, mình'),
    '响': ('HƯỞNG', 'vang, ảnh hưởng'),
    '哭': ('KHỐC', 'khóc'),
    '啊': ('A', 'à, a (trợ từ)'),
    '啡': ('PHÊ', 'phê (trong 咖啡)'),
    '啤': ('TÌ', 'bia (trong 啤酒)'),
    '嘴': ('CHỦY', 'miệng'),
    '园': ('VIÊN', 'vườn, công viên'),
    '图': ('ĐỒ', 'bản đồ, thư viện'),
    '场': ('TRƯỜNG', 'sân, bãi, nơi'),
    '坏': ('HOẠI', 'hỏng, xấu'),
    '坚': ('KIÊN', 'kiên trì, cứng'),
    '处': ('XỨ', 'nơi, chốn'),
    '备': ('BỊ', 'chuẩn bị'),
    '复': ('PHỨC / PHỤC', 'ôn tập, lặp lại'),
    '头': ('ĐẦU', 'cái đầu'),
    '如': ('NHƯ', 'như, nếu như'),
    '姨': ('DÌ', 'dì, cô'),
    '实': ('THỰC', 'thực tế, thật'),
    '宾': ('TÂN', 'khách (trong 宾馆)'),
    '尝': ('THƯỜNG', 'nếm, thử'),
    '层': ('TẰNG', 'tầng, lớp'),
    '已': ('DĨ', 'đã, rồi'),
    '带': ('ĐỚI', 'mang theo, dây'),
    '帮': ('BANG', 'giúp đỡ'),
    '应': ('ƯNG / ỨNG', 'nên, đáp ứng'),
    '张': ('TRƯƠNG', 'tờ, tấm; họ Trương'),
    '怕': ('PHẠ', 'sợ, e rằng'),
    '总': ('TỔNG', 'luôn luôn, tổng'),
    '惯': ('QUÁN', 'quen (trong 习惯)'),
    '愿': ('NGUYỆN', 'bằng lòng, mong muốn'),
    '懂': ('ĐỔNG', 'hiểu'),
    '戏': ('HÍ', 'trò chơi, kịch'),
    '扫': ('TẢO', 'quét'),
    '把': ('BẢ', 'đem, cầm, nắm'),
    '护': ('HỘ', 'bảo vệ, hộ chiếu'),
    '报': ('BÁO', 'báo giấy, báo cáo'),
    '择': ('TRẠCH', 'chọn (trong 选择)'),
    '拿': ('NÃ', 'cầm, lấy'),
    '挺': ('ĐĨNH', 'khá, rất'),
    '换': ('HOÁN', 'đổi, thay'),
    '据': ('CỨ', 'căn cứ, dựa theo'),
    '搬': ('BAN', 'chuyển, dọn, khuân'),
    '收': ('THU', 'thu, nhận'),
    '斤': ('CÂN', 'cân (0.5 kg)'),
    '旁': ('BÀNG', 'bên cạnh'),
    '朵': ('ĐÓA', 'bông; tai (trong 耳朵)'),
    '李': ('LÝ', 'hành lý; quả mận'),
    '极': ('CỰC', 'cực kỳ, vô cùng'),
    '查': ('TRA', 'tra cứu, kiểm tra'),
    '树': ('THỤ', 'cây'),
    '检': ('KIỂM', 'kiểm tra, soát vé'),
    '楚': ('SỞ', 'rõ ràng (trong 清楚)'),
    '楼': ('LÂU', 'tòa nhà, tầng lầu'),
    '步': ('BỘ', 'bước đi, chạy bộ'),
    '每': ('MỖI', 'mỗi, mọi'),
    '汽': ('KHÍ', 'hơi, xe hơi'),
    '渴': ('KHÁT', 'khát nước'),
    '游': ('DU', 'bơi, du lịch'),
    '满': ('MÃN', 'đầy, hài lòng'),
    '澡': ('TẢO', 'tắm rửa'),
    '炼': ('LUYỆN', 'rèn luyện'),
    '烧': ('THIÊU', 'đốt, sốt'),
    '熊': ('HÙNG', 'con gấu'),
    '爬': ('BA', 'leo, bò'),
    '爷': ('GIA', 'ông (trong 爷爷)'),
    '牙': ('NHA', 'răng'),
    '环': ('HOÀN', 'môi trường, vòng'),
    '瓜': ('QUA', 'dưa'),
    '甜': ('ĐIỀM', 'ngọt'),
    '疼': ('ĐÔNG', 'đau'),
    '瘦': ('SẤU', 'gầy'),
    '盘': ('BÀN', 'cái đĩa, khay'),
    '睛': ('TINH', 'con ngươi, mắt'),
    '矮': ('OẢI', 'thấp, lùn'),
    '矿': ('KHOÁNG', 'khoáng sản, nước khoáng'),
    '码': ('MÃ', 'mã số'),
    '离': ('LY', 'cách, rời khỏi'),
    '种': ('CHỦNG', 'loại, giống'),
    '站': ('TRẠM', 'đứng; bến, trạm'),
    '笔': ('BÚT', 'cây bút'),
    '筷': ('KHOÁI', 'đôi đũa'),
    '简': ('GIẢN', 'đơn giản'),
    '篮': ('LAM', 'cái rổ, bóng rổ'),
    '糕': ('CAO', 'bánh ngọt'),
    '累': ('LỤY', 'mệt'),
    '红': ('HỒNG', 'màu đỏ'),
    '级': ('CẤP', 'cấp, lớp'),
    '纸': ('CHỈ', 'giấy'),
    '练': ('LUYỆN', 'luyện tập'),
    '终': ('CHUNG', 'cuối cùng'),
    '绍': ('THIỆU', 'giới thiệu'),
    '经': ('KINH', 'kinh qua, đã từng'),
    '结': ('KẾT', 'kết thúc, kết hôn'),
    '绩': ('TÍCH', 'thành tích'),
    '绿': ('LỤC', 'màu xanh lá'),
    '网': ('VÕNG', 'mạng, lưới'),
    '而': ('NHI', 'mà, và'),
    '聊': ('LIÊU', 'trò chuyện, tán gẫu'),
    '聪': ('THÔNG', 'thông minh'),
    '胖': ('BÀN', 'béo, mập'),
    '脏': ('TẠNG / TANG', 'bẩn; nội tạng'),
    '脚': ('CƯỚC', 'bàn chân'),
    '脸': ('KIỂM', 'khuôn mặt'),
    '腿': ('THOÁI', 'cẳng chân'),
    '舒': ('THƯ', 'thoải mái'),
    '节': ('TIẾT', 'lễ, tiết học'),
    '药': ('DƯỢC', 'thuốc'),
    '蓝': ('LAM', 'màu xanh lam'),
    '蕉': ('TIÊU', 'chuối (trong 香蕉)'),
    '虽': ('TUY', 'tuy, mặc dù'),
    '衫': ('SAM', 'áo sơ mi'),
    '衬': ('SẤN', 'áo lót, áo sơ mi'),
    '裙': ('QUẦN', 'váy'),
    '裤': ('KHỐ', 'quần'),
    '让': ('NHƯỢNG', 'nhường, bảo, để cho'),
    '议': ('NGHỊ', 'bàn bạc, hội nghị'),
    '记': ('KÝ', 'ghi nhớ, ghi chép'),
    '讲': ('GIẢNG', 'giảng, kể, nói'),
    '诉': ('TỐ', 'kể, nói (trong 告诉)'),
    '词': ('TỪ', 'từ ngữ, từ điển'),
    '试': ('THÍ', 'thử, thi'),
    '该': ('CAI', 'nên, phải'),
    '调': ('ĐIỀU', 'điều chỉnh, điều hòa'),
    '赛': ('TÁI', 'thi đấu'),
    '跑': ('BÀO', 'chạy'),
    '跟': ('CÂN', 'cùng, theo, với'),
    '踢': ('THÍCH', 'đá (bóng)'),
    '轻': ('KHINH', 'nhẹ, trẻ'),
    '较': ('GIÁO', 'so sánh, khá'),
    '辆': ('LƯỢNG', 'chiếc (lượng từ xe)'),
    '过': ('QUÁ', 'qua, đã từng'),
    '运': ('VẬN', 'vận động, vận chuyển'),
    '进': ('TIẾN', 'vào, tiến vào'),
    '远': ('VIỄN', 'xa'),
    '迟': ('TRÌ', 'muộn, trễ'),
    '适': ('THÍCH', 'phù hợp, vừa vặn'),
    '选': ('TUYỂN', 'chọn, lựa chọn'),
    '遇': ('NGỘ', 'gặp gỡ'),
    '邮': ('BƯU', 'bưu điện, thư'),
    '邻': ('LÂN', 'hàng xóm, lân cận'),
    '铁': ('THIẾT', 'sắt, tàu điện'),
    '铅': ('DUYÊN', 'chì (bút chì)'),
    '银': ('NGÂN', 'bạc, ngân hàng'),
    '错': ('THÁC', 'sai, nhầm'),
    '锻': ('ĐOÁN', 'rèn luyện'),
    '长': ('TRƯỜNG / TRƯỞNG', 'dài; lớn lên'),
    '门': ('MÔN', 'cửa'),
    '闻': ('VĂN', 'nghe, tin tức'),
    '阳': ('DƯƠNG', 'mặt trời'),
    '阴': ('ÂM', 'trời râm, âm'),
    '阿': ('A', 'a (trong 阿姨)'),
    '附': ('PHỤ', 'gần, lân cận'),
    '难': ('NAN', 'khó'),
    '鞋': ('HÀI', 'giày'),
    '页': ('HIỆP', 'trang sách'),
    '须': ('TU', 'phải, cần phải'),
    '顾': ('CỐ', 'chăm sóc, nhìn'),
    '颜': ('NHAN', 'màu sắc, khuôn mặt'),
    '风': ('PHONG', 'gió'),
    '饮': ('ẨM', 'uống, đồ uống'),
    '饱': ('BÃO', 'no'),
    '饿': ('NGẠ', 'đói'),
    '馆': ('QUÁN', 'quán, nhà hàng, thư viện'),
    '马': ('MÃ', 'con ngựa'),
    '骑': ('KỴ', 'cưỡi, đi xe'),
    '鱼': ('NGƯ', 'con cá'),
    '鲜': ('TIÊN', 'tươi mới'),
    '鸟': ('ĐIỂU', 'con chim'),
    '黑': ('HẮC', 'màu đen'),
}


def median_to_path(points):
    cmds = []
    for i, (x, y) in enumerate(points):
        sx = round(x * 109 / 1024, 1)
        sy = round((900 - y) * 109 / 1024, 1)
        cmds.append(f'{"M" if i == 0 else "L"}{sx},{sy}')
    return ''.join(cmds)


def chars_in(path, var):
    vtxt = open(path, encoding='utf-8').read()
    m = re.search(rf'window\.{var}\s*=\s*\{{(.*)\}};', vtxt, re.S)
    return sorted(set(ch for ch in m.group(1) if '\u4e00' <= ch <= '\u9fff'))


def main():
    c1 = set(chars_in(os.path.join(ROOT, 'data', 'vocab-zh-hsk1.js'), 'RAW_ZH_HSK1'))
    c2 = set(chars_in(os.path.join(ROOT, 'data', 'vocab-zh-hsk2.js'), 'RAW_ZH_HSK2'))
    c3 = set(chars_in(os.path.join(ROOT, 'data', 'vocab-zh-hsk3.js'), 'RAW_ZH_HSK3'))
    char_level = {}
    for ch in c3:
        char_level[ch] = 3
    for ch in c2:
        char_level[ch] = 2
    for ch in c1:
        char_level[ch] = 1
    chars = sorted(char_level)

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
            'lv': char_level[ch],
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
