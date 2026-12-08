// Dữ liệu Bài 0: Pinyin và thanh điệu cho người mới bắt đầu (tiếng Trung HSK).
// Mọi từ trong quiz đều có file âm thanh cục bộ trong data/audio-zh.js.
window.PINYIN_LESSON_ZH = {
  screens: [
    {
      id: 'intro',
      title: '1. Pinyin là gì?',
      subtitle: 'Chữ La-tinh ghi cách đọc chữ Hán',
      body: '<p>Mỗi chữ Hán thường đọc thành <b>1 âm tiết</b> gồm 3 phần:</p>'
        + '<div class="py-formula">'
        + '<span class="badge badge-lg badge-outline">Phụ âm đầu</span>'
        + '<span>+</span>'
        + '<span class="badge badge-lg badge-outline">Vần</span>'
        + '<span>+</span>'
        + '<span class="badge badge-lg badge-primary">Thanh điệu</span>'
        + '</div>'
        + '<p class="text-sm opacity-80 mt-2">Ví dụ: <b>hǎo</b> = phụ âm <code>h</code> + vần <code>ao</code> + thanh 3 (dấu ˇ). Nhờ pinyin, bạn đọc được ngay cả khi chưa nhớ mặt chữ.</p>',
      examples: [
        { zh: '你', py: 'nǐ', vi: 'bạn' },
        { zh: '好', py: 'hǎo', vi: 'tốt, khỏe' },
      ],
    },
    {
      id: 'tones',
      title: '2. Bốn thanh điệu & thanh nhẹ',
      subtitle: 'Cùng âm "ma", đổi thanh là đổi nghĩa hoàn toàn',
      showToneChart: true,
      body: '<p>Tiếng Trung có <b>4 thanh chính</b> và <b>1 thanh nhẹ</b> (không dấu). So nhanh với tiếng Việt:</p>'
        + '<ul class="list-disc pl-5 text-sm space-y-1 mt-2">'
        + '<li><b class="py-t1">Thanh 1 (mā)</b>: ngang và <b>cao, giữ đều</b> (cao hơn thanh ngang tiếng Việt).</li>'
        + '<li><b class="py-t2">Thanh 2 (má)</b>: đi lên rõ, gần giống <b>dấu sắc</b>.</li>'
        + '<li><b class="py-t3">Thanh 3 (mǎ)</b>: hạ xuống thấp rồi nhích lên, gần giống <b>dấu hỏi</b>.</li>'
        + '<li><b class="py-t4">Thanh 4 (mà)</b>: rơi mạnh từ cao xuống, gần giống <b>dấu nặng nhưng dứt khoát</b>.</li>'
        + '<li><b class="py-t5">Thanh nhẹ (ma)</b>: đọc nhẹ, ngắn, không nhấn giọng.</li>'
        + '</ul>',
      examples: [
        { zh: '妈妈', py: 'māma', vi: 'mẹ (thanh 1 + thanh nhẹ)' },
        { zh: '麻', py: 'má', vi: 'cây gai, tê (thanh 2)' },
        { zh: '马', py: 'mǎ', vi: 'con ngựa (thanh 3)' },
        { zh: '骂', py: 'mà', vi: 'mắng (thanh 4)' },
        { zh: '吗', py: 'ma', vi: 'không? (thanh nhẹ)' },
      ],
    },
    {
      id: 'initials',
      title: '3. Phụ âm đầu dễ nhầm',
      subtitle: 'Bật hơi, uốn lưỡi và đầu lưỡi',
      body: '<div class="grid gap-2 text-sm">'
        + '<div class="p-2.5 rounded-box bg-base-200"><b>Nhóm bật hơi (b/p, d/t, g/k):</b> <code>b, d, g</code> không bật hơi; <code>p, t, k</code> đẩy luồng hơi mạnh (đặt tờ giấy trước miệng sẽ thấy bay).</div>'
        + '<div class="p-2.5 rounded-box bg-base-200"><b>Nhóm uốn lưỡi (zh, ch, sh, r):</b> cong đầu lưỡi lên chạm vòm miệng trên.</div>'
        + '<div class="p-2.5 rounded-box bg-base-200"><b>Nhóm đầu lưỡi (z, c, s):</b> đầu lưỡi chạm mặt sau răng trên; <code>c</code> bật hơi mạnh.</div>'
        + '<div class="p-2.5 rounded-box bg-base-200"><b>Nhóm mặt lưỡi (j, q, x):</b> mặt lưỡi nâng lên, miệng hơi dẹt; <code>q</code> bật hơi.</div>'
        + '</div>',
      examples: [
        { zh: '八', py: 'bā', vi: 'số 8 (b không bật hơi)' },
        { zh: '怕', py: 'pà', vi: 'sợ (p bật hơi)' },
        { zh: '大', py: 'dà', vi: 'to, lớn (d)' },
        { zh: '他', py: 'tā', vi: 'anh ấy (t bật hơi)' },
        { zh: '高', py: 'gāo', vi: 'cao (g)' },
        { zh: '看', py: 'kàn', vi: 'nhìn (k bật hơi)' },
        { zh: '知', py: 'zhī', vi: 'biết (zh uốn lưỡi)' },
        { zh: '吃', py: 'chī', vi: 'ăn (ch uốn + bật hơi)' },
        { zh: '师', py: 'shī', vi: 'thầy (sh uốn lưỡi)' },
        { zh: '字', py: 'zì', vi: 'chữ (z đầu lưỡi)' },
        { zh: '次', py: 'cì', vi: 'lần (c bật hơi)' },
        { zh: '七', py: 'qī', vi: 'số 7 (q mặt lưỡi)' },
      ],
    },
    {
      id: 'finals',
      title: '4. Vần đặc biệt cần nhớ',
      subtitle: 'Âm tròn môi ü và chữ i đặc biệt',
      body: '<ul class="list-disc pl-5 text-sm space-y-1.5">'
        + '<li><b>ü</b>: đọc giống chữ <i>uy</i> nhưng tròn môi ngay từ đầu. Sau <code>j, q, x, y</code> thì bỏ 2 dấu chấm, viết thành <code>u</code> (vẫn đọc là <i>ü</i>!).</li>'
        + '<li><b>i sau zh/ch/sh/r/z/c/s</b>: không đọc là "i", mà kéo dài âm phụ âm phía trước (như <i>zhư, sư</i>).</li>'
        + '<li><b>er</b>: đọc như "ơ" rồi cong đầu lưỡi lên.</li>'
        + '</ul>',
      examples: [
        { zh: '绿', py: 'lǜ', vi: 'xanh lá (giữ ü)' },
        { zh: '女', py: 'nǚ', vi: 'nữ (giữ ü)' },
        { zh: '去', py: 'qù', vi: 'đi (viết u, đọc ü)' },
        { zh: '学', py: 'xué', vi: 'học (viết u, đọc ü)' },
        { zh: '知', py: 'zhī', vi: 'biết (i đặc biệt)' },
        { zh: '四', py: 'sì', vi: 'số 4 (i đặc biệt)' },
        { zh: '二', py: 'èr', vi: 'số 2 (vần er)' },
      ],
    },
    {
      id: 'sandhi',
      title: '5. Quy tắc biến thanh hay gặp',
      subtitle: 'Viết một đằng, đọc nối câu nhẹ nhàng hơn',
      body: '<ul class="list-disc pl-5 text-sm space-y-1.5">'
        + '<li><b>Hai thanh 3 đi liền (3 + 3 → 2 + 3):</b> chữ đầu đọc như thanh 2. Ví dụ: <b>你好</b> viết <code>nǐ hǎo</code>, đọc là <i>ní hǎo</i>.</li>'
        + '<li><b>不 (bù)</b> đứng trước thanh 4 đổi thành <b>bú</b> (ví dụ: <i>不是 bú shì</i>).</li>'
        + '<li><b>一 (yī)</b> đứng trước thanh 4 đổi thành <b>yí</b> (<i>一个 yí gè</i>), trước thanh 1/2/3 đổi thành <b>yì</b> (<i>一天 yì tiān</i>).</li>'
        + '</ul>',
      examples: [
        { zh: '你', py: 'nǐ', vi: 'thanh 3 gốc' },
        { zh: '好', py: 'hǎo', vi: 'thanh 3 gốc → 你好 đọc ní hǎo' },
        { zh: '不', py: 'bù', vi: 'đứng trước thanh 4 đọc bú' },
        { zh: '一', py: 'yī', vi: 'biến thành yí hoặc yì khi ghép' },
      ],
    },
    {
      id: 'typing',
      title: '6. Cách gõ pinyin trong app',
      subtitle: 'Gõ nhanh bằng bàn phím thường',
      body: '<p class="text-sm">Khi làm bài Kiểm tra nhanh trong app, bạn có thể gõ theo 3 cách đều được chấp nhận:</p>'
        + '<div class="grid gap-2 text-sm mt-2">'
        + '<div class="p-2.5 rounded-box bg-base-200"><b>1. Không dấu:</b> gõ <code>nihao</code> hoặc <code>ni hao</code> (nhanh nhất).</div>'
        + '<div class="p-2.5 rounded-box bg-base-200"><b>2. Kèm số thanh (1–4):</b> gõ <code>ni3hao3</code> (chính xác từng thanh).</div>'
        + '<div class="p-2.5 rounded-box bg-base-200"><b>3. Chữ ü thay bằng v:</b> gõ <code>lv</code> cho <b>lǜ</b> (绿), <code>nv</code> cho <b>nǚ</b> (女).</div>'
        + '</div>',
      examples: [
        { zh: '绿', py: 'lǜ', vi: 'gõ lv hoặc lv4 đều đúng' },
        { zh: '女', py: 'nǚ', vi: 'gõ nv hoặc nv3 đều đúng' },
      ],
    },
  ],
  quiz: [
    { type: 'tone', zh: '麻', py: 'má', vi: 'cây gai / tê', options: [1, 2, 3, 4], answer: 2 },
    { type: 'tone', zh: '马', py: 'mǎ', vi: 'con ngựa', options: [1, 2, 3, 4], answer: 3 },
    { type: 'tone', zh: '骂', py: 'mà', vi: 'mắng', options: [1, 2, 3, 4], answer: 4 },
    { type: 'tone', zh: '八', py: 'bā', vi: 'số 8', options: [1, 2, 3, 4], answer: 1 },
    { type: 'tone', zh: '买', py: 'mǎi', vi: 'mua', options: [1, 2, 3, 4], answer: 3 },
    { type: 'tone', zh: '卖', py: 'mài', vi: 'bán', options: [1, 2, 3, 4], answer: 4 },
    { type: 'tone', zh: '爬', py: 'pá', vi: 'trèo, bò', options: [1, 2, 3, 4], answer: 2 },
    { type: 'pick', zh: '知', py: 'zhī', vi: 'biết', options: ['zhī', 'zī', 'chī', 'jī'], answer: 'zhī' },
    { type: 'pick', zh: '去', py: 'qù', vi: 'đi', options: ['qù', 'cù', 'jù', 'xù'], answer: 'qù' },
    { type: 'pick', zh: '怕', py: 'pà', vi: 'sợ', options: ['bà', 'pà', 'dà', 'tà'], answer: 'pà' },
    { type: 'pick', zh: '次', py: 'cì', vi: 'lần', options: ['zì', 'cì', 'sì', 'chì'], answer: 'cì' },
    { type: 'pick', zh: '七', py: 'qī', vi: 'số 7', options: ['jī', 'qī', 'xī', 'chī'], answer: 'qī' },
    { type: 'pick', zh: '早', py: 'zǎo', vi: 'sớm', options: ['zǎo', 'cǎo', 'zhǎo', 'sǎo'], answer: 'zǎo' },
    { type: 'pick', zh: '绿', py: 'lǜ', vi: 'xanh lá', options: ['lǜ', 'lù', 'nǚ', 'nù'], answer: 'lǜ' },
  ],
};
