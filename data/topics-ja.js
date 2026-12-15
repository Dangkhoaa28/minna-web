// Từ vựng tiếng Nhật theo chủ đề (spec 020). Do Claude soạn, giáo viên duyệt và sửa thoải mái.
// Mỗi chủ đề: key (tên mã, không đổi), group (life = Đời sống, work = Công việc, nature = Thiên nhiên),
//   name (tên hiện trên app), icon (emoji đại diện), bg (màu nền thẻ chủ đề), words (danh sách từ).
// Mỗi dòng từ: kanji|cách đọc|nghĩa tiếng Việt|hình
//   - Để trống kanji nếu từ chỉ viết bằng kana.
//   - hình = một emoji (ảnh SVG ở vendor/pics/, Fluent Emoji Flat), hoặc tên hình tự vẽ dạng ve-ten-hinh (vendor/pics/ve-ten-hinh.svg),
//     hoặc mã màu #rrggbb (chủ đề Màu sắc),
//     hoặc để trống nếu từ không vẽ được (chỉ học bằng thẻ chữ, không vào trò chơi hình).
// QUAN TRỌNG: id thẻ gắn với vị trí dòng, nên chỉ THÊM TỪ Ở CUỐI chủ đề, không chèn giữa, không đổi thứ tự.
// Thêm emoji mới thì chạy: node tools/topic-pics.js (tải ảnh), python tools/tts_words.py (sinh MP3).
window.TOPICS_JA = [
{ key:'colors', group:'life', name:'Màu sắc', icon:'🎨', bg:'#fde2e4', words:`
赤|あか|màu đỏ|#d62828
青|あお|màu xanh dương|#1d4ed8
黄色|きいろ|màu vàng|#facc15
緑|みどり|màu xanh lá|#16a34a
白|しろ|màu trắng|#ffffff
黒|くろ|màu đen|#111111
茶色|ちゃいろ|màu nâu|#7c4a21
紫|むらさき|màu tím|#7e22ce
|ピンク|màu hồng|#f472b6
|オレンジ|màu cam|#f97316
灰色|はいいろ|màu xám|#9ca3af
水色|みずいろ|màu xanh nhạt|#7dd3fc
金色|きんいろ|màu vàng kim|#d4a017
銀色|ぎんいろ|màu bạc|#c0c0c0
紺色|こんいろ|màu xanh đậm (xanh than)|#1e2a5a
赤い|あかい|đỏ (tính từ)|🍎
青い|あおい|xanh (tính từ)|🐳
白い|しろい|trắng (tính từ)|☁️
黒い|くろい|đen (tính từ)|🐈‍⬛
色|いろ|màu sắc|🎨` },
{ key:'fruits', group:'life', name:'Trái cây', icon:'🍉', bg:'#fff1c9', words:`
林檎|りんご|quả táo|🍎
蜜柑|みかん|quả quýt|🍊
|バナナ|quả chuối|🍌
葡萄|ぶどう|quả nho|🍇
桃|もも|quả đào|🍑
苺|いちご|quả dâu tây|🍓
西瓜|すいか|quả dưa hấu|🍉
梨|なし|quả lê|🍐
|メロン|quả dưa lưới|🍈
|パイナップル|quả dứa|🍍
|レモン|quả chanh vàng|🍋
|マンゴー|quả xoài|🥭
|さくらんぼ|quả anh đào|🍒
|キウイ|quả kiwi|🥝
|ココナッツ|quả dừa|🥥
柿|かき|quả hồng|ve-kaki
|ドリアン|quả sầu riêng|ve-sau-rieng
果物|くだもの|hoa quả, trái cây|mb-fruit` },
{ key:'vegetables', group:'life', name:'Rau củ', icon:'🥕', bg:'#e6f4d7', words:`
人参|にんじん|cà rốt|🥕
玉ねぎ|たまねぎ|hành tây|🧅
|じゃがいも|khoai tây|🥔
|トマト|cà chua|🍅
胡瓜|きゅうり|dưa leo|🥒
茄子|なす|cà tím|🍆
|キャベツ|bắp cải|🥬
|とうもろこし|ngô, bắp|🌽
|ピーマン|ớt chuông|🫑
大蒜|にんにく|tỏi|🧄
茸|きのこ|nấm|🍄
唐辛子|とうがらし|ớt|🌶️
|ブロッコリー|súp lơ xanh|🥦
大根|だいこん|củ cải trắng|ve-cu-cai
野菜|やさい|rau củ|ve-rau-cu
豆|まめ|đậu|🫘
生姜|しょうが|gừng|🫚
葱|ねぎ|hành lá|mb-spring-onions` },
{ key:'animals', group:'nature', name:'Con vật', icon:'🦊', bg:'#dff3e4', words:`
犬|いぬ|con chó|🐕
猫|ねこ|con mèo|🐈
鳥|とり|con chim|🐦
魚|さかな|con cá|🐟
牛|うし|con bò|🐄
馬|うま|con ngựa|🐎
豚|ぶた|con lợn|🐖
鶏|にわとり|con gà|🐓
兎|うさぎ|con thỏ|🐇
猿|さる|con khỉ|🐒
熊|くま|con gấu|🐻
虎|とら|con hổ|🐅
象|ぞう|con voi|🐘
|ライオン|sư tử|🦁
|パンダ|gấu trúc|🐼
狐|きつね|con cáo|🦊
鼠|ねずみ|con chuột|🐁
蛇|へび|con rắn|🐍
亀|かめ|con rùa|🐢
羊|ひつじ|con cừu|🐑
蛙|かえる|con ếch|🐸
蝶|ちょう|con bướm|🦋
蚊|か|con muỗi|🦟
|キリン|hươu cao cổ|🦒
動物|どうぶつ|động vật|🐾` },
{ key:'nature', group:'nature', name:'Thiên nhiên', icon:'🌳', bg:'#e3f1e8', words:`
山|やま|núi|⛰️
川|かわ|sông|🏞️
海|うみ|biển|🌊
空|そら|bầu trời|⛅
木|き|cây|🌳
花|はな|hoa|🌸
森|もり|rừng|🌲
島|しま|đảo|🏝️
湖|みずうみ|hồ|ve-ho-nuoc
石|いし|hòn đá|🪨
火|ひ|lửa|🔥
太陽|たいよう|mặt trời|☀️
月|つき|mặt trăng|🌙
星|ほし|ngôi sao|⭐
草|くさ|cỏ|🌿
葉|は|lá cây|🍃
桜|さくら|hoa anh đào|ve-cay-sakura
砂|すな|cát|🏜️
地震|じしん|động đất|ve-dong-dat
自然|しぜん|thiên nhiên|ve-thien-nhien` },
{ key:'weather', group:'nature', name:'Thời tiết · mùa', icon:'⛅', bg:'#e0f2fe', words:`
晴れ|はれ|trời nắng|☀️
曇り|くもり|trời nhiều mây|☁️
雨|あめ|mưa|🌧️
雪|ゆき|tuyết|❄️
風|かぜ|gió|🌬️
雷|かみなり|sấm sét|⚡
台風|たいふう|bão|🌀
虹|にじ|cầu vồng|🌈
霧|きり|sương mù|🌫️
暑い|あつい|nóng (thời tiết)|🥵
寒い|さむい|lạnh (thời tiết)|🥶
天気予報|てんきよほう|dự báo thời tiết|ve-du-bao
天気|てんき|thời tiết|⛅
暖かい|あたたかい|ấm áp|ve-am-ap
涼しい|すずしい|mát mẻ|🎐
春|はる|mùa xuân|🌷
夏|なつ|mùa hè|🏖️
秋|あき|mùa thu|🍁
冬|ふゆ|mùa đông|⛄
季節|きせつ|mùa|ve-bon-mua` },
{ key:'body', group:'life', name:'Cơ thể người', icon:'🫀', bg:'#fbe7ef', words:`
頭|あたま|đầu|mb-head
顔|かお|mặt|🙂
目|め|mắt|👁️
耳|みみ|tai|👂
鼻|はな|mũi|👃
口|くち|miệng|👄
歯|は|răng|🦷
手|て|tay|✋
足|あし|chân|ve-chan
髪|かみ|tóc|mb-curly-hair
首|くび|cổ|mb-neck
肩|かた|vai|mb-shoulder
背中|せなか|lưng|mb-back
お腹|おなか|bụng|mb-stomach
指|ゆび|ngón tay|☝️
心臓|しんぞう|tim|🫀
脳|のう|não|🧠
骨|ほね|xương|🦴
体|からだ|cơ thể|mb-body-outline
腕|うで|cánh tay|💪
膝|ひざ|đầu gối|mb-knee
喉|のど|họng|mb-throat
舌|した|lưỡi|ve-luoi` },
{ key:'family', group:'life', name:'Gia đình', icon:'👨‍👩‍👧', bg:'#fdeedb', words:`
家族|かぞく|gia đình|ve-gia-dinh
父|ちち|bố (của mình)|👨
母|はは|mẹ (của mình)|👩
お父さん|おとうさん|bố (người khác, gọi bố)|ve-bo-goi
お母さん|おかあさん|mẹ (người khác, gọi mẹ)|ve-me-goi
兄|あに|anh trai (của mình)|ve-anh-minh
姉|あね|chị gái (của mình)|ve-chi-minh
お兄さん|おにいさん|anh trai (người khác)|ve-anh-trai
お姉さん|おねえさん|chị gái (người khác)|ve-chi-gai
弟|おとうと|em trai|👦
妹|いもうと|em gái|👧
祖父|そふ|ông (của mình)|👴
祖母|そぼ|bà (của mình)|👵
夫|おっと|chồng (của mình)|ve-chong
妻|つま|vợ (của mình)|ve-vo
息子|むすこ|con trai|ve-con-trai
娘|むすめ|con gái|ve-con-gai
子供|こども|trẻ con, con cái|🧒
赤ちゃん|あかちゃん|em bé|👶
両親|りょうしん|bố mẹ|ve-bo-me
兄弟|きょうだい|anh chị em|ve-anh-chi-em
親戚|しんせき|họ hàng|mb-family-2
孫|まご|cháu (của ông bà)|ve-chau
結婚|けっこん|kết hôn|💒` },
{ key:'food', group:'life', name:'Đồ ăn · thức uống', icon:'🍜', bg:'#fdebd3', words:`
ご飯|ごはん|cơm, bữa ăn|🍚
|パン|bánh mì|🍞
肉|にく|thịt|🍖
卵|たまご|trứng|🥚
牛乳|ぎゅうにゅう|sữa bò|🥛
水|みず|nước|💧
お茶|おちゃ|trà|🍵
|コーヒー|cà phê|☕
|ジュース|nước ép|🧃
|ビール|bia|🍺
お酒|おさけ|rượu sake, rượu|🍶
|ラーメン|mì ramen|🍜
寿司|すし|sushi|🍣
天ぷら|てんぷら|tempura|🍤
弁当|べんとう|cơm hộp|🍱
|カレー|cà ri|🍛
|ケーキ|bánh ngọt|🍰
|チーズ|phô mai|🧀
塩|しお|muối|🧂
砂糖|さとう|đường|mb-sugar-white
醤油|しょうゆ|nước tương|ve-nuoc-tuong
お菓子|おかし|bánh kẹo|🍬
|アイスクリーム|kem|🍦
|ハンバーガー|bánh hamburger|🍔
朝ご飯|あさごはん|bữa sáng|mb-breakfast-1
昼ご飯|ひるごはん|bữa trưa|mb-lunch-1
晩ご飯|ばんごはん|bữa tối|mb-dinner
美味しい|おいしい|ngon|😋
甘い|あまい|ngọt|mb-sweet
辛い|からい|cay|mb-spicy` },
{ key:'clothes', group:'life', name:'Quần áo · phụ kiện', icon:'👕', bg:'#e8eafc', words:`
服|ふく|quần áo|👕
|シャツ|áo sơ mi|mb-shirt
|ズボン|quần dài|👖
|スカート|váy ngắn|mb-skirt
|ワンピース|váy liền|👗
上着|うわぎ|áo khoác ngoài|mb-jacket
|コート|áo choàng, áo khoác|🧥
着物|きもの|kimono|👘
靴|くつ|giày|👞
靴下|くつした|tất, vớ|🧦
帽子|ぼうし|mũ|🧢
|ネクタイ|cà vạt|👔
眼鏡|めがね|kính mắt|👓
手袋|てぶくろ|găng tay|🧤
|マフラー|khăn quàng cổ|🧣
下着|したぎ|đồ lót|mb-pants
|スーツ|bộ vest|mb-suit-mans
|サンダル|dép xăng đan|👡
|ブーツ|ủng, bốt|👢
鞄|かばん|cái cặp, túi xách|👜
財布|さいふ|cái ví|👛
指輪|ゆびわ|nhẫn|💍
水着|みずぎ|đồ bơi|🩱
|パジャマ|đồ ngủ|mb-pyjamas
|セーター|áo len|mb-jumper
着ます|きます|mặc (áo)|mb-get-dressed-to
|はきます|mặc (quần, váy), đi (giày)|ve-mang-giay
|かぶります|đội (mũ)|mb-put-on-cap-to
|かけます|đeo (kính)|ve-deo-kinh` },
{ key:'home', group:'life', name:'Đồ vật trong nhà', icon:'🪑', bg:'#ece4f7', words:`
机|つくえ|cái bàn (làm việc)|mb-desk
椅子|いす|cái ghế|🪑
|ベッド|cái giường|🛏️
|ソファ|ghế sofa|🛋️
|テレビ|ti vi|📺
冷蔵庫|れいぞうこ|tủ lạnh|mb-fridge
洗濯機|せんたくき|máy giặt|mb-washing-machine
時計|とけい|đồng hồ|⏰
鏡|かがみ|cái gương|🪞
傘|かさ|cái ô, dù|☂️
鍵|かぎ|chìa khoá|🔑
窓|まど|cửa sổ|🪟
|ドア|cửa ra vào|🚪
電話|でんわ|điện thoại|☎️
箸|はし|đôi đũa|🥢
皿|さら|cái đĩa|🍽️
|コップ|cái cốc|🥛
|スプーン|cái thìa|🥄
|ナイフ|con dao|🔪
|やかん|ấm đun nước|🫖
電球|でんきゅう|bóng đèn|💡
|はさみ|cái kéo|✂️
|トイレ|nhà vệ sinh|🚽
|シャワー|vòi sen|🚿
石鹸|せっけん|xà phòng|🧼
|タオル|khăn tắm|mb-towel
|エアコン|máy điều hoà|ve-dieu-hoa
台所|だいどころ|nhà bếp|ve-27-18
部屋|へや|căn phòng|ve-can-phong
ゴミ箱|ごみばこ|thùng rác|🗑️
布団|ふとん|chăn đệm (futon)|ve-futon
歯ブラシ|はブラシ|bàn chải đánh răng|🪥` },
{ key:'school', group:'life', name:'Trường học · văn phòng phẩm', icon:'✏️', bg:'#fff4d6', words:`
学校|がっこう|trường học|🏫
教室|きょうしつ|lớp học|ve-lop-hoc
本|ほん|sách|📕
|ノート|vở|📓
辞書|じしょ|từ điển|📖
鉛筆|えんぴつ|bút chì|✏️
|ボールペン|bút bi|🖊️
消しゴム|けしゴム|cục tẩy|ve-cuc-tay
定規|じょうぎ|thước kẻ|📏
|ホッチキス|cái dập ghim|mb-stapler
|クリップ|kẹp giấy|📎
紙|かみ|giấy|📄
黒板|こくばん|bảng đen|mb-blackboard
宿題|しゅくだい|bài tập về nhà|ve-bai-tap
試験|しけん|kỳ thi|📝
授業|じゅぎょう|giờ học|ve-gio-hoc
教科書|きょうかしょ|sách giáo khoa|📚
地図|ちず|bản đồ|🗺️
|カレンダー|lịch|📅
|テープ|băng dính|mb-masking-tape
|のり|keo dán|mb-glue-stick
筆箱|ふでばこ|hộp bút|mb-pencil-case
留学生|りゅうがくせい|du học sinh|ve-du-hoc-sinh
大学|だいがく|đại học|🎓
図書館|としょかん|thư viện|ve-thu-vien
卒業|そつぎょう|tốt nghiệp|ve-tot-nghiep
質問|しつもん|câu hỏi|❓
答え|こたえ|câu trả lời|mb-answer
勉強|べんきょう|việc học|mb-study-to` },
{ key:'places', group:'life', name:'Nơi chốn trong thành phố', icon:'🏙️', bg:'#e7eef8', words:`
銀行|ぎんこう|ngân hàng|🏦
郵便局|ゆうびんきょく|bưu điện|🏣
病院|びょういん|bệnh viện|🏥
|スーパー|siêu thị|🛒
|コンビニ|cửa hàng tiện lợi|🏪
|レストラン|nhà hàng|ve-nha-hang
|ホテル|khách sạn|🏨
公園|こうえん|công viên|🌳
|デパート|trung tâm thương mại|🏬
映画館|えいがかん|rạp chiếu phim|🎬
美術館|びじゅつかん|bảo tàng mỹ thuật|🖼️
神社|じんじゃ|đền thần đạo|⛩️
お寺|おてら|chùa|🛕
交番|こうばん|đồn cảnh sát (chốt)|ve-29-26
市役所|しやくしょ|uỷ ban thành phố|🏛️
会社|かいしゃ|công ty|🏢
家|いえ|nhà|🏠
本屋|ほんや|hiệu sách|ve-hieu-sach
喫茶店|きっさてん|quán cà phê|☕
薬局|やっきょく|hiệu thuốc|ve-hieu-thuoc
|ガソリンスタンド|cây xăng|⛽
橋|はし|cây cầu|🌉
|アパート|căn hộ, nhà trọ|ve-27-17
大使館|たいしかん|đại sứ quán|ve-dai-su-quan
道|みち|con đường|🛣️
交差点|こうさてん|ngã tư|ve-nga-tu
町|まち|thị trấn, khu phố|🏘️` },
{ key:'transport', group:'life', name:'Giao thông', icon:'🚆', bg:'#e2e8f0', words:`
車|くるま|ô tô|🚗
電車|でんしゃ|tàu điện|🚃
新幹線|しんかんせん|tàu Shinkansen|🚄
|バス|xe buýt|🚌
|タクシー|taxi|🚕
自転車|じてんしゃ|xe đạp|🚲
|バイク|xe máy|🏍️
飛行機|ひこうき|máy bay|✈️
船|ふね|tàu thuyền|🚢
地下鉄|ちかてつ|tàu điện ngầm|🚇
信号|しんごう|đèn giao thông|🚦
駅|えき|nhà ga|🚉
空港|くうこう|sân bay|🛫
救急車|きゅうきゅうしゃ|xe cứu thương|🚑
消防車|しょうぼうしゃ|xe cứu hoả|🚒
|パトカー|xe cảnh sát|🚓
切符|きっぷ|vé|🎫
乗ります|のります|lên (xe, tàu)|mb-get-on-bus-to
降ります|おります|xuống (xe, tàu)|mb-get-off-bus-to
乗り換え|のりかえ|đổi tàu, chuyển tuyến|ve-doi-tau
運転|うんてん|lái xe|mb-drive-to
駐車場|ちゅうしゃじょう|bãi đỗ xe|🅿️` },
{ key:'sports', group:'life', name:'Thể thao · sở thích', icon:'⚽', bg:'#e0f5ee', words:`
|サッカー|bóng đá|⚽
野球|やきゅう|bóng chày|⚾
|テニス|quần vợt|🎾
|バスケットボール|bóng rổ|🏀
|バレーボール|bóng chuyền|🏐
水泳|すいえい|bơi lội|🏊
|ゴルフ|golf|⛳
|スキー|trượt tuyết|⛷️
|ジョギング|chạy bộ|🏃
柔道|じゅうどう|judo|🥋
空手|からて|karate|ve-karate
相撲|すもう|sumo|ve-sumo
卓球|たっきゅう|bóng bàn|🏓
|バドミントン|cầu lông|🏸
釣り|つり|câu cá|🎣
料理|りょうり|nấu ăn|🍳
音楽|おんがく|âm nhạc|🎵
歌|うた|bài hát|🎤
|ピアノ|đàn piano|🎹
|ギター|đàn ghi-ta|🎸
映画|えいが|phim|🎬
読書|どくしょ|đọc sách|📚
写真|しゃしん|ảnh, chụp ảnh|📷
旅行|りょこう|du lịch|🧳
|ゲーム|trò chơi điện tử|🎮
絵|え|tranh, vẽ tranh|🖼️
|ダンス|nhảy, khiêu vũ|💃
登山|とざん|leo núi|🧗
趣味|しゅみ|sở thích|ve-so-thich
試合|しあい|trận đấu|🏆` },
{ key:'jobs', group:'work', name:'Nghề nghiệp', icon:'🧑‍💼', bg:'#fde8d7', words:`
医者|いしゃ|bác sĩ|🧑‍⚕️
看護師|かんごし|y tá|mb-nurse-1b
先生|せんせい|giáo viên|🧑‍🏫
学生|がくせい|học sinh, sinh viên|🧑‍🎓
会社員|かいしゃいん|nhân viên công ty|🧑‍💼
|エンジニア|kỹ sư|🧑‍🔧
警察官|けいさつかん|cảnh sát|👮
消防士|しょうぼうし|lính cứu hoả|🧑‍🚒
料理人|りょうりにん|đầu bếp|🧑‍🍳
農家|のうか|nông dân|🧑‍🌾
歌手|かしゅ|ca sĩ|🧑‍🎤
画家|がか|hoạ sĩ|🧑‍🎨
運転手|うんてんしゅ|tài xế|mb-taxi-driver-1a
弁護士|べんごし|luật sư|🧑‍⚖️
店員|てんいん|nhân viên cửa hàng|ve-nhan-vien-cua-hang
大工|だいく|thợ mộc|mb-carpenter-1a
美容師|びようし|thợ làm tóc|💇
歯医者|はいしゃ|nha sĩ|ve-nha-si
銀行員|ぎんこういん|nhân viên ngân hàng|ve-nv-ngan-hang
科学者|かがくしゃ|nhà khoa học|🧑‍🔬
|パイロット|phi công|🧑‍✈️
公務員|こうむいん|công chức|ve-cong-chuc
社長|しゃちょう|giám đốc|ve-giam-doc
通訳|つうやく|phiên dịch (nói)|ve-phien-dich
仕事|しごと|công việc|💼` },
{ key:'it', group:'work', name:'IT · phần mềm', icon:'💻', bg:'#dde9fb', words:`
|パソコン|máy tính cá nhân|💻
|キーボード|bàn phím|⌨️
|マウス|chuột máy tính|ve-chuot
画面|がめん|màn hình|🖥️
|プログラム|chương trình|ve-chuong-trinh
|プログラマー|lập trình viên|🧑‍💻
|ソフトウェア|phần mềm|💿
|ハードウェア|phần cứng|ve-phan-cung
|サーバー|máy chủ|ve-may-chu
|データベース|cơ sở dữ liệu|ve-csdl
|ネットワーク|mạng|ve-mang
|パスワード|mật khẩu|🔒
|ファイル|tệp tin|📄
|フォルダ|thư mục|📁
|バグ|lỗi phần mềm (bug)|🐛
|テスト|kiểm thử|ve-kiem-thu
設計|せっけい|thiết kế|ve-thiet-ke
開発|かいはつ|phát triển (phần mềm)|ve-phat-trien
仕様|しよう|đặc tả, yêu cầu|ve-dac-ta
仕様書|しようしょ|tài liệu đặc tả|📑
納期|のうき|hạn giao hàng|ve-han-giao
保存|ほぞん|lưu|💾
削除|さくじょ|xoá|🗑️
検索|けんさく|tìm kiếm|🔍
入力|にゅうりょく|nhập (dữ liệu)|ve-nhap-lieu
出力|しゅつりょく|xuất (dữ liệu)|ve-xuat
更新|こうしん|cập nhật|🔄
|ログイン|đăng nhập|ve-dang-nhap
|アプリ|ứng dụng|📱
|クラウド|đám mây (cloud)|☁️
|セキュリティ|bảo mật|🛡️
|メール|thư điện tử|📧
会議|かいぎ|cuộc họp|ve-cuoc-hop
報告|ほうこく|báo cáo|📊
顧客|こきゃく|khách hàng|ve-khach-hang
要件定義|ようけんていぎ|xác định yêu cầu|ve-yeu-cau
基本設計|きほんせっけい|thiết kế cơ bản|ve-tk-co-ban
詳細設計|しょうさいせっけい|thiết kế chi tiết|ve-tk-chi-tiet
実装|じっそう|cài đặt, viết code|ve-viet-code
単体テスト|たんたいテスト|kiểm thử đơn vị|ve-test-don-vi
結合テスト|けつごうテスト|kiểm thử tích hợp|ve-test-tich-hop
不具合|ふぐあい|lỗi, trục trặc|ve-truc-trac
修正|しゅうせい|sửa (lỗi)|🛠️
進捗|しんちょく|tiến độ|ve-tien-do
見積もり|みつもり|báo giá, ước tính|🧾
工数|こうすう|công số (man-hour)|ve-cong-so
打ち合わせ|うちあわせ|buổi trao đổi, họp bàn|ve-hop-ban
|レビュー|review, rà soát|ve-review
|ソースコード|mã nguồn|ve-ma-nguon
|リリース|phát hành|🚀
本番環境|ほんばんかんきょう|môi trường chạy thật (production)|ve-moi-truong-that
|インストール|cài đặt (phần mềm)|ve-cai-dat
|ダウンロード|tải xuống|ve-tai-xuong
|アップロード|tải lên|ve-tai-len
|バックアップ|sao lưu|ve-sao-luu
|エラー|lỗi (error)|⚠️
|ブラウザ|trình duyệt|ve-trinh-duyet
|ユーザー|người dùng|👤
|プロジェクト|dự án|ve-du-an
人工知能|じんこうちのう|trí tuệ nhân tạo (AI)|🤖` },
{ key:'construction', group:'work', name:'Xây dựng', icon:'🏗️', bg:'#efe4d8', words:`
建設|けんせつ|xây dựng|ve-27-1
現場|げんば|công trường|ve-cong-truong
|ヘルメット|mũ bảo hộ|⛑️
安全帯|あんぜんたい|dây đai an toàn|ve-day-an-toan
|クレーン|cần cẩu|🏗️
|ショベルカー|máy xúc|ve-may-xuc
|トラック|xe tải|🚚
|はしご|cái thang|🪜
足場|あしば|giàn giáo|ve-gian-giao
|コンクリート|bê tông|mb-cement-mixer
鉄筋|てっきん|cốt thép|ve-cot-thep
|セメント|xi măng|ve-xi-mang
|れんが|gạch|🧱
木材|もくざい|gỗ (vật liệu)|🪵
|ハンマー|cái búa|🔨
|ドライバー|tua vít|🪛
|のこぎり|cái cưa|🪚
|ドリル|máy khoan|mb-drill-electric
|スコップ|cái xẻng|mb-spade
|ペンキ|sơn|🖌️
|ボルト|bu lông|🔩
|ねじ|đinh vít|mb-screw
釘|くぎ|cái đinh|mb-nail
図面|ずめん|bản vẽ|ve-ban-ve
測量|そくりょう|đo đạc|📏
溶接|ようせつ|hàn|ve-han
危険|きけん|nguy hiểm|⚠️
立入禁止|たちいりきんし|cấm vào|⛔
安全第一|あんぜんだいいち|an toàn là trên hết|ve-an-toan
作業員|さぎょういん|công nhân|👷
監督|かんとく|giám sát công trình|ve-giam-sat
朝礼|ちょうれい|họp đầu giờ sáng|ve-hop-sang
工事|こうじ|thi công|🚧
道具|どうぐ|dụng cụ|🧰
|ロープ|dây thừng|🪢
|シート|tấm bạt|ve-tam-bat` },
{ key:'factory', group:'work', name:'Nhà máy · sản xuất', icon:'🏭', bg:'#e9e6f2', words:`
工場|こうじょう|nhà máy|🏭
機械|きかい|máy móc|⚙️
製品|せいひん|sản phẩm|📦
部品|ぶひん|linh kiện|ve-linh-kien
材料|ざいりょう|nguyên liệu|ve-nguyen-lieu
組み立て|くみたて|lắp ráp|ve-lap-rap
検品|けんぴん|kiểm hàng|ve-kiem-hang
不良品|ふりょうひん|hàng lỗi|ve-hang-loi
包装|ほうそう|đóng gói|ve-dong-goi
出荷|しゅっか|xuất hàng|🚚
在庫|ざいこ|hàng tồn kho|ve-ton-kho
倉庫|そうこ|nhà kho|ve-nha-kho
|ライン|dây chuyền|ve-day-chuyen
作業|さぎょう|công việc, thao tác|ve-thao-tac
残業|ざんぎょう|làm thêm giờ|ve-lam-them
夜勤|やきん|ca đêm|ve-ca-dem
交代|こうたい|đổi ca|ve-doi-ca
休憩|きゅうけい|nghỉ giải lao|☕
安全靴|あんぜんぐつ|giày bảo hộ|ve-giay-bao-ho
作業服|さぎょうふく|quần áo bảo hộ|ve-ao-bao-ho
|マスク|khẩu trang|😷
|フォークリフト|xe nâng|ve-xe-nang
|ベルトコンベア|băng chuyền|ve-bang-chuyen
|ボタン|nút bấm|ve-nut-bam
|スイッチ|công tắc|mb-power-switch
電源|でんげん|nguồn điện|🔌
故障|こしょう|hỏng, sự cố|ve-su-co
点検|てんけん|kiểm tra (máy móc)|🔧
掃除|そうじ|dọn dẹp|🧹
整理整頓|せいりせいとん|sắp xếp gọn gàng|ve-gon-gang
報連相|ほうれんそう|báo cáo, liên lạc, thảo luận|ve-horenso
指示|しじ|chỉ thị, hướng dẫn|ve-chi-thi
手順|てじゅん|trình tự, quy trình|ve-trinh-tu
品質|ひんしつ|chất lượng|ve-chat-luong` },
{ key:'hospital', group:'life', name:'Bệnh viện · sức khoẻ', icon:'🏥', bg:'#fde4e1', words:`
病気|びょうき|bệnh|🤒
風邪|かぜ|cảm cúm|🤧
熱|ねつ|sốt|🌡️
咳|せき|ho|ve-ho
頭痛|ずつう|đau đầu|🤕
怪我|けが|vết thương|🩹
薬|くすり|thuốc|💊
注射|ちゅうしゃ|tiêm|💉
入院|にゅういん|nhập viện|🏥
退院|たいいん|xuất viện|ve-xuat-vien
受付|うけつけ|quầy tiếp nhận|ve-quay-tiep-nhan
保険証|ほけんしょう|thẻ bảo hiểm|💳
診察|しんさつ|khám bệnh|🩺
血|ち|máu|🩸
痛い|いたい|đau|😣
吐き気|はきけ|buồn nôn|🤢
|アレルギー|dị ứng|ve-di-ung
包帯|ほうたい|băng gạc|ve-bang-gac
体温計|たいおんけい|nhiệt kế|ve-nhiet-ke-kep
検査|けんさ|xét nghiệm|🔬
手術|しゅじゅつ|phẫu thuật|mb-operation
具合が悪い|ぐあいがわるい|không khoẻ|ve-khong-khoe
疲れます|つかれます|mệt|😩
休みます|やすみます|nghỉ ngơi|🛌
処方箋|しょほうせん|đơn thuốc|ve-don-thuoc
健康|けんこう|sức khoẻ|ve-suc-khoe
患者|かんじゃ|bệnh nhân|ve-benh-nhan` },
{ key:'kaigo', group:'work', name:'Điều dưỡng (介護)', icon:'🦽', bg:'#e6f0f9', words:`
介護|かいご|chăm sóc, điều dưỡng|ve-cham-soc
介護士|かいごし|nhân viên điều dưỡng|ve-dieu-duong
利用者|りようしゃ|người dùng dịch vụ (người được chăm sóc)|ve-nguoi-dung-dv
施設|しせつ|cơ sở (viện dưỡng lão)|ve-vien-duong-lao
車椅子|くるまいす|xe lăn|🦽
食事|しょくじ|bữa ăn|🍽️
入浴|にゅうよく|tắm|🛁
排泄|はいせつ|bài tiết (đi vệ sinh)|mb-toilet-go-to-the
|おむつ|bỉm, tã|mb-nappy
着替え|きがえ|thay quần áo|mb-change-clothes-to
歩行|ほこう|đi bộ|🚶
移乗|いじょう|chuyển chỗ (giường ↔ xe lăn)|ve-chuyen-cho
体位変換|たいいへんかん|đổi tư thế nằm|ve-doi-tu-the
血圧|けつあつ|huyết áp|ve-huyet-ap
転倒|てんとう|té ngã|mb-fall-over-to
見守り|みまもり|trông chừng|ve-trong-chung
声かけ|こえかけ|hỏi han, bắt chuyện|ve-hoi-han
記録|きろく|ghi chép|📝
申し送り|もうしおくり|bàn giao ca|ve-ban-giao-ca
杖|つえ|cây gậy|🦯
入れ歯|いれば|răng giả|ve-rang-gia
口腔ケア|こうくうケア|vệ sinh răng miệng|🪥
水分補給|すいぶんほきゅう|bổ sung nước|ve-bo-sung-nuoc
認知症|にんちしょう|chứng sa sút trí tuệ|ve-sa-sut-tri-tue
お年寄り|おとしより|người cao tuổi|👴
介助|かいじょ|hỗ trợ, giúp đỡ|ve-ho-tro
褥瘡|じょくそう|loét do nằm lâu|ve-loet
誤嚥|ごえん|sặc, nuốt nhầm|ve-sac` },
];
