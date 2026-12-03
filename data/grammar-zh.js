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

/** Ngữ pháp HSK 2 (chia theo 15 bài HSK Standard Course 2). */
window.GRAMMAR_ZH_HSK2 = [
  { l: 1, p: '要 / 想 (dự định)', m: 'Muốn / sắp, cần làm gì', f: 'Chủ ngữ + 要 + Động từ', n: '要 thể hiện ý muốn mạnh hoặc kế hoạch chắc chắn hơn 想.', ex: [['九月去北京旅游最好。', 'Jiǔ yuè qù Běijīng lǚyóu zuìhǎo.', 'Tháng 9 đi du lịch Bắc Kinh là tuyệt nhất.'], ['明天我要去机场接朋友。', 'Míngtiān wǒ yào qù jīchǎng jiē péngyou.', 'Ngày mai tôi phải ra sân bay đón bạn.']] },
  { l: 2, p: '每……都……', m: 'Mỗi ... đều ...', f: '每 + Lượng từ/Danh từ + 都 + Động từ', n: 'Cấu trúc nhấn mạnh tính đều đặn, không ngoại lệ.', ex: [['我每天六点起床去跑步。', 'Wǒ měi tiān liù diǎn qǐchuáng qù pǎobù.', 'Mỗi ngày tôi đều dậy lúc 6 giờ đi chạy bộ.'], ['每件衣服都很漂亮。', 'Měi jiàn yīfu dōu hěn piàoliang.', 'Mỗi chiếc áo đều rất đẹp.']] },
  { l: 3, p: 'Cụm chữ 的 (danh từ hóa)', m: 'Cái ~, người ~ (lược bỏ danh từ sau 的)', f: 'Tính từ / Đại từ / Động từ + 的', n: 'Dùng khi danh từ đã rõ trong ngữ cảnh.', ex: [['左边那个红色的是我的。', 'Zuǒbian nàge hóngsè de shì wǒ de.', 'Cái màu đỏ bên trái kia là của tôi.'], ['你喜欢喝热的还是冷的？', 'Nǐ xǐhuan hē rè de háishi lěng de?', 'Bạn thích uống đồ nóng hay đồ lạnh?']] },
  { l: 4, p: '是……的 (nhấn mạnh chủ thể/cách thức)', m: 'Là do ~ làm', f: 'Chủ ngữ + 是 + Người/Cách thức + Động từ + 的', n: 'Nhấn mạnh ai là người thực hiện hành động đã xảy ra.', ex: [['这个工作是他帮我介绍的。', 'Zhège gōngzuò shì tā bāng wǒ jièshào de.', 'Công việc này là anh ấy giới thiệu giúp tôi đấy.'], ['这块手表是我爸爸送的。', 'Zhè kuài shǒubiǎo shì wǒ bàba sòng de.', 'Chiếc đồng hồ này là bố tôi tặng đấy.']] },
  { l: 5, p: '就 (nhấn mạnh quyết định / sớm)', m: 'Thì, liền, cứ (quyết định nhanh)', f: '就 + Động từ / Số lượng', n: 'Cũng dùng để nhấn mạnh sự việc xảy ra sớm hơn dự kiến.', ex: [['就买这件吧，颜色很不错。', 'Jiù mǎi zhè jiàn ba, yánsè hěn búcuò.', 'Cứ mua chiếc này đi, màu sắc khá đẹp đấy.'], ['他七点就到教室了。', 'Tā qī diǎn jiù dào jiàoshì le.', 'Anh ấy 7 giờ đã đến phòng học rồi.']] },
  { l: 6, p: '怎么 + phủ định (tại sao không)', m: 'Sao lại không ~?', f: 'Chủ ngữ + 怎么 + 不/没 + Động từ？', n: 'Dùng để hỏi lý do với sắc thái ngạc nhiên.', ex: [['你怎么不吃了？不舒服吗？', 'Nǐ zěnme bù chī le? Bù shūfu ma?', 'Sao bạn không ăn nữa? Không khỏe à?'], ['他昨天怎么没来上课？', 'Tā zuótiān zěnme méi lái shàngkè?', 'Hôm qua sao anh ấy không đến lớp?']] },
  { l: 7, p: 'A 离 B + 远 / 近', m: 'A cách B (xa / gần)', f: 'Địa điểm A + 离 + Địa điểm B + 很远 / 很近 / 有多远', n: 'Không dùng 从 thay cho 离 khi nói khoảng cách tĩnh.', ex: [['你家离公司远吗？', 'Nǐ jiā lí gōngsī yuǎn ma?', 'Nhà bạn cách công ty có xa không?'], ['学校离地铁站很近。', 'Xuéxiào lí dìtiězhàn hěn jìn.', 'Trường học cách ga tàu điện ngầm rất gần.']] },
  { l: 8, p: '让 (khiến / cho phép)', m: 'Bảo, để, cho phép ai làm gì', f: 'A + 让 + B + Động từ', n: 'Dùng để nhờ, bảo hoặc biểu thị nguyên nhân.', ex: [['让我想想再告诉你。', 'Ràng wǒ xiǎngxiang zài gàosu nǐ.', 'Để tôi nghĩ kỹ rồi nói lại cho bạn biết.'], ['妈妈不让我晚上出去玩。', 'Māma bú ràng wǒ wǎnshang chūqù wán.', 'Mẹ không cho tôi đi chơi buổi tối.']] },
  { l: 9, p: 'Bổ ngữ kết quả (完, 懂, 到, 错)', m: 'Làm xong / hiểu / được / nhầm', f: 'Động từ + 完 / 懂 / 到 / 错 / 好', n: 'Phủ định dùng 没(有) + Động từ + Bổ ngữ kết quả.', ex: [['今天的题太多，我没做完。', 'Jīntiān de tí tài duō, wǒ méi zuòwán.', 'Đề hôm nay nhiều quá, tôi chưa làm xong.'], ['我听懂老师说的话了。', 'Wǒ tīngdǒng lǎoshī shuō de huà le.', 'Tôi nghe hiểu lời thầy giáo nói rồi.']] },
  { l: 10, p: '别……了 / 不要……了', m: 'Đừng ~ nữa', f: '别 / 不要 + Động từ + 了', n: 'Khuyên ngăn ai đó dừng hành động đang làm.', ex: [['别找了，手机在桌子上呢！', 'Bié zhǎo le, shǒujī zài zhuōzi shàng ne!', 'Đừng tìm nữa, điện thoại ở trên bàn kìa!'], ['太晚了，别看电视了。', 'Tài wǎn le, bié kàn diànshì le.', 'Muộn quá rồi, đừng xem tivi nữa.']] },
  { l: 11, p: 'So sánh với 比', m: 'A hơn B (tính chất / mức độ)', f: 'A + 比 + B + Tính từ (+ Số lượng / 一点儿 / 得多)', n: 'Không dùng 很 trước tính từ trong câu có 比.', ex: [['他比我大三岁。', 'Tā bǐ wǒ dà sān suì.', 'Anh ấy lớn hơn tôi 3 tuổi.'], ['今天比昨天凉快一点儿。', 'Jīntiān bǐ zuótiān liángkuai yìdiǎnr.', 'Hôm nay mát hơn hôm qua một chút.']] },
  { l: 12, p: 'Bổ ngữ trạng thái với 得', m: 'Làm gì thế nào (đánh giá mức độ)', f: 'Động từ + 得 + (很 / 太) + Tính từ', n: 'Nếu động từ có tân ngữ thì lặp lại động từ: 说汉语说得很好.', ex: [['你穿得太少了，小心感冒。', 'Nǐ chuān de tài shǎo le, xiǎoxīn gǎnmào.', 'Bạn mặc ít quá rồi, cẩn thận bị cảm đấy.'], ['他跑得很快。', 'Tā pǎo de hěn kuài.', 'Anh ấy chạy rất nhanh.']] },
  { l: 13, p: 'Động từ + 着 (trạng thái tiếp diễn)', m: 'Đang ở trạng thái ~', f: 'Động từ + 着 (+ Tân ngữ + 呢)', n: 'Khác 正在 (hành động đang diễn ra), 着 nhấn mạnh trạng thái giữ nguyên.', ex: [['门开着呢，请进吧。', 'Mén kāi zhe ne, qǐng jìn ba.', 'Cửa đang mở đấy, mời vào đi.'], ['他笑着跟我说话。', 'Tā xiào zhe gēn wǒ shuōhuà.', 'Cô ấy cười và nói chuyện với tôi.']] },
  { l: 14, p: 'Động từ + 过 (kinh nghiệm)', m: 'Đã từng ~', f: 'Động từ + 过 (Phủ định: 没 + Động từ + 过)', n: 'Nhấn mạnh trải nghiệm từng có trong quá khứ.', ex: [['你看过那个电影吗？', 'Nǐ kàn guo nàge diànyǐng ma?', 'Bạn đã từng xem bộ phim đó chưa?'], ['我没吃过北京烤鸭。', 'Wǒ méi chī guo Běijīng kǎoyā.', 'Tôi chưa từng ăn vịt quay Bắc Kinh.']] },
  { l: 15, p: '虽然……，但是…… / 要……了', m: 'Tuy... nhưng... / Sắp sửa... rồi', f: '虽然 A，但是 B | 快要 / 就要 + V + 了', n: '虽然 và 但是 thường đi cặp; 要……了 diễn tả việc sắp xảy ra.', ex: [['虽然很累，但是我很开心。', 'Suīrán hěn lèi, dànshì wǒ hěn kāixīn.', 'Tuy rất mệt nhưng tôi rất vui.'], ['新年就要到了，祝你快乐！', 'Xīnnián jiùyào dào le, zhù nǐ kuàilè!', 'Năm mới sắp đến rồi, chúc bạn vui vẻ!']] },
];

/** Ngữ pháp HSK 3 (chia theo 20 bài HSK Standard Course 3). */
window.GRAMMAR_ZH_HSK3 = [
  { l: 1, p: 'Bổ ngữ kết quả phức hợp (好, 见, 清楚)', m: 'Làm xong xuôi / thấy / rõ', f: 'Động từ + 好 / 见 / 清楚', n: '好 nhấn mạnh làm xong và đạt yêu cầu.', ex: [['周末我打算把作业写好。', 'Zhōumò wǒ dǎsuàn bǎ zuòyè xiěhǎo.', 'Cuối tuần tôi định làm xong bài tập.'], ['我听清楚你说的话了。', 'Wǒ tīng qīngchu nǐ shuō de huà le.', 'Tôi nghe rõ lời bạn nói rồi.']] },
  { l: 2, p: 'Bổ ngữ khả năng (得 / 不)', m: 'Có thể / không thể làm được gì', f: 'Động từ + 得 / 不 + Bổ ngữ kết quả/xu hướng', n: 'Diễn tả khả năng đạt kết quả hay không.', ex: [['字太小，我看不清楚。', 'Zì tài xiǎo, wǒ kàn bù qīngchu.', 'Chữ nhỏ quá, tôi nhìn không rõ.'], ['今天的作业我做得完。', 'Jīntiān de zuòyè wǒ zuò de wán.', 'Bài tập hôm nay tôi làm hết được.']] },
  { l: 3, p: 'Nơi chốn + Động từ + 着 + Danh từ', m: 'Ở đâu có đặt/treo/để cái gì', f: 'Địa điểm + V + 着 + (Số lượng) + Danh từ', n: 'Miêu tả sự tồn tại tĩnh tại một vị trí.', ex: [['桌子上放着很多饮料。', 'Zhuōzi shàng fàng zhe hěnduō yǐnliào.', 'Trên bàn có đặt rất nhiều đồ uống.'], ['墙上挂着一张地图。', 'Qiáng shàng guà zhe yì zhāng dìtú.', 'Trên tường có treo một tấm bản đồ.']] },
  { l: 4, p: 'V1 + 着 + V2 (hai hành động cùng lúc)', m: 'Vừa V1 vừa V2 (V1 là trạng thái đi kèm)', f: 'Chủ ngữ + V1 + 着 + V2', n: 'V1 làm nền/tư thế cho hành động chính V2.', ex: [['她总是笑着跟客人说话。', 'Tā zǒngshì xiào zhe gēn kèrén shuōhuà.', 'Cô ấy luôn mỉm cười nói chuyện với khách.'], ['我们坐着聊天儿吧。', 'Wǒmen zuò zhe liáotiānr ba.', 'Chúng mình ngồi trò chuyện đi.']] },
  { l: 5, p: '越来越 + tính từ / động từ tâm lý', m: 'Càng ngày càng ~', f: 'Chủ ngữ + 越来越 + Adj / V tâm lý (+ 了)', n: 'Không dùng thêm 很 sau 越来越.', ex: [['我最近越来越胖了。', 'Wǒ zuìjìn yuèláiyuè pàng le.', 'Dạo này tôi càng ngày càng béo ra rồi.'], ['他的汉语水平越来越高了。', 'Tā de Hànyǔ shuǐpíng yuèláiyuè gāo le.', 'Trình độ tiếng Trung của anh ấy ngày càng cao rồi.']] },
  { l: 6, p: '越 A 越 B', m: 'Càng A càng B', f: '越 + V/Adj 1 + 越 + V/Adj 2', n: 'Diễn tả hai biến đổi tỉ lệ thuận với nhau.', ex: [['雨越下越大。', 'Yǔ yuè xià yuè dà.', 'Mưa càng lúc càng to.'], ['中文越学越有意思。', 'Zhōngwén yuè xué yuè yǒu yìsi.', 'Tiếng Trung càng học càng thấy thú vị.']] },
  { l: 7, p: 'Khoảng thời gian (thời lượng hành động)', m: 'Làm gì trong bao lâu', f: 'V + (了) + Thời lượng (+ 的 + Tân ngữ)', n: 'Nếu có 了 ở cuối câu là hành động vẫn tiếp tục đến hiện tại.', ex: [['我跟她都认识五年了。', 'Wǒ gēn tā dōu rènshi wǔ nián le.', 'Tôi và cô ấy quen nhau 5 năm rồi.'], ['他每天锻炼一个小时。', 'Tā měi tiān duànliàn yí ge xiǎoshí.', 'Anh ấy mỗi ngày tập thể dục 1 tiếng.']] },
  { l: 8, p: 'Đại từ nghi vấn dùng phiếm chỉ (哪儿…哪儿, 谁…谁)', m: 'Ai... người đó / Đâu... đó', f: 'Từ hỏi + ... + 就 + Từ hỏi + ...', n: 'Hai từ hỏi giống nhau lặp lại ở hai vế để chỉ sự tương ứng.', ex: [['你去哪儿，我就去哪儿。', 'Nǐ qù nǎr, wǒ jiù qù nǎr.', 'Bạn đi đâu, tôi đi đó.'], ['谁想去，谁就去吧。', 'Shéi xiǎng qù, shéi jiù qù ba.', 'Ai muốn đi thì người đó đi đi.']] },
  { l: 9, p: 'A 跟 B 一样 (+ tính từ)', m: 'A giống B / như nhau', f: 'A + 跟 / 和 + B + (不)一样 (+ Adj)', n: 'Dùng để so sánh bằng nhau.', ex: [['她的汉语说得跟中国人一样好。', 'Tā de Hànyǔ shuō de gēn Zhōngguórén yíyàng hǎo.', 'Tiếng Trung của cô ấy nói tốt như người Trung Quốc vậy.'], ['这两双鞋的颜色不一样。', 'Zhè liǎng shuāng xié de yánsè bù yíyàng.', 'Màu sắc của hai đôi giày này không giống nhau.']] },
  { l: 10, p: '不但……，而且……', m: 'Không những..., mà còn...', f: 'Chủ ngữ + 不但..., 而且... (hoặc 不但 S1..., 而且 S2...)', n: 'Cùng chủ ngữ thì 不但 đặt sau chủ ngữ; khác chủ ngữ thì đặt trước.', ex: [['数学比历史难多了，而且作业也多。', 'Shùxué bǐ lìshǐ nán duō le, érqiě zuòyè yě duō.', 'Toán khó hơn lịch sử nhiều, mà bài tập cũng nhiều nữa.'], ['她不但聪明，而且很努力。', 'Tā búdàn cōngmíng, érqiě hěn nǔlì.', 'Cô ấy không những thông minh mà còn rất chăm chỉ.']] },
  { l: 11, p: 'Câu chữ 把 (phần 1: kết quả)', m: 'Đem đối tượng xử lý thành trạng thái mới', f: 'S + 把 + O + V + 了 / Bổ ngữ kết quả', n: 'Tân ngữ sau 把 phải xác định; không dùng với động từ tâm lý hay 没有.', ex: [['别忘了把空调关了。', 'Bié wàng le bǎ kōngtiáo guān le.', 'Đừng quên tắt điều hòa nhé.'], ['请把灯打开。', 'Qǐng bǎ dēng dǎkāi.', 'Làm ơn bật đèn lên.']] },
  { l: 12, p: 'Câu chữ 把 (phần 2: vị trí 在/到/给)', m: 'Đặt/gửi/đưa cái gì đến đâu/cho ai', f: 'S + 把 + O + V + 在 / 到 / 给 + Địa điểm / Người', n: 'Phó từ phủ định (别, 没) đặt trước 把.', ex: [['把重要的东西放在我这儿吧。', 'Bǎ zhòngyào de dōngxi fàng zài wǒ zhèr ba.', 'Để đồ quan trọng ở chỗ tôi đi.'], ['我已经把护照给他了。', 'Wǒ yǐjīng bǎ hùzhào gěi tā le.', 'Tôi đã đưa hộ chiếu cho anh ấy rồi.']] },
  { l: 13, p: 'Bổ ngữ xu hướng đơn (来 / 去)', m: 'Đi về phía người nói (来) / ra xa (去)', f: 'Động từ + 来 / 去', n: '上, 下, 进, 出, 回, 过, 起 kết hợp với 来/去.', ex: [['我是走回来的。', 'Wǒ shì zǒu huílai de.', 'Tôi đi bộ về đấy.'], ['他刚下楼去了。', 'Tā gāng xià lóu qù le.', 'Anh ấy vừa đi xuống lầu rồi.']] },
  { l: 14, p: 'Bổ ngữ xu hướng kép (过来, 出来, 进去...)', m: 'Thực hiện hành động theo hướng cụ thể', f: 'S + (把 O) + V + 过来 / 出去 / 起来...', n: 'Tân ngữ chỉ nơi chốn đặt giữa xu hướng và 来/去: 走进教室来.', ex: [['你把水果拿过来吧。', 'Nǐ bǎ shuǐguǒ ná guòlái ba.', 'Bạn mang hoa quả qua đây đi.'], ['他跑进教室去了。', 'Tā pǎo jìn jiàoshì qù le.', 'Anh ấy chạy vào trong lớp học rồi.']] },
  { l: 15, p: '除了……以外，都 / 还……', m: 'Ngoài... ra thì tất cả đều / còn...', f: '除了 A (以外)，都 / 还 / 也 + ...', n: '都 = loại trừ A; 还/也 = bao gồm thêm cả ngoài A.', ex: [['除了小王以外，其他人都来了。', 'Chúle Xiǎo Wáng yǐwài, qítā rén dōu lái le.', 'Ngoài Tiểu Vương ra, những người khác đều đến rồi.'], ['除了数学，我还喜欢历史。', 'Chúle shùxué, wǒ hái xǐhuan lìshǐ.', 'Ngoài toán ra, tôi còn thích lịch sử nữa.']] },
  { l: 16, p: '如果……的话，就…… / V + 得 + mệnh đề', m: 'Nếu... thì... / Làm đến mức...', f: '如果 + Điều kiện (+ 的话)，就 + Kết quả', n: '的话 có thể lược bỏ nếu đã có 如果.', ex: [['如果明天下雨的话，我们就不去爬山了。', 'Rúguǒ míngtiān xià yǔ dehuà, wǒmen jiù bú qù páshān le.', 'Nếu ngày mai trời mưa thì chúng mình không đi leo núi nữa.'], ['我现在累得下了班就想睡觉。', 'Wǒ xiànzài lèi de xià le bān jiù xiǎng shuìjiào.', 'Giờ tôi mệt đến mức tan làm là chỉ muốn đi ngủ.']] },
  { l: 17, p: 'Lặp lại động từ (V一V / VV)', m: 'Làm thử một chút (nhẹ nhàng, ngắn gọn)', f: 'AA: 看看, 想想, 试试 | ABAB: 打扫打扫, 休息休息', n: 'Lặp lại động từ giúp câu nói tự nhiên, thân thiện hơn.', ex: [['你试试这双鞋合适不合适。', 'Nǐ shìshi zhè shuāng xié héshì bù héshì.', 'Bạn thử xem đôi giày này có vừa không.'], ['周末我们一起打扫打扫房间吧。', 'Zhōumò wǒmen yìqǐ dǎsǎo dǎsǎo fángjiān ba.', 'Cuối tuần chúng mình cùng dọn dẹp phòng một chút nhé.']] },
  { l: 18, p: '只要……，就……', m: 'Chỉ cần..., thì...', f: '只要 + Điều kiện，就 + Kết quả', n: 'Diễn tả điều kiện đủ (khác 只有...才... là điều kiện duy nhất).', ex: [['只要坚持练习，水平就会提高。', 'Zhǐyào jiānchí liànxí, shuǐpíng jiù huì tígāo.', 'Chỉ cần kiên trì luyện tập thì trình độ sẽ nâng cao.'], ['我相信只要努力，就一定能成功。', 'Wǒ xiāngxìn zhǐyào nǔlì, jiù yídìng néng chénggōng.', 'Tôi tin chỉ cần cố gắng thì nhất định sẽ thành công.']] },
  { l: 19, p: '出来 (nghĩa mở rộng: nhận ra / làm ra)', m: 'Nhìn ra, nghe ra, nghĩ ra, nhận ra', f: '看 / 听 / 想 / 认 + 出来 (Phủ định: 没...出来 / ...不出来)', n: 'Chỉ kết quả từ ẩn sang hiện, nhận biết được.', ex: [['你没看出来吗？她今天特别开心。', 'Nǐ méi kàn chūlái ma? Tā jīntiān tèbié kāixīn.', 'Bạn không nhận ra à? Hôm nay cô ấy vui đặc biệt đấy.'], ['我听出来这是谁的声音了。', 'Wǒ tīng chūlái zhè shì shéi de shēngyīn le.', 'Tôi nhận ra đây là giọng của ai rồi.']] },
  { l: 20, p: 'Câu bị động với 被', m: 'Bị / được (ai đó làm gì)', f: 'Đối tượng chịu tác động + 被 (+ Người/Vật gây ra) + Động từ + thành phần khác', n: 'Phủ định (没, 不) và động từ năng nguyện (能, 要) đặt trước 被.', ex: [['我被他的热情影响了。', 'Wǒ bèi tā de rèqíng yǐngxiǎng le.', 'Tôi bị sự nhiệt tình của anh ấy ảnh hưởng rồi.'], ['我的自行车被借走了。', 'Wǒ de zìxíngchē bèi jiè zǒu le.', 'Xe đạp của tôi bị mượn đi rồi.']] },
];
