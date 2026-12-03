// Dữ liệu bộ thủ giản thể dùng cho chế độ tiếng Trung (tái sử dụng 214 bộ Khang Hy trong data/radicals.js).
// Tự động ánh xạ biến thể giản thể và liệt kê các chữ trong data/hanzi-zh.js theo từng bộ.
(function () {
  'use strict';

  const SIMP_OF = {
    '言': '讠', '金': '钅', '食': '饣', '糸': '纟', '見': '见', '貝': '贝',
    '車': '车', '長': '长', '門': '门', '頁': '页', '風': '风', '飛': '飞',
    '馬': '马', '魚': '鱼', '鳥': '鸟', '黃': '黄', '麥': '麦', '齒': '齿',
    '龍': '龙', '龜': '龟', '韋': '韦', '齊': '齐',
  };

  const ALIAS_TO_BASE = {
    '讠': '言', '钅': '金', '饣': '食', '纟': '糸', '见': '見', '贝': '貝',
    '车': '車', '长': '長', '门': '門', '页': '頁', '风': '風', '飞': '飛',
    '马': '馬', '鱼': '魚', '鸟': '鳥', '黄': '黃', '麦': '麥', '齿': '齒',
    '龙': '龍', '龟': '龜', '韦': '韋', '齐': '齊',
    '⺮': '竹', '⺼': '肉', '⺀': '冫', '⺌': '小', '乚': '乙', '乛': '乙', '丷': '八',
    '王': '玉', '衤': '衣', '礻': '示', '犭': '犬', '氵': '水', '氺': '水',
    '灬': '火', '忄': '心', '扌': '手', '攵': '攴', '刂': '刀', '亻': '人',
    '阝': '阜', '辶': '辵', '艹': '艸', '西': '襾', '覀': '襾', '耂': '老', '爫': '爪',
    '户': '戶', '母': '毋', '黄': '黃', '黑': '黒',
  };

  const baseList = window.RADICALS || [];
  const hanzi = window.HANZI_ZH || {};
  const byRad = {};

  for (const ch of Object.keys(hanzi)) {
    const r = hanzi[ch].rad;
    if (!r) continue;
    const key = ALIAS_TO_BASE[r] || r;
    (byRad[key] || (byRad[key] = [])).push(ch);
  }

  window.RADICALS_ZH = baseList.map((r) => {
    const simp = SIMP_OF[r.c] || '';
    const v = [simp, r.v].filter(Boolean).join(' ');
    const chars = (byRad[r.c] || []).slice().sort((a, b) => hanzi[a].lv - hanzi[b].lv);
    return { ...r, sv: simp, v: simp && !r.v.includes(simp) ? v : r.v, ks: chars.join('') };
  });
})();
