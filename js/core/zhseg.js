/** Tách từ tiếng Trung theo từ điển và kiểm tra bài xếp chữ (thuần, không đụng DOM). */
(function (Minna) {
  'use strict';

  const PUNCT_RE = /[，。？！、—…,.?!;:"'“”‘’（）()《》〈〉\s]/g;
  const CJK_RE = /[\u4e00-\u9fff\u3400-\u4dbf]/;
  let cachedDict = null;

  function stripPunct(s) {
    return String(s || '').replace(PUNCT_RE, '');
  }

  function checkOrder(picked, ord) {
    if (!ord) return false;
    const raw = Array.isArray(picked)
      ? picked.map((x) => (typeof x === 'string' ? x : (x && x.t) || '')).join('')
      : String(picked || '');
    const got = stripPunct(raw);
    if (!got) return false;
    if (got === stripPunct(ord[1])) return true;
    const alts = ord[3];
    if (Array.isArray(alts)) {
      for (const alt of alts) {
        if (got === stripPunct(alt)) return true;
      }
    }
    return false;
  }

  function buildDict() {
    if (cachedDict) return cachedDict;
    const set = new Set();
    const isZh = Minna.core.lang && Minna.core.lang.getCode() === 'zh';
    if (isZh && Minna.core.vocab && Array.isArray(Minna.core.vocab.all)) {
      for (const w of Minna.core.vocab.all) {
        const k = w && w.kanji ? String(w.kanji).trim() : '';
        if (!k) continue;
        const clean = k.replace(/[（()）]/g, '');
        if (clean) set.add(clean);
        const short = k.replace(/（[^）]*）|\([^)]*\)/g, '');
        if (short) set.add(short);
      }
    }
    const audioWords = window.AUDIO_ZH && window.AUDIO_ZH.words;
    if (audioWords) {
      for (const k of Object.keys(audioWords)) {
        if (k) set.add(k);
      }
    }
    cachedDict = set;
    return set;
  }

  function segment(text, dict, names) {
    const s = String(text || '');
    const d = dict || buildDict();
    const nameSet = names instanceof Set ? names : new Set(names || []);
    const out = [];
    let i = 0;
    while (i < s.length) {
      if (!CJK_RE.test(s[i])) {
        out.push({ t: s[i], kind: 'punct' });
        i += 1;
        continue;
      }
      const maxLen = Math.min(4, s.length - i);
      let matched = null;
      for (let len = maxLen; len >= 1; len--) {
        const sub = s.slice(i, i + len);
        if (nameSet.has(sub)) {
          matched = { t: sub, kind: 'name' };
          break;
        }
      }
      if (!matched) {
        for (let len = maxLen; len >= 1; len--) {
          const sub = s.slice(i, i + len);
          if (d.has(sub)) {
            matched = { t: sub, kind: 'word' };
            break;
          }
        }
      }
      if (!matched) matched = { t: s[i], kind: 'char' };
      out.push(matched);
      i += matched.t.length;
    }
    return out;
  }

  Minna.core.zhseg = { stripPunct, checkOrder, buildDict, segment };
})(window.Minna);
