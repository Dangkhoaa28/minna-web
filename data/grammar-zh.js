/* Dữ liệu ngữ pháp tiếng Trung HSK 1 (đại cương HSK 3.0 cấp 1, chia theo 15 bài HSK Standard Course 1). */
/**
 * Mỗi mục:
 * - l: số bài (1–15)
 * - p: mẫu câu
 * - m: nghĩa tiếng Việt
 * - f: cách ghép
 * - n: ghi chú
 * - ex: [[câu tiếng Trung, pinyin, nghĩa tiếng Việt], ...]
 */
window.GRAMMAR_ZH_HSK1 = [
  // ---- Bài 1: 你好
  {
    l: 1,
    p: '你好 / 您好',
    m: 'Xin chào (thân mật / lịch sự)',
    f: 'Chủ ngữ (你 / 您) + 好',
    n: 'Dùng 您 khi chào người lớn tuổi, thầy cô, cấp trên hoặc khách hàng để tỏ sự tôn trọng.',
    ex: [
      ['你好！很高兴认识你。', 'Nǐhǎo! Hěn gāoxìng rènshi nǐ.', 'Xin chào! Rất vui được làm quen với bạn.'],
      ['老师，您好！', 'Lǎoshī, nínhǎo!', 'Em chào thầy/cô ạ!'],
    ],
  },
  {
    l: 1,
    p: '对不起 / 没关系',
    m: 'Xin lỗi / Không sao đâu',
    f: '对不起。— 没关系。',
    n: 'Cách đáp lại lịch sự khi người khác xin lỗi hoặc cảm ơn (với cảm ơn có thể dùng 不客气).',
    ex: [
      ['对不起，我来晚了。', 'Duìbuqǐ, wǒ lái wǎn le.', 'Xin lỗi, tôi đến muộn rồi.'],
      ['没关系，请坐吧。', 'Méi guānxi, qǐng zuò ba.', 'Không sao đâu, mời bạn ngồi đi.'],
    ],
  },

  // ---- Bài 2: 谢谢你
  {
    l: 2,
    p: '不 + động từ / tính từ',
    m: 'Không ~ (phủ định ở hiện tại hoặc tương lai)',
    f: '不 + V / Adj',
    n: '不 đọc là bù, nhưng khi đứng trước âm thanh 4 thì biến điệu thành bú (ví dụ: 不是 bú shì, 不客气 bú kèqi).',
    ex: [
      ['我今天不忙。', 'Wǒ jīntiān bù máng.', 'Hôm nay tôi không bận.'],
      ['她不喝茶，她喝水。', 'Tā bù hē chá, tā hē shuǐ.', 'Cô ấy không uống trà, cô ấy uống nước.'],
    ],
  },
  {
    l: 2,
    p: '谢谢 / 不客气',
    m: 'Cảm ơn / Không có gì',
    f: '谢谢（你）！— 不客气。',
    n: 'Có thể thêm 你 hoặc 你们 sau 谢谢 để thân mật hơn.',
    ex: [
      ['谢谢你的茶！', 'Xièxie nǐ de chá!', 'Cảm ơn trà của bạn nhé!'],
      ['不客气，再见！', 'Bù kèqì, zàijiàn!', 'Không có gì, tạm biệt!'],
    ],
  },

  // ---- Bài 3: 你叫什么名字
  {
    l: 3,
    p: '什么 (từ hỏi)',
    m: 'Cái gì, gì (đặt ở vị trí của từ được hỏi)',
    f: 'Chủ ngữ + Động từ + 什么 (+ Danh từ)?',
    n: 'Khác tiếng Anh, từ hỏi tiếng Trung không đảo lên đầu câu mà đứng đúng chỗ câu trả lời.',
    ex: [
      ['你叫什么名字？', 'Nǐ jiào shénme míngzi?', 'Bạn tên là gì?'],
      ['你想吃什么菜？', 'Nǐ xiǎng chī shénme cài?', 'Bạn muốn ăn món gì?'],
      ['这是什么书？', 'Zhè shì shénme shū?', 'Đây là sách gì vậy?'],
    ],
  },
  {
    l: 3,
    p: 'A 是 B',
    m: 'A là B',
    f: 'Danh từ/Đại từ 1 + 是 + Danh từ 2 (Phủ định: 不是)',
    n: '是 dùng để nối hai danh từ, không dùng trước tính từ (không nói *我是好 mà nói 我很好).',
    ex: [
      ['我是越南学生。', 'Wǒ shì Yuènán xuéshēng.', 'Tôi là sinh viên Việt Nam.'],
      ['他不是老师，他是医生。', 'Tā bú shì lǎoshī, tā shì yīshēng.', 'Anh ấy không phải giáo viên, anh ấy là bác sĩ.'],
    ],
  },
  {
    l: 3,
    p: 'Câu hỏi với 吗',
    m: '... phải không? / ... không?',
    f: 'Câu trần thuật + 吗？',
    n: 'Chỉ cần thêm 吗 vào cuối câu trần thuật để tạo thành câu hỏi có/không.',
    ex: [
      ['你是中国人吗？', 'Nǐ shì Zhōngguórén ma?', 'Bạn là người Trung Quốc phải không?'],
      ['你喜欢喝牛奶吗？', 'Nǐ xǐhuan hē niúnǎi ma?', 'Bạn thích uống sữa bò không?'],
    ],
  },

  // ---- Bài 4: 她是我汉语老师
  {
    l: 4,
    p: '谁 / 哪',
    m: 'Ai / Nào',
    f: '谁 + V / A 是 谁？ | 哪 + Lượng từ / 国 + Danh từ',
    n: '哪 (nǎ) dùng để hỏi "nào"; 谁 (shéi) dùng để hỏi "ai".',
    ex: [
      ['她是你的老师吗？她是谁？', 'Tā shì nǐ de lǎoshī ma? Tā shì shéi?', 'Cô ấy là giáo viên của bạn à? Cô ấy là ai?'],
      ['你是哪国人？', 'Nǐ shì nǎ guó rén?', 'Bạn là người nước nào?'],
      ['哪个杯子是你的？', 'Nǎge bēizi shì nǐ de?', 'Cái cốc nào là của bạn?'],
    ],
  },
  {
    l: 4,
    p: 'A 的 B (sở hữu)',
    m: 'B của A',
    f: 'Chủ sở hữu + 的 + Danh từ',
    n: 'Với quan hệ thân thiết (gia đình, bạn bè), có thể lược bỏ 的: 我妈妈, 我朋友.',
    ex: [
      ['这是我的电脑。', 'Zhè shì wǒ de diànnǎo.', 'Đây là máy tính của tôi.'],
      ['他是我汉语老师。', 'Tā shì wǒ Hànyǔ lǎoshī.', 'Anh ấy là giáo viên tiếng Trung của tôi.'],
    ],
  },
  {
    l: 4,
    p: 'Câu hỏi rút gọn với 呢',
    m: 'Còn ~ thì sao?',
    f: 'Danh từ / Đại từ + 呢？',
    n: 'Dùng để hỏi lại cùng nội dung vừa nhắc ở câu trước.',
    ex: [
      ['我是学生，你呢？', 'Wǒ shì xuéshēng, nǐ ne?', 'Tôi là học sinh, còn bạn thì sao?'],
      ['我的手机在这儿，你的呢？', 'Wǒ de shǒujī zài zhèr, nǐ de ne?', 'Điện thoại của tôi ở đây, còn của bạn đâu?'],
    ],
  },

  // ---- Bài 5: 她女儿今年二十岁
  {
    l: 5,
    p: '几 / 多少 (hỏi số lượng)',
    m: 'Mấy / Bao nhiêu',
    f: '几 + Lượng từ + Danh từ | 多少 + (Lượng từ) + Danh từ',
    n: '几 thường dùng cho số nhỏ (dưới 10) và bắt buộc có lượng từ; 多少 dùng cho số lớn hơn và có thể bỏ lượng từ.',
    ex: [
      ['你家有几口人？', 'Nǐ jiā yǒu jǐ kǒu rén?', 'Nhà bạn có mấy người?'],
      ['你今年多大了？/ 你几岁了？', 'Nǐ jīnnián duō dà le? / Nǐ jǐ suì le?', 'Năm nay bạn bao nhiêu tuổi rồi? (几岁 dùng cho trẻ nhỏ)'],
    ],
  },
  {
    l: 5,
    p: '了 (thay đổi trạng thái)',
    m: 'Rồi (chỉ sự thay đổi hoặc tình huống mới)',
    f: 'Câu + 了',
    n: 'Đặt ở cuối câu để báo hiệu một trạng thái mới (tuổi tác, thời tiết, quyết định...).',
    ex: [
      ['她女儿今年十岁了。', "Tā nǚ'ér jīnnián shí suì le.", 'Con gái cô ấy năm nay 10 tuổi rồi.'],
      ['天气冷了，多穿点儿衣服。', 'Tiānqì lěng le, duō chuān diǎnr yīfu.', 'Trời lạnh rồi, mặc thêm chút quần áo đi.'],
    ],
  },

  // ---- Bài 6: 我会说汉语
  {
    l: 6,
    p: '会 + động từ (kỹ năng)',
    m: 'Biết ~ (nhờ học hoặc luyện tập)',
    f: 'Chủ ngữ + 会 / 不会 + Động từ',
    n: 'Khác với 能 (có điều kiện/khả năng thực hiện), 会 chỉ kỹ năng đã học được.',
    ex: [
      ['我会说汉语，不会写汉字。', 'Wǒ huì shuō Hànyǔ, bú huì xiě Hànzì.', 'Tôi biết nói tiếng Trung, chưa biết viết chữ Hán.'],
      ['你会做中国菜吗？', 'Nǐ huì zuò Zhōngguócài ma?', 'Bạn biết nấu món Trung Quốc không?'],
    ],
  },
  {
    l: 6,
    p: 'Chủ ngữ + 很 + tính từ',
    m: '~ rất ... (câu vị ngữ tính từ)',
    f: 'Chủ ngữ + 很 + Tính từ (Phủ định: 不 + Tính từ)',
    n: 'Tính từ làm vị ngữ không dùng 是, mà thường có phó từ mức độ như 很 đứng trước để câu tự nhiên.',
    ex: [
      ['我妈妈做的菜很好吃。', 'Wǒ māma zuò de cài hěn hǎochī.', 'Món mẹ tôi nấu rất ngon.'],
      ['这个汉字不难，很好写。', 'Zhège Hànzì bù nán, hěn hǎo xiě.', 'Chữ Hán này không khó, rất dễ viết.'],
    ],
  },
  {
    l: 6,
    p: '怎么 + động từ',
    m: 'Làm thế nào, ra sao?',
    f: 'Chủ ngữ + 怎么 + Động từ？',
    n: 'Đặt 怎么 ngay trước động từ để hỏi cách thức thực hiện.',
    ex: [
      ['这个汉字怎么读？', 'Zhège Hànzì zěnme dú?', 'Chữ Hán này đọc thế nào?'],
      ['你的名字怎么写？', 'Nǐ de míngzi zěnme xiě?', 'Tên của bạn viết như thế nào?'],
    ],
  },

  // ---- Bài 7: 今天几号
  {
    l: 7,
    p: 'Cách nói ngày, tháng, thứ',
    m: 'Tháng X ngày Y, thứ Z',
    f: 'Số + 月 + Số + 号/日 + 星期 + Số (Chủ nhật: 星期日 / 星期天)',
    n: 'Thứ tự thời gian tiếng Trung đi từ lớn đến nhỏ: Năm → Tháng → Ngày → Thứ.',
    ex: [
      ['今天是十月八号，星期三。', 'Jīntiān shì shí yuè bā hào, xīngqīsān.', 'Hôm nay là ngày 8 tháng 10, thứ Tư.'],
      ['明天星期天，我不去学校。', 'Míngtiān xīngqītiān, wǒ bú qù xuéxiào.', 'Ngày mai Chủ nhật, tôi không đến trường.'],
    ],
  },
  {
    l: 7,
    p: 'Đi đâu làm gì (câu liên động)',
    m: 'Đi (đến nơi) làm gì',
    f: 'Chủ ngữ + 去 / 来 + Nơi chốn + Động từ',
    n: 'Không thêm từ nối ở giữa địa điểm và hành động.',
    ex: [
      ['我去书店买书。', 'Wǒ qù shūdiàn mǎi shū.', 'Tôi đến hiệu sách mua sách.'],
      ['明天下午他去医院看病。', 'Míngtiān xiàwǔ tā qù yīyuàn kànbìng.', 'Chiều mai anh ấy đi bệnh viện khám bệnh.'],
    ],
  },

  // ---- Bài 8: 我想喝茶
  {
    l: 8,
    p: '想 + động từ',
    m: 'Muốn ~ (dự định, mong muốn nhẹ)',
    f: 'Chủ ngữ + 想 / 不想 + Động từ',
    n: '想 mang sắc thái nhẹ nhàng, lịch sự hơn 要.',
    ex: [
      ['我想喝一杯茶。', 'Wǒ xiǎng hē yì bēi chá.', 'Tôi muốn uống một cốc trà.'],
      ['下午我想去商店买水果。', 'Xiàwǔ wǒ xiǎng qù shāngdiàn mǎi shuǐguǒ.', 'Buổi chiều tôi muốn đi cửa hàng mua hoa quả.'],
    ],
  },
  {
    l: 8,
    p: 'Số từ + lượng từ + danh từ',
    m: 'Đếm sự vật (cái, quyển, cốc...)',
    f: 'Số + 个 / 本 / 件 / 块 + Danh từ',
    n: 'Số 2 đi với lượng từ dùng 两 (liǎng), không dùng 二 (èr): 两个人, 两本书.',
    ex: [
      ['我想买两个苹果和一本书。', 'Wǒ xiǎng mǎi liǎng ge píngguǒ hé yì běn shū.', 'Tôi muốn mua hai quả táo và một quyển sách.'],
      ['这件衣服多少钱？— 一百块。', 'Zhè jiàn yīfu duōshao qián? — Yìbǎi kuài.', 'Chiếc áo này bao nhiêu tiền? — 100 tệ.'],
    ],
  },

  // ---- Bài 9: 你儿子在哪儿工作
  {
    l: 9,
    p: '在 + địa điểm (+ động từ)',
    m: 'Ở đâu / Làm gì tại đâu',
    f: 'Chủ ngữ + 在 + Nơi chốn (+ Động từ)',
    n: 'Trạng ngữ nơi chốn 在... luôn đứng TRƯỚC động từ, khác với tiếng Việt.',
    ex: [
      ['我儿子在医院工作。', 'Wǒ érzi zài yīyuàn gōngzuò.', 'Con trai tôi làm việc ở bệnh viện.'],
      ['小猫在椅子下面。', 'Xiǎo māo zài yǐzi xiàmiàn.', 'Con mèo nhỏ ở dưới cái ghế.'],
      ['你在哪儿学习汉语？', 'Nǐ zài nǎr xuéxí Hànyǔ?', 'Bạn học tiếng Trung ở đâu?'],
    ],
  },

  // ---- Bài 10: 我能坐这儿吗
  {
    l: 10,
    p: 'Địa điểm + 有 + danh từ',
    m: 'Ở (nơi nào) có (cái gì)',
    f: 'Nơi chốn + 有 / 没有 + Danh từ',
    n: 'Phủ định của 有 luôn dùng 没(有), tuyệt đối không dùng *不有.',
    ex: [
      ['桌子上有一台电脑和两本书。', 'Zhuōzi shàng yǒu yì tái diànnǎo hé liǎng běn shū.', 'Trên bàn có một cái máy tính và hai quyển sách.'],
      ['房间里没有人。', 'Fángjiān lǐ méiyǒu rén.', 'Trong phòng không có ai.'],
    ],
  },
  {
    l: 10,
    p: '能 / 可以 + động từ + 吗？',
    m: 'Có thể ~ không? (xin phép, hỏi khả năng)',
    f: 'Chủ ngữ + 能 / 可以 + Động từ + 吗？',
    n: 'Từ chối lịch sự thường dùng 不可以 hoặc 不好意思, ít dùng 不能.',
    ex: [
      ['请问，我能坐这儿吗？', 'Qǐngwèn, wǒ néng zuò zhèr ma?', 'Xin hỏi, tôi có thể ngồi đây không?'],
      ['你可以帮我一下吗？', 'Nǐ kěyǐ bāng wǒ yíxià ma?', 'Bạn có thể giúp tôi một chút không?'],
    ],
  },

  // ---- Bài 11: 现在几点
  {
    l: 11,
    p: 'Cách nói giờ (点, 分, 半)',
    m: 'Mấy giờ mấy phút / giờ rưỡi',
    f: 'Số + 点 (+ Số + 分 / 半)',
    n: '2 giờ dùng 两点 (liǎng diǎn), 30 phút dùng 半 (bàn).',
    ex: [
      ['现在几点？— 现在八点半。', 'Xiànzài jǐ diǎn? — Xiànzài bā diǎn bàn.', 'Bây giờ mấy giờ? — Bây giờ 8 giờ rưỡi.'],
      ['我们上午九点十分上课。', 'Wǒmen shàngwǔ jiǔ diǎn shí fēn shàngkè.', 'Buổi sáng 9 giờ 10 phút chúng tôi vào lớp.'],
    ],
  },
  {
    l: 11,
    p: 'Thời gian đứng trước động từ',
    m: 'Làm gì vào lúc nào',
    f: 'Chủ ngữ + Thời gian + Động từ | Thời gian + Chủ ngữ + Động từ',
    n: 'Từ chỉ thời gian đứng trước động từ (có thể đứng trước hoặc sau chủ ngữ), không đặt ở cuối câu.',
    ex: [
      ['我中午十二点吃午饭。', 'Wǒ zhōngwǔ shíèr diǎn chī wǔfàn.', 'Tôi ăn trưa lúc 12 giờ trưa.'],
      ['明天晚上我们去看电影。', 'Míngtiān wǎnshang wǒmen qù kàn diànyǐng.', 'Tối mai chúng tôi đi xem phim.'],
    ],
  },

  // ---- Bài 12: 明天天气怎么样
  {
    l: 12,
    p: '怎么样 (hỏi tình hình, tính chất)',
    m: 'Thế nào, ra sao?',
    f: 'Chủ ngữ + 怎么样？',
    n: 'Dùng để hỏi thời tiết, sức khỏe, ý kiến về một sự việc hoặc món đồ.',
    ex: [
      ['明天天气怎么样？', 'Míngtiān tiānqì zěnmeyàng?', 'Thời tiết ngày mai thế nào?'],
      ['你觉得这件衣服怎么样？', 'Nǐ juéde zhè jiàn yīfu zěnmeyàng?', 'Bạn thấy chiếc áo này thế nào?'],
    ],
  },
  {
    l: 12,
    p: '太 + tính từ + 了',
    m: 'Quá ~, ~ lắm rồi!',
    f: '太 + Tính từ + 了 (Phủ định: 不太 + Tính từ)',
    n: 'Biểu thị mức độ cao hoặc cảm thán. Dạng phủ định 不太 không có 了.',
    ex: [
      ['今天太热了！', 'Jīntiān tài rè le!', 'Hôm nay nóng quá đi mất!'],
      ['这个包太贵了，不太便宜。', 'Zhège bāo tài guì le, bú tài piányi.', 'Cái túi này đắt quá, không rẻ lắm.'],
    ],
  },

  // ---- Bài 13: 他在学做中国菜呢
  {
    l: 13,
    p: '(正)在 + động từ (+ 呢)',
    m: 'Đang ~ (hành động đang diễn ra)',
    f: 'Chủ ngữ + 正在 / 在 + Động từ (+ 呢)',
    n: 'Phủ định hành động đang diễn ra dùng 没(有) ở trước động từ, không dùng 不.',
    ex: [
      ['他在学习做中国菜呢。', 'Tā zài xuéxí zuò Zhōngguócài ne.', 'Anh ấy đang học nấu món Trung Quốc đấy.'],
      ['妈妈正在打电话，你等一下吧。', 'Māma zhèngzài dǎ diànhuà, nǐ děng yíxià ba.', 'Mẹ đang gọi điện thoại, bạn đợi một chút nhé.'],
    ],
  },
  {
    l: 13,
    p: '吧 (trợ từ đề nghị, phỏng đoán)',
    m: '~ nhé, ~ đi, ~ nhỉ',
    f: 'Câu + 吧',
    n: 'Đặt cuối câu để đề nghị nhẹ nhàng hoặc xác nhận điều mình đoán.',
    ex: [
      ['我们一起去吃饭吧！', 'Wǒmen yìqǐ qù chīfàn ba!', 'Chúng mình cùng đi ăn cơm nhé!'],
      ['你累了，休息一下吧。', 'Nǐ lèi le, xiūxi yíxià ba.', 'Bạn mệt rồi, nghỉ ngơi một chút đi.'],
    ],
  },

  // ---- Bài 14: 她买了不少衣服
  {
    l: 14,
    p: '了 (hành động đã hoàn thành)',
    m: 'Đã ~ rồi (đặt sau động từ hoặc cuối câu)',
    f: 'Động từ + 了 (+ Số lượng + Tân ngữ) | Phủ định: 没(有) + Động từ',
    n: 'Khi phủ định hành động đã qua bằng 没(有), phải bỏ 了.',
    ex: [
      ['她买了不少衣服。', 'Tā mǎi le bùshǎo yīfu.', 'Cô ấy đã mua khá nhiều quần áo.'],
      ['昨天我没去商店，我去朋友家了。', 'Zuótiān wǒ méi qù shāngdiàn, wǒ qù péngyou jiā le.', 'Hôm qua tôi không đi cửa hàng, tôi đến nhà bạn rồi.'],
    ],
  },
  {
    l: 14,
    p: '都 (tất cả đều)',
    m: 'Đều (đặt trước động từ / tính từ)',
    f: 'Chủ ngữ số nhiều + 都 + Động từ / Tính từ',
    n: '都 luôn đứng trước động từ/tính từ, đứng sau chủ ngữ.',
    ex: [
      ['我们都是大学生。', 'Wǒmen dōu shì dàxuéshēng.', 'Chúng tôi đều là sinh viên đại học.'],
      ['这些水果都很好吃。', 'Zhèxiē shuǐguǒ dōu hěn hǎochī.', 'Những loại hoa quả này đều rất ngon.'],
    ],
  },

  // ---- Bài 15: 我是坐飞机来的
  {
    l: 15,
    p: '是……的 (nhấn mạnh thời gian, địa điểm, cách thức)',
    m: 'Là ~ (nhấn mạnh việc đã xảy ra khi nào, ở đâu, bằng gì)',
    f: 'Chủ ngữ + 是 + [Thời gian / Địa điểm / Cách thức] + Động từ + 的',
    n: 'Dùng cho sự việc đã hoàn thành; tân ngữ nếu là danh từ có thể đặt trước hoặc sau 的.',
    ex: [
      ['我是坐飞机来的。', 'Wǒ shì zuò fēijī lái de.', 'Tôi đi máy bay tới đấy.'],
      ['我们是在学校认识的。', 'Wǒmen shì zài xuéxiào rènshi de.', 'Chúng tôi quen nhau ở trường học đấy.'],
      ['他不是昨天回来的，是前天回来的。', 'Tā bú shì zuótiān huílai de, shì qiántiān huílai de.', 'Anh ấy không phải hôm qua mới về, mà là hôm kia.'],
    ],
  },
];
