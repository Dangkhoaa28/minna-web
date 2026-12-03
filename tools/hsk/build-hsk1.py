#!/usr/bin/env python3
"""
Sinh data/vocab-zh-hsk1.js từ danh sách 300 từ HSK 1 (đại cương 2025, qua becky82/mteh)
và bảng pinyin ivankra/hsk30.
Chạy: python tools/hsk/build-hsk1.py
"""
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT_PATH = os.path.join(ROOT, 'data', 'vocab-zh-hsk1.js')

# 18 từ thiếu trong ivankra/hsk30.csv -> điền tay theo chuẩn HSK / CC-CEDICT
MANUAL_PINYIN = {
    '爸爸': 'bàba',
    '第': 'dì',
    '弟弟': 'dìdi',
    '哥哥': 'gēge',
    '姐姐': 'jiějie',
    '零': 'líng',
    '妈妈': 'māma',
    '妹妹': 'mèimei',
    '没事': 'méishì',
    '没（有）': 'méiyǒu',
    '们': 'men',
    '那个': 'nàge',
    '哪个': 'nǎge',
    '你好': 'nǐhǎo',
    '玩': 'wán',
    '一下': 'yīxià',
    '有些': 'yǒuxiē',
    '这个': 'zhège',
}

# Tên 15 bài theo HSK Standard Course 1 + các phần bổ sung cho từ mới của HSK 3.0 (2025)
LESSON_TITLES = {
    1001: 'Bài 1 · 你好',
    1002: 'Bài 2 · 谢谢你',
    1003: 'Bài 3 · 你叫什么名字',
    1004: 'Bài 4 · 她是我汉语老师',
    1005: 'Bài 5 · 她女儿今年二十岁',
    1006: 'Bài 6 · 我会说汉语',
    1007: 'Bài 7 · 今天几号',
    1008: 'Bài 8 · 我想喝茶',
    1009: 'Bài 9 · 你儿子在哪儿工作',
    1010: 'Bài 10 · 我能坐这儿吗',
    1011: 'Bài 11 · 现在几点',
    1012: 'Bài 12 · 明天天气怎么样',
    1013: 'Bài 13 · 他在学做中国菜呢',
    1014: 'Bài 14 · 她买了不少衣服',
    1015: 'Bài 15 · 我是坐飞机来的',
    1016: 'HSK 1 bổ sung 1 · Đại từ & chỉ định',
    1017: 'HSK 1 bổ sung 2 · Gia đình & con người',
    1018: 'HSK 1 bổ sung 3 · Thời gian & trường học',
    1019: 'HSK 1 bổ sung 4 · Ăn uống & sinh hoạt',
    1020: 'HSK 1 bổ sung 5 · Động từ thường dùng',
    1021: 'HSK 1 bổ sung 6 · Tính từ, số & trợ từ',
}

# (chữ giản thể, pinyin, nghĩa tiếng Việt, bài) — đủ 300 từ HSK 1 đại cương 2025
ENTRIES = [
    # Bài 1 · 你好
    ('你', 'nǐ', 'bạn, anh, chị', 1001),
    ('好', 'hǎo', 'tốt, khỏe, được', 1001),
    ('你好', 'nǐhǎo', 'xin chào', 1001),
    ('您', 'nín', 'ngài, ông, bà (kính trọng)', 1001),
    ('你们', 'nǐmen', 'các bạn', 1001),
    ('对不起', 'duìbuqǐ', 'xin lỗi', 1001),
    ('没关系', 'méi guānxi', 'không sao đâu', 1001),

    # Bài 2 · 谢谢你
    ('谢谢', 'xièxie', 'cảm ơn', 1002),
    ('不', 'bù', 'không', 1002),
    ('不客气', 'bù kèqì', 'không có gì, đừng khách sáo', 1002),
    ('再见', 'zàijiàn', 'tạm biệt', 1002),

    # Bài 3 · 你叫什么名字
    ('叫', 'jiào', 'gọi, tên là', 1003),
    ('什么', 'shénme', 'cái gì, gì', 1003),
    ('名字', 'míngzi', 'tên', 1003),
    ('我', 'wǒ', 'tôi, mình', 1003),
    ('是', 'shì', 'là', 1003),
    ('老师', 'lǎoshī', 'thầy giáo, cô giáo', 1003),
    ('吗', 'ma', 'không (trợ từ nghi vấn)', 1003),
    ('学生', 'xuéshēng', 'học sinh, sinh viên', 1003),
    ('人', 'rén', 'người', 1003),
    ('中国', 'Zhōngguó', 'Trung Quốc', 1003),

    # Bài 4 · 她是我汉语老师
    ('她', 'tā', 'cô ấy, chị ấy, bà ấy', 1004),
    ('谁', 'shéi', 'ai', 1004),
    ('的', 'de', 'của (trợ từ sở hữu)', 1004),
    ('汉语', 'Hànyǔ', 'tiếng Trung, tiếng Hán', 1004),
    ('哪', 'nǎ', 'nào', 1004),
    ('国', 'guó', 'nước, quốc gia', 1004),
    ('呢', 'ne', 'nhỉ, thế, còn... thì sao', 1004),
    ('他', 'tā', 'anh ấy, ông ấy', 1004),
    ('同学', 'tóngxué', 'bạn học', 1004),
    ('朋友', 'péngyou', 'bạn bè', 1004),

    # Bài 5 · 她女儿今年二十岁
    ('家', 'jiā', 'nhà, gia đình', 1005),
    ('有', 'yǒu', 'có', 1005),
    ('口', 'kǒu', 'miệng; (lượng từ cho người trong nhà)', 1005),
    ('女儿', "nǚ'ér", 'con gái', 1005),
    ('几', 'jǐ', 'mấy, vài', 1005),
    ('岁', 'suì', 'tuổi', 1005),
    ('了', 'le', 'rồi (trợ từ hoàn thành/thay đổi)', 1005),
    ('今年', 'jīnnián', 'năm nay', 1005),
    ('多', 'duō', 'nhiều; bao nhiêu (hỏi mức độ)', 1005),
    ('大', 'dà', 'to, lớn', 1005),

    # Bài 6 · 我会说汉语
    ('会', 'huì', 'biết (kỹ năng), sẽ', 1006),
    ('说', 'shuō', 'nói', 1006),
    ('妈妈', 'māma', 'mẹ', 1006),
    ('菜', 'cài', 'món ăn, rau', 1006),
    ('很', 'hěn', 'rất', 1006),
    ('好吃', 'hǎochī', 'ngon', 1006),
    ('做', 'zuò', 'làm, nấu', 1006),
    ('写', 'xiě', 'viết', 1006),
    ('汉字', 'Hànzì', 'chữ Hán', 1006),
    ('字', 'zì', 'chữ', 1006),
    ('怎么', 'zěnme', 'thế nào, làm sao', 1006),
    ('读', 'dú', 'đọc', 1006),

    # Bài 7 · 今天几号
    ('请', 'qǐng', 'mời, xin', 1007),
    ('问', 'wèn', 'hỏi', 1007),
    ('请问', 'qǐngwèn', 'xin hỏi', 1007),
    ('今天', 'jīntiān', 'hôm nay', 1007),
    ('号', 'hào', 'ngày (dương lịch), số', 1007),
    ('月', 'yuè', 'tháng, mặt trăng', 1007),
    ('星期', 'xīngqī', 'tuần, thứ', 1007),
    ('昨天', 'zuótiān', 'hôm qua', 1007),
    ('明天', 'míngtiān', 'ngày mai', 1007),
    ('去', 'qù', 'đi', 1007),
    ('学校', 'xuéxiào', 'trường học', 1007),
    ('看', 'kàn', 'nhìn, xem, đọc', 1007),
    ('书', 'shū', 'sách', 1007),

    # Bài 8 · 我想喝茶
    ('想', 'xiǎng', 'muốn, nghĩ, nhớ', 1008),
    ('喝', 'hē', 'uống', 1008),
    ('茶', 'chá', 'trà', 1008),
    ('吃', 'chī', 'ăn', 1008),
    ('米饭', 'mǐfàn', 'cơm', 1008),
    ('下午', 'xiàwǔ', 'buổi chiều', 1008),
    ('商店', 'shāngdiàn', 'cửa hàng', 1008),
    ('买', 'mǎi', 'mua', 1008),
    ('个', 'gè', 'cái, chiếc (lượng từ chung)', 1008),
    ('杯子', 'bēizi', 'cái cốc, cái ly', 1008),
    ('这', 'zhè', 'này, đây', 1008),
    ('多少', 'duōshao', 'bao nhiêu', 1008),
    ('钱', 'qián', 'tiền', 1008),
    ('块', 'kuài', 'tệ, đồng (đơn vị tiền); miếng', 1008),
    ('那', 'nà', 'kia, đó', 1008),

    # Bài 9 · 你儿子在哪儿工作
    ('小', 'xiǎo', 'nhỏ, bé', 1009),
    ('猫', 'māo', 'con mèo', 1009),
    ('在', 'zài', 'ở, tại; đang', 1009),
    ('那儿', 'nàr', 'ở kia, chỗ đó', 1009),
    ('狗', 'gǒu', 'con chó', 1009),
    ('椅子', 'yǐzi', 'cái ghế', 1009),
    ('下面', 'xià', 'dưới, xuống', 1009) if False else ('下', 'xià', 'dưới, xuống, sau', 1009),
    ('哪儿', 'nǎr', 'ở đâu', 1009),
    ('工作', 'gōngzuò', 'làm việc, công việc', 1009),
    ('儿子', 'érzi', 'con trai', 1009),
    ('医院', 'yīyuàn', 'bệnh viện', 1009),
    ('医生', 'yīshēng', 'bác sĩ', 1009),
    ('爸爸', 'bàba', 'bố, ba', 1009),

    # Bài 10 · 我能坐这儿吗
    ('桌子', 'zhuōzi', 'cái bàn', 1010),
    ('上', 'shàng', 'trên, lên, trước', 1010),
    ('电脑', 'diànnǎo', 'máy tính', 1010),
    ('和', 'hé', 'và', 1010),
    ('本', 'běn', 'quyển, cuốn (lượng từ cho sách)', 1010),
    ('里', 'lǐ', 'bên trong, trong', 1010),
    ('前', 'qián', 'trước', 1010),
    ('后', 'hòu', 'sau', 1010),
    ('这儿', 'zhèr', 'ở đây, chỗ này', 1010),
    ('没有', 'méiyǒu', 'không có', 1010) if False else ('没（有）', 'méiyǒu', 'không có, chưa', 1010),
    ('能', 'néng', 'có thể', 1010),
    ('坐', 'zuò', 'ngồi, đi (bằng xe/tàu)', 1010),

    # Bài 11 · 现在几点
    ('现在', 'xiànzài', 'bây giờ', 1011),
    ('点', 'diǎn', 'giờ; một chút; gọi món', 1011),
    ('分', 'fēn', 'phút; chia', 1011),
    ('中午', 'zhōngwǔ', 'buổi trưa', 1011),
    ('吃饭', 'chīfàn', 'ăn cơm', 1011) if False else ('饭', 'fàn', 'cơm, bữa ăn', 1011),
    ('时候', 'shíhou', 'lúc, khi', 1011),
    ('回', 'huí', 'về, quay lại', 1011),
    ('我们', 'wǒmen', 'chúng tôi, chúng ta', 1011),
    ('电影', 'diànyǐng', 'phim điện ảnh', 1011),
    ('住', 'zhù', 'ở, sống tại', 1011),

    # Bài 12 · 明天天气怎么样
    ('天气', 'tiānqì', 'thời tiết', 1012),
    ('怎么样', 'zěnmeyàng', 'thế nào', 1012),
    ('太', 'tài', 'quá, lắm', 1012),
    ('热', 'rè', 'nóng', 1012),
    ('冷', 'lěng', 'lạnh', 1012),
    ('下雨', 'xià yǔ', 'mưa, đổ mưa', 1012),
    ('小姐', 'xiǎojiě', 'cô', 1012) if False else ('水果', 'shuǐguǒ', 'hoa quả, trái cây', 1012),
    ('水', 'shuǐ', 'nước', 1012),
    ('爱', 'ài', 'yêu, thích', 1012),
    ('些', 'xiē', 'một vài, những', 1012),
    ('来', 'lái', 'đến, tới', 1012),

    # Bài 13 · 他在学做中国菜呢
    ('喂', 'wèi', 'a lô (nghe điện thoại)', 1013),
    ('也', 'yě', 'cũng', 1013),
    ('学习', 'xuéxí', 'học, học tập', 1013),
    ('上午', 'shàngwǔ', 'buổi sáng', 1013),
    ('睡觉', 'shuìjiào', 'ngủ', 1013),
    ('电视', 'diànshì', 'tivi, truyền hình', 1013),
    ('喜欢', 'xǐhuan', 'thích', 1013),
    ('给', 'gěi', 'cho, đưa cho', 1013),
    ('打电话', 'dǎ diànhuà', 'gọi điện thoại', 1013),
    ('吧', 'ba', 'nhé, nhỉ, đi (trợ từ ngữ khí)', 1013),

    # Bài 14 · 她买了不少衣服
    ('东西', 'dōngxi', 'đồ đạc, thứ', 1014),
    ('一点儿', 'yīdiǎnr', 'một chút, một ít', 1014),
    ('苹果', 'píngguǒ', 'quả táo', 1014),
    ('看见', 'kànjiàn', 'nhìn thấy', 1014),
    ('先生', 'xiānsheng', 'ông, ngài, thầy', 1014),
    ('开', 'kāi', 'mở, lái (xe)', 1014),
    ('车', 'chē', 'xe', 1014),
    ('回来', 'huílai', 'quay về', 1014) if False else ('衣服', 'yīfu', 'quần áo', 1014),
    ('漂亮', 'piàoliang', 'đẹp, xinh đẹp', 1014),
    ('都', 'dōu', 'đều', 1014),

    # Bài 15 · 我是坐飞机来的
    ('认识', 'rènshi', 'quen biết', 1015),
    ('年', 'nián', 'năm', 1015),
    ('大学', 'dàxué', 'trường đại học', 1015),
    ('饭店', 'fàndiàn', 'nhà hàng, khách sạn', 1015),
    ('出租车', 'chūzūchē', 'xe taxi', 1015),
    ('一起', 'yīqǐ', 'cùng nhau', 1015) if False else ('飞机', 'fēijī', 'máy bay', 1015),
    ('高兴', 'gāoxìng', 'vui vẻ, vui mừng', 1015),
    ('听', 'tīng', 'nghe', 1015),
    ('听见', 'tīngjiàn', 'nghe thấy', 1015),

    # HSK 1 bổ sung 1 · Đại từ & chỉ định (1016)
    ('它', 'tā', 'nó (đồ vật, con vật)', 1016),
    ('他们', 'tāmen', 'họ, các anh ấy', 1016),
    ('它们', 'tāmen', 'chúng nó (đồ vật, con vật)', 1016),
    ('她们', 'tāmen', 'các cô ấy, họ (nữ)', 1016),
    ('们', 'men', 'các, bọn (hậu tố số nhiều)', 1016),
    ('大家', 'dàjiā', 'mọi người', 1016),
    ('这个', 'zhège', 'cái này, người này', 1016),
    ('那个', 'nàge', 'cái kia, người kia', 1016),
    ('哪个', 'nǎge', 'cái nào, người nào', 1016),
    ('这里', 'zhèlǐ', 'ở đây', 1016),
    ('那里', 'nàlǐ', 'ở kia', 1016),
    ('哪里', 'nǎlǐ', 'ở đâu', 1016),
    ('这边', 'zhèbiān', 'bên này, phía này', 1016),
    ('那边', 'nàbiān', 'bên kia, phía kia', 1016),
    ('这些', 'zhèxiē', 'những cái này', 1016),
    ('那些', 'nàxiē', 'những cái kia', 1016),
    ('哪些', 'nǎxiē', 'những cái nào', 1016),
    ('一些', 'yīxiē', 'một số, một ít', 1016),
    ('有的', 'yǒude', 'có cái, có người', 1016),
    ('有些', 'yǒuxiē', 'một số, hơi có chút', 1016),
    ('边', 'biān', 'bên, phía, cạnh', 1016),
    ('外', 'wài', 'ngoài', 1016),
    ('外边', 'wàibian', 'bên ngoài', 1016),

    # HSK 1 bổ sung 2 · Gia đình & con người (1017)
    ('家人', 'jiārén', 'người nhà, gia đình', 1017),
    ('哥哥', 'gēge', 'anh trai', 1017),
    ('姐姐', 'jiějie', 'chị gái', 1017),
    ('弟弟', 'dìdi', 'em trai', 1017),
    ('妹妹', 'mèimei', 'em gái', 1017),
    ('孩子', 'háizi', 'trẻ con, con cái', 1017),
    ('男', 'nán', 'nam, con trai', 1017),
    ('女', 'nǚ', 'nữ, con gái', 1017),
    ('男朋友', 'nánpéngyou', 'bạn trai', 1017),
    ('女朋友', 'nǚpéngyou', 'bạn gái', 1017),
    ('小朋友', 'xiǎopéngyǒu', 'bạn nhỏ, em bé', 1017),
    ('女士', 'nǚshì', 'bà, cô, quý bà', 1017),
    ('大学生', 'dàxuéshēng', 'sinh viên đại học', 1017),
    ('中学', 'zhōngxué', 'trường trung học', 1017),
    ('中学生', 'zhōngxuéshēng', 'học sinh trung học', 1017),
    ('小学', 'xiǎoxué', 'trường tiểu học', 1017),
    ('小学生', 'xiǎoxuéshēng', 'học sinh tiểu học', 1017),
    ('中文', 'Zhōngwén', 'tiếng Trung, chữ Trung', 1017),

    # HSK 1 bổ sung 3 · Thời gian & trường học (1018)
    ('天', 'tiān', 'ngày, trời', 1018),
    ('白天', 'báitiān', 'ban ngày', 1018),
    ('早上', 'zǎoshang', 'buổi sáng sớm', 1018),
    ('晚上', 'wǎnshang', 'buổi tối', 1018),
    ('早', 'zǎo', 'sớm', 1018),
    ('晚', 'wǎn', 'muộn, tối', 1018),
    ('日', 'rì', 'ngày, mặt trời', 1018),
    ('星期日', 'xīngqīrì', 'Chủ nhật', 1018),
    ('星期天', 'xīngqītiān', 'Chủ nhật', 1018),
    ('去年', 'qùnián', 'năm ngoái', 1018),
    ('明年', 'míngnián', 'năm sau', 1018),
    ('小时', 'xiǎoshí', 'tiếng, giờ đồng hồ', 1018),
    ('分钟', 'fēnzhōng', 'phút', 1018),
    ('时间', 'shíjiān', 'thời gian', 1018),
    ('半', 'bàn', 'nửa, rưỡi', 1018),
    ('一半', 'yībàn', 'một nửa', 1018),
    ('课', 'kè', 'bài học, tiết học', 1018),
    ('上课', 'shàngkè', 'vào lớp, lên lớp', 1018),
    ('下课', 'xiàkè', 'tan học', 1018),
    ('上学', 'shàngxué', 'đi học', 1018),
    ('上班', 'shàngbān', 'đi làm', 1018),
    ('下班', 'xiàbān', 'tan làm', 1018),

    # HSK 1 bổ sung 4 · Ăn uống & sinh hoạt (1019)
    ('早饭', 'zǎofàn', 'bữa sáng', 1019),
    ('午饭', 'wǔfàn', 'bữa trưa', 1019),
    ('晚饭', 'wǎnfàn', 'bữa tối', 1019),
    ('做饭', 'zuòfàn', 'nấu cơm', 1019),
    ('包子', 'bāozi', 'bánh bao', 1019),
    ('饺子', 'jiǎozi', 'sủi cảo', 1019),
    ('面包', 'miànbāo', 'bánh mì', 1019),
    ('面条儿', 'miàntiáor', 'mì sợi', 1019),
    ('鸡蛋', 'jīdàn', 'trứng gà', 1019),
    ('牛奶', 'niúnǎi', 'sữa bò', 1019),
    ('超市', 'chāoshì', 'siêu thị', 1019),
    ('店', 'diàn', 'cửa hàng, tiệm', 1019),
    ('书店', 'shūdiàn', 'hiệu sách', 1019),
    ('电影院', 'diànyǐngyuàn', 'rạp chiếu phim', 1019),
    ('公司', 'gōngsī', 'công ty', 1019),
    ('房间', 'fángjiān', 'căn phòng', 1019),
    ('电话', 'diànhuà', 'điện thoại', 1019),
    ('手机', 'shǒujī', 'điện thoại di động', 1019),
    ('火车', 'huǒchē', 'tàu hỏa', 1019),
    ('雨', 'yǔ', 'mưa', 1019),
    ('雪', 'xuě', 'tuyết', 1019),

    # HSK 1 bổ sung 5 · Động từ thường dùng (1020)
    ('学', 'xué', 'học', 1020),
    ('读书', 'dúshū', 'đọc sách, đi học', 1020),
    ('说话', 'shuōhuà', 'nói chuyện', 1020),
    ('唱', 'chàng', 'hát', 1020),
    ('歌', 'gē', 'bài hát', 1020),
    ('玩', 'wán', 'chơi', 1020),
    ('休息', 'xiūxi', 'nghỉ ngơi', 1020),
    ('起床', 'qǐchuáng', 'thức dậy', 1020),
    ('睡', 'shuì', 'ngủ', 1020),
    ('穿', 'chuān', 'mặc, đi (giày)', 1020),
    ('卖', 'mài', 'bán', 1020),
    ('找', 'zhǎo', 'tìm, trả lại tiền thừa', 1020),
    ('开车', 'kāichē', 'lái xe', 1020),
    ('见', 'jiàn', 'gặp, thấy', 1020),
    ('到', 'dào', 'đến, tới', 1020),
    ('要', 'yào', 'muốn, cần, phải', 1020),
    ('不要', 'bùyào', 'đừng, không muốn', 1020),
    ('可以', 'kěyǐ', 'có thể, được', 1020),
    ('觉得', 'juéde', 'cảm thấy, thấy', 1020),
    ('知道', 'zhīdào', 'biết', 1020),
    ('病', 'bìng', 'bệnh, ốm', 1020),
    ('生病', 'shēngbìng', 'bị ốm, mắc bệnh', 1020),
    ('看病', 'kànbìng', 'khám bệnh', 1020),

    # HSK 1 bổ sung 6 · Tính từ, số & trợ từ (1021)
    ('零', 'líng', 'số không (0)', 1021),
    ('一', 'yī', 'một (1)', 1021),
    ('二', 'èr', 'hai (2)', 1021),
    ('两', 'liǎng', 'hai (dùng với lượng từ)', 1021),
    ('三', 'sān', 'ba (3)', 1021),
    ('四', 'sì', 'bốn (4)', 1021),
    ('五', 'wǔ', 'năm (5)', 1021),
    ('六', 'liù', 'sáu (6)', 1021),
    ('七', 'qī', 'bảy (7)', 1021),
    ('八', 'bā', 'tám (8)', 1021),
    ('九', 'jiǔ', 'chín (9)', 1021),
    ('十', 'shí', 'mười (10)', 1021),
    ('百', 'bǎi', 'trăm', 1021),
    ('千', 'qiān', 'nghìn', 1021),
    ('第', 'dì', 'thứ (tiền tố số thứ tự)', 1021),
    ('元', 'yuán', 'đồng, tệ (đơn vị tiền)', 1021),
    ('件', 'jiàn', 'chiếc, cái (lượng từ quần áo/sự việc)', 1021),
    ('一下', 'yīxià', 'một chút, một lát', 1021),
    ('有（一）点儿', 'yǒu(yī)diǎnr', 'hơi, có chút', 1021),
    ('新', 'xīn', 'mới', 1021),
    ('少', 'shǎo', 'ít, thiếu', 1021),
    ('忙', 'máng', 'bận', 1021),
    ('贵', 'guì', 'đắt, quý', 1021),
    ('便宜', 'piányi', 'rẻ', 1021),
    ('好看', 'hǎokàn', 'đẹp, hay (phim/sách)', 1021),
    ('好听', 'hǎotīng', 'hay (âm thanh, bài hát)', 1021),
    ('好玩儿', 'hǎowánr', 'vui, thú vị', 1021),
    ('真', 'zhēn', 'thật, thật sự', 1021),
    ('非常', 'fēicháng', 'vô cùng, rất', 1021),
    ('还', 'hái', 'vẫn, còn', 1021),
    ('只', 'zhǐ', 'chỉ', 1021),
    ('再', 'zài', 'lại, nữa', 1021),
    ('正在', 'zhèngzài', 'đang', 1021),
    ('对', 'duì', 'đúng; đối với', 1021),
    ('事', 'shì', 'việc, sự việc', 1021),
    ('没事', 'méishì', 'không có việc gì, không sao', 1021),
    ('问题', 'wèntí', 'vấn đề, câu hỏi', 1021),
]


def main():
    by_lesson = {}
    seen = set()
    for word, py, vi, lesson in ENTRIES:
        assert word not in seen, f'Trùng từ: {word}'
        seen.add(word)
        by_lesson.setdefault(lesson, []).append((word, py, vi))

    assert len(seen) == 300, f'Phải đủ 300 từ, hiện có {len(seen)}'

    lines = [
        '// Từ vựng tiếng Trung HSK 1 (đại cương HSK 3.0 bản 2025, chữ giản thể).',
        '// Nguồn từ: becky82/mteh (HSK3.1); pinyin: ivankra/hsk30 (MIT) + điền tay 18 từ thiếu.',
        '// Mỗi dòng: chữ Hán|pinyin|nghĩa tiếng Việt',
        'window.ZH_LESSON_TITLES = {',
    ]
    for lesson in sorted(LESSON_TITLES):
        lines.append(f"  {lesson}: '{LESSON_TITLES[lesson]}',")
    lines.append('};')
    lines.append('window.RAW_ZH_HSK1 = {')
    for lesson in sorted(by_lesson):
        body = '\n'.join(f'{w}|{p}|{v}' for w, p, v in by_lesson[lesson])
        lines.append(f'  {lesson}: `{body}`,')
    lines.append('};')

    with open(OUT_PATH, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines) + '\n')

    print(f'Đã ghi {len(seen)} từ vào {OUT_PATH} ({len(by_lesson)} bài).')


if __name__ == '__main__':
    main()
