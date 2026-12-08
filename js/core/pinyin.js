/**
 * Chuẩn hoá và so sánh pinyin tiếng Trung.
 * Hỗ trợ gõ có dấu (nǐhǎo), gõ số thanh (ni3hao3), hoặc gõ không dấu (nihao).
 */
(function (Minna) {
  'use strict';

  const TONE_MAP = {
    'ā': ['a', 1], 'á': ['a', 2], 'ǎ': ['a', 3], 'à': ['a', 4],
    'ē': ['e', 1], 'é': ['e', 2], 'ě': ['e', 3], 'è': ['e', 4],
    'ī': ['i', 1], 'í': ['i', 2], 'ǐ': ['i', 3], 'ì': ['i', 4],
    'ō': ['o', 1], 'ó': ['o', 2], 'ǒ': ['o', 3], 'ò': ['o', 4],
    'ū': ['u', 1], 'ú': ['u', 2], 'ǔ': ['u', 3], 'ù': ['u', 4],
    'ǖ': ['u', 1], 'ǘ': ['u', 2], 'ǚ': ['u', 3], 'ǜ': ['u', 4],
    'ü': ['u', 0],
  };

  /** Tách chuỗi pinyin thành { base (chữ thường không dấu), tones (mảng thanh 1–4) }. */
  function parse(str) {
    const clean = String(str || '').toLowerCase().replace(/u:/g, 'u').replace(/v/g, 'u');
    let base = '';
    const tones = [];
    for (const ch of clean) {
      if (TONE_MAP[ch]) {
        const [letter, tone] = TONE_MAP[ch];
        base += letter;
        if (tone >= 1 && tone <= 4) tones.push(tone);
      } else if (ch >= 'a' && ch <= 'z') {
        base += ch;
      } else if (ch >= '1' && ch <= '4') {
        tones.push(Number(ch));
      }
      // Bỏ qua dấu cách, nháy đơn ', số 5/0 (thanh nhẹ) và ký tự phân cách.
    }
    return { base, tones };
  }

  /** Tạo các biến thể hợp lệ từ chuỗi chuẩn (vd: "shéi/shuí", "yǒu(yī)diǎnr"). */
  function expandExpected(expected) {
    const variants = [];
    for (const part of String(expected || '').split('/')) {
      const s = part.trim();
      if (!s) continue;
      variants.push(s.replace(/[()（）]/g, ''));
      if (/[()（）]/.test(s)) {
        variants.push(s.replace(/\([^)]*\)|（[^）]*）/g, ''));
      }
    }
    return variants;
  }

  /**
   * Kiểm tra `input` có khớp `expected` không.
   * - Nếu người học gõ không dấu thanh (nihao): so phần chữ cái không dấu.
   * - Nếu có dấu thanh (nǐhǎo) hoặc số thanh (ni3hao3): so cả chữ cái lẫn thứ tự thanh điệu.
   */
  function matches(input, expected) {
    const got = parse(input);
    if (!got.base) return false;
    for (const variant of expandExpected(expected)) {
      const exp = parse(variant);
      if (got.base !== exp.base) continue;
      if (got.tones.length === 0) return true;
      if (got.tones.length === exp.tones.length && got.tones.every((t, i) => t === exp.tones[i])) {
        return true;
      }
    }
    return false;
  }

  /** Trả về thanh điệu (1–4, hoặc 5 cho thanh nhẹ/không dấu) của một âm tiết pinyin. */
  function toneOf(syllable) {
    const s = String(syllable || '').toLowerCase().trim();
    for (const ch of s) {
      if (TONE_MAP[ch] && TONE_MAP[ch][1] >= 1 && TONE_MAP[ch][1] <= 4) return TONE_MAP[ch][1];
    }
    const m = /([1-5])\s*$/.exec(s);
    return m ? Number(m[1]) : 5;
  }

  /** Phân biệt lỗi gõ pinyin: chữ cái đúng nhưng sai thanh → 'tone'; sai chữ cái → 'read'. */
  function typeMistakeKind(word, typed) {
    const got = parse(typed);
    if (!got.base) return 'read';
    const expected = (word && word.reading) || '';
    for (const variant of expandExpected(expected)) {
      if (got.base === parse(variant).base) return 'tone';
    }
    return 'read';
  }

  Minna.core.pinyin = { parse, matches, toneOf, typeMistakeKind };
})(window.Minna);
