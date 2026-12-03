#!/usr/bin/env python3
"""
Sinh data/vocab-zh-hsk2.js từ danh sách 200 từ HSK 2 (đại cương 2025, qua becky82/mteh)
và bảng pinyin ivankra/hsk30.
Chạy: python tools/hsk/build-hsk2.py
"""
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT_PATH = os.path.join(ROOT, 'data', 'vocab-zh-hsk2.js')

# 2 từ thiếu trong ivankra/hsk30.csv -> điền tay
MANUAL_PINYIN = {
    '面': 'miàn',
    '有时（候）': 'yǒushíhou',
}

LESSON_TITLES = {
    2001: 'Bài 1 · 九月去北京旅游最好',
    2002: 'Bài 2 · 我每天六点起床',
    2003: 'Bài 3 · 左边那个红色的是我的',
    2004: 'Bài 4 · 这个工作是他帮我介绍的',
    2005: 'Bài 5 · 就买这件吧',
    2006: 'Bài 6 · 你怎么不吃了',
    2007: 'Bài 7 · 你家离公司远吗',
    2008: 'Bài 8 · 让我想想再告诉你',
    2009: 'Bài 9 · 题太多，我没做完',
    2010: 'Bài 10 · 别找了，手机在桌子上呢',
    2011: 'Bài 11 · 他比我大三岁',
    2012: 'Bài 12 · 你穿得太少了',
    2013: 'Bài 13 · 门开着呢',
    2014: 'Bài 14 · 你看过那个电影吗',
    2015: 'Bài 15 · 新年就要到了',
    2016: 'HSK 2 bổ sung 1 · Bổ ngữ xu hướng',
    2017: 'HSK 2 bổ sung 2 · Gia đình, học tập & đồ vật',
    2018: 'HSK 2 bổ sung 3 · Ăn uống, đi lại & nơi chốn',
    2019: 'HSK 2 bổ sung 4 · Động từ, tính từ & liên từ',
}

ENTRIES = [
    # Bài 1 · 九月去北京旅游最好 (2001)
    ('旅游', 'lǚyóu', 'du lịch', 2001),
    ('最', 'zuì', 'nhất', 2001),
    ('为什么', 'wèi shénme', 'tại sao', 2001),
    ('也', 'yě', 'cũng', 2001) if False else ('因为', 'yīnwèi', 'bởi vì', 2001),
    ('所以', 'suǒyǐ', 'cho nên, vì vậy', 2001),
    ('运动', 'yùndòng', 'thể thao, vận động', 2001),
    ('踢', 'tī', 'đá (bóng)', 2001),
    ('足球', 'zúqiú', 'bóng đá', 2001),
    ('一起', 'yīqǐ', 'cùng nhau', 2001),
    ('眼睛', 'yǎnjing', 'mắt', 2001),

    # Bài 2 · 我每天六点起床 (2002)
    ('每', 'měi', 'mỗi', 2002),
    ('跑', 'pǎo', 'chạy', 2002),
    ('跑步', 'pǎobù', 'chạy bộ', 2002),
    ('生病', 'shēngbìng', 'bị ốm', 2002) if False else ('身体', 'shēntǐ', 'cơ thể, sức khỏe', 2002),
    ('药', 'yào', 'thuốc', 2002),
    ('高', 'gāo', 'cao', 2002),
    ('知道', 'zhīdào', 'biết', 2002) if False else ('休息', 'xiūxi', 'nghỉ ngơi', 2002) if False else ('等', 'děng', 'đợi, chờ', 2002),
    ('出', 'chū', 'ra, xuất', 2002),
    ('快', 'kuài', 'nhanh, sắp', 2002),
    ('慢', 'màn', 'chậm', 2002),

    # Bài 3 · 左边那个红色的是我的 (2003)
    ('手表', 'shǒubiǎo', 'đồng hồ đeo tay', 2003),
    ('送', 'sòng', 'tặng, tiễn, giao', 2003),
    ('红色', 'hóngsè', 'màu đỏ', 2003),
    ('白色', 'báisè', 'màu trắng', 2003),
    ('黑色', 'hēisè', 'màu đen', 2003),
    ('绿色', 'lǜsè', 'màu xanh lá', 2003),
    ('颜色', 'yánsè', 'màu sắc', 2003),
    ('左', 'zuǒ', 'trái', 2003),
    ('左边', 'zuǒbian', 'bên trái', 2003),
    ('右', 'yòu', 'phải', 2003),
    ('右边', 'yòubian', 'bên phải', 2003),

    # Bài 4 · 这个工作是他帮我介绍的 (2004)
    ('帮', 'bāng', 'giúp', 2004),
    ('帮忙', 'bāngmáng', 'giúp đỡ', 2004),
    ('介绍', 'jièshào', 'giới thiệu', 2004),
    ('生日', 'shēngrì', 'sinh nhật', 2004),
    ('快乐', 'kuàilè', 'vui vẻ, hạnh phúc', 2004),
    ('给', 'gěi', 'cho', 2004) if False else ('告诉', 'gàosu', 'nói cho biết, bảo', 2004),
    ('准备', 'zhǔnbèi', 'chuẩn bị', 2004),
    ('就', 'jiù', 'liền, ngay, chính là', 2004),
    ('鱼', 'yú', 'con cá', 2004),
    ('肉', 'ròu', 'thịt', 2004),

    # Bài 5 · 就买这件吧 (2005)
    ('错', 'cuò', 'sai, nhầm', 2005),
    ('不错', 'bùcuò', 'khá tốt, không tồi', 2005),
    ('咖啡', 'kāfēi', 'cà phê', 2005),
    ('红茶', 'hóngchá', 'hồng trà, trà đen', 2005),
    ('绿茶', 'lǜchá', 'trà xanh', 2005),
    ('奶茶', 'nǎichá', 'trà sữa', 2005),
    ('还是', 'háishi', 'hay là; vẫn còn', 2005),
    ('舒服', 'shūfu', 'thoải mái, dễ chịu', 2005),
    ('裤子', 'kùzi', 'cái quần', 2005),
    ('意思', 'yìsi', 'ý nghĩa, thú vị', 2005),

    # Bài 6 · 你怎么不吃了 (2006)
    ('门', 'mén', 'cửa', 2006),
    ('门口', 'ménkǒu', 'cổng, cửa ra vào', 2006),
    ('外面', 'wàimiàn', 'bên ngoài', 2006),
    ('里面', 'lǐmiàn', 'bên trong', 2006),
    ('前面', 'qiánmiàn', 'phía trước', 2006),
    ('后面', 'hòumiàn', 'phía sau', 2006),
    ('上面', 'shàngmiàn', 'bên trên', 2006),
    ('下面', 'xiàmiàn', 'bên dưới', 2006),
    ('累', 'lèi', 'mệt', 2006),
    ('懂', 'dǒng', 'hiểu', 2006),

    # Bài 7 · 你家离公司远吗 (2007)
    ('教室', 'jiàoshì', 'phòng học', 2007),
    ('机场', 'jīchǎng', 'sân bay', 2007),
    ('路', 'lù', 'con đường, tuyến xe', 2007),
    ('路上', 'lùshang', 'trên đường', 2007),
    ('离', 'lí', 'cách (khoảng cách)', 2007),
    ('远', 'yuǎn', 'xa', 2007),
    ('近', 'jìn', 'gần', 2007),
    ('公共汽车', 'gōnggòng qìchē', 'xe buýt', 2007) if False else ('公交车', 'gōngjiāochē', 'xe buýt', 2007),
    ('地铁', 'dìtiě', 'tàu điện ngầm', 2007),
    ('小时', 'xiǎoshí', 'tiếng', 2007) if False else ('分钟', 'fēnzhōng', 'phút', 2007) if False else ('车站', 'chēzhàn', 'bến xe, nhà ga', 2007),

    # Bài 8 · 让我想想再告诉你 (2008)
    ('让', 'ràng', 'nhường, bảo, để cho', 2008),
    ('再', 'zài', 'lại', 2008) if False else ('找', 'zhǎo', 'tìm', 2008) if False else ('事情', 'shìqing', 'sự việc, công việc', 2008),
    ('开始', 'kāishǐ', 'bắt đầu', 2008),
    ('希望', 'xīwàng', 'hy vọng', 2008),
    ('可能', 'kěnéng', 'có lẽ, có thể', 2008),
    ('问', 'wèn', 'hỏi', 2008) if False else ('已经', 'yǐjīng', 'đã, rồi', 2008),
    ('长', 'cháng', 'dài', 2008),
    ('次', 'cì', 'lần', 2008),
    ('不好意思', 'bù hǎoyìsi', 'ngại quá, xin lỗi', 2008),
    ('有意思', 'yǒu yìsi', 'thú vị, hay', 2008),
    ('没意思', 'méi yìsi', 'nhàm chán, không thú vị', 2008),

    # Bài 9 · 题太多，我没做完 (2009)
    ('题', 'tí', 'đề bài, câu hỏi', 2009),
    ('完', 'wán', 'xong, hết', 2009),
    ('考', 'kǎo', 'thi, kiểm tra', 2009),
    ('考试', 'kǎoshì', 'kỳ thi, thi cử', 2009),
    ('词', 'cí', 'từ ngữ', 2009),
    ('笔', 'bǐ', 'cây bút', 2009),
    ('本子', 'běnzi', 'quyển vở', 2009),
    ('书包', 'shūbāo', 'cặp sách', 2009),
    ('教', 'jiāo', 'dạy', 2009),
    ('高中', 'gāozhōng', 'trường cấp 3 (THPT)', 2009),

    # Bài 10 · 别找了，手机在桌子上呢 (2010)
    ('别', 'bié', 'đừng', 2010),
    ('正在', 'zhèngzài', 'đang', 2010) if False else ('正', 'zhèng', 'đúng lúc, đang; ngay thẳng', 2010),
    ('洗手间', 'xǐshǒujiān', 'nhà vệ sinh', 2010),
    ('洗', 'xǐ', 'rửa, giặt', 2010),
    ('拿', 'ná', 'cầm, lấy', 2010),
    ('包', 'bāo', 'cái túi, cái cặp; gói', 2010),
    ('忘', 'wàng', 'quên', 2010),
    ('记得', 'jìde', 'nhớ', 2010),
    ('打开', 'dǎkāi', 'mở ra', 2010),
    ('床', 'chuáng', 'cái giường', 2010),

    # Bài 11 · 他比我大三岁 (2011)
    ('比', 'bǐ', 'so với', 2011),
    ('个子', 'gèzi', 'vóc dáng, chiều cao', 2011),
    ('爱好', 'àihào', 'sở thích', 2011),
    ('唱歌', 'chànggē', 'hát', 2011) if False else ('跳舞', 'tiàowǔ', 'nhảy múa', 2011),
    ('打', 'dǎ', 'đánh, chơi (bóng), gọi (điện)', 2011),
    ('球', 'qiú', 'quả bóng', 2011),
    ('篮球', 'lánqiú', 'bóng rổ', 2011),
    ('游', 'yóu', 'bơi, du lịch', 2011),
    ('游泳', 'yóuyǒng', 'bơi lội', 2011),
    ('画', 'huà', 'vẽ; bức tranh', 2011),

    # Bài 12 · 你穿得太少了 (2012)
    ('得', 'dé', 'đạt được; (bổ ngữ trình độ)', 2012),
    ('地', 'de', '(trợ từ đứng trước động từ)', 2012),
    ('着', 'zhe', '(trợ từ biểu thị trạng thái tiếp diễn)', 2012),
    ('疼', 'téng', 'đau', 2012),
    ('头', 'tóu', 'cái đầu', 2012),
    ('手', 'shǒu', 'bàn tay', 2012),
    ('笑', 'xiào', 'cười', 2012),
    ('坏', 'huài', 'hỏng, xấu', 2012),
    ('往', 'wǎng', 'về phía, hướng tới', 2012),
    ('旁边', 'pángbiān', 'bên cạnh', 2012),

    # Bài 13 · 门开着呢 (2013)
    ('啊', 'a', 'à, a (trợ từ ngữ khí)', 2013),
    ('跟', 'gēn', 'cùng, theo, với', 2013),
    ('班', 'bān', 'lớp học, ca làm việc', 2013),
    ('姓', 'xìng', 'họ (tên họ)', 2013),
    ('姓名', 'xìngmíng', 'họ và tên', 2013),
    ('名', 'míng', 'tên; (lượng từ cho người)', 2013),
    ('位', 'wèi', 'vị (lượng từ lịch sự cho người)', 2013),
    ('条', 'tiáo', 'chiếc, con (lượng từ vật dài)', 2013),
    ('间', 'jiān', 'gian, căn (lượng từ phòng)', 2013),
    ('面', 'miàn', 'mặt, phía; mì sợi', 2013),

    # Bài 14 · 你看过那个电影吗 (2014)
    ('过', 'guò', 'qua, vượt qua; đón (lễ)', 2014),
    ('过', 'guò', 'đã từng (trợ từ kinh nghiệm)', 2014),
    ('虽然', 'suīrán', 'tuy, mặc dù', 2014),
    ('但', 'dàn', 'nhưng', 2014),
    ('但是', 'dànshì', 'nhưng mà', 2014),
    ('经常', 'jīngcháng', 'thường xuyên', 2014),
    ('小时候', 'xiǎoshíhou', 'hồi nhỏ', 2014),
    ('从小', 'cóngxiǎo', 'từ nhỏ', 2014),
    ('从', 'cóng', 'từ (nơi chốn/thời gian)', 2014),
    ('有时（候）', 'yǒushíhou', 'có lúc, thỉnh thoảng', 2014),

    # Bài 15 · 新年就要到了 (2015)
    ('过年', 'guònián', 'ăn Tết, đón năm mới', 2015),
    ('快要', 'kuàiyào', 'sắp sửa', 2015),
    ('晴', 'qíng', 'trời nắng, quang đãng', 2015),
    ('阴', 'yīn', 'trời râm, âm u', 2015),
    ('飞', 'fēi', 'bay', 2015),
    ('机票', 'jīpiào', 'vé máy bay', 2015),
    ('票', 'piào', 'vé', 2015),
    ('门票', 'ménpiào', 'vé vào cửa', 2015),
    ('站', 'zhàn', 'đứng; bến, trạm', 2015),
    ('周', 'zhōu', 'tuần', 2015),

    # HSK 2 bổ sung 1 · Bổ ngữ xu hướng (2016)
    ('出来', 'chūlái', 'đi ra (hướng về người nói)', 2016),
    ('出去', 'chūqù', 'đi ra (ra xa người nói)', 2016),
    ('出国', 'chūguó', 'ra nước ngoài', 2016),
    ('出门', 'chūmén', 'ra khỏi nhà', 2016),
    ('进', 'jìn', 'vào, tiến vào', 2016),
    ('进来', 'jìnlái', 'đi vào (hướng về người nói)', 2016),
    ('进去', 'jìnqù', 'đi vào (ra xa người nói)', 2016),
    ('回来', 'huílái', 'quay về (đây)', 2016),
    ('回去', 'huíqù', 'quay về (kia)', 2016),
    ('上来', 'shànglái', 'đi lên (đây)', 2016),
    ('上去', 'shàngqù', 'đi lên (kia)', 2016),
    ('下来', 'xiàlái', 'đi xuống (đây)', 2016),
    ('下去', 'xiàqù', 'đi xuống (kia); tiếp tục', 2016),
    ('过来', 'guòlái', 'đi qua đây', 2016),
    ('过去', 'guòqù', 'đi qua kia; quá khứ', 2016),
    ('起来', 'qǐlái', 'đứng dậy; bắt đầu', 2016),

    # HSK 2 bổ sung 2 · Gia đình, học tập & đồ vật (2017)
    ('爷爷', 'yéye', 'ông nội', 2017),
    ('奶奶', 'nǎinai', 'bà nội', 2017),
    ('丈夫', 'zhàngfu', 'chồng', 2017),
    ('妻子', 'qīzi', 'vợ', 2017),
    ('男孩儿', 'nánháir', 'bé trai', 2017),
    ('女孩儿', 'nǚháir', 'bé gái', 2017),
    ('小孩儿', 'xiǎoháir', 'trẻ nhỏ', 2017),
    ('自己', 'zìjǐ', 'bản thân, tự mình', 2017),
    ('开学', 'kāixué', 'khai giảng, tựu trường', 2017),
    ('鸟', 'niǎo', 'con chim', 2017),
    ('花', 'huā', 'bông hoa', 2017),
    ('花', 'huā', 'tiêu (tiền, thời gian)', 2017),

    # HSK 2 bổ sung 3 · Ăn uống, đi lại & nơi chốn (2018)
    ('饭馆', 'fànguǎn', 'quán ăn, nhà hàng', 2018),
    ('酒店', 'jiǔdiàn', 'khách sạn', 2018),
    ('商场', 'shāngchǎng', 'trung tâm thương mại', 2018),
    ('药店', 'yàodiàn', 'hiệu thuốc', 2018),
    ('楼', 'lóu', 'tòa nhà, tầng lầu', 2018),
    ('外国', 'wàiguó', 'nước ngoài', 2018),
    ('打车', 'dǎchē', 'bắt xe taxi', 2018),
    ('上网', 'shàngwǎng', 'lên mạng', 2018),
    ('网上', 'wǎng shang', 'trên mạng', 2018),
    ('走路', 'zǒulù', 'đi bộ', 2018),
    ('走', 'zǒu', 'đi, bước đi; rời đi', 2018),

    # HSK 2 bổ sung 4 · Động từ, tính từ & phó từ (2019)
    ('动', 'dòng', 'cử động, động', 2019),
    ('点', 'diǎn', 'gọi (món ăn); châm/bật', 2019),
    ('一会儿', 'yīhuìr', 'một lát, một chút', 2019),
    ('万', 'wàn', 'mười nghìn (vạn)', 2019),
    ('时', 'shí', 'lúc, khi', 2019),
    ('那么', 'nàme', 'như thế, vậy thì', 2019),
    ('那样', 'nàyàng', 'như vậy, kiểu đó', 2019),
    ('这么', 'zhème', 'như thế này', 2019),
    ('这样', 'zhèyàng', 'như này, kiểu này', 2019),
]


def main():
    by_lesson = {}
    for word, py, vi, lesson in ENTRIES:
        by_lesson.setdefault(lesson, []).append((word, py, vi))

    assert len(ENTRIES) == 200, f'Phải đủ 200 mục, hiện có {len(ENTRIES)}'

    lines = [
        '// Từ vựng tiếng Trung HSK 2 (đại cương HSK 3.0 bản 2025, chữ giản thể).',
        '// Nguồn từ: becky82/mteh (HSK3.1); pinyin: ivankra/hsk30 (MIT) + điền tay 2 từ thiếu.',
        '// Mỗi dòng: chữ Hán|pinyin|nghĩa tiếng Việt',
        'Object.assign(window.ZH_LESSON_TITLES || (window.ZH_LESSON_TITLES = {}), {',
    ]
    for lesson in sorted(LESSON_TITLES):
        lines.append(f"  {lesson}: '{LESSON_TITLES[lesson]}',")
    lines.append('});')
    lines.append('window.RAW_ZH_HSK2 = {')
    for lesson in sorted(by_lesson):
        body = '\n'.join(f'{w}|{p}|{v}' for w, p, v in by_lesson[lesson])
        lines.append(f'  {lesson}: `{body}`,')
    lines.append('};')

    with open(OUT_PATH, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines) + '\n')

    print(f'Đã ghi {len(ENTRIES)} từ vào {OUT_PATH} ({len(by_lesson)} bài).')


if __name__ == '__main__':
    main()
