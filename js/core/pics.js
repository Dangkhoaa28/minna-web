/** Lõi đổi tên hình minh hoạ (emoji, ve-…, mb-…) thành đường dẫn SVG chung cho Minna và Chủ đề. */
(function (Minna) {
  'use strict';

  function twemojiName(emoji) {
    const s = String(emoji || '');
    const zwj = s.includes('\u200d');
    return [...s]
      .map((c) => c.codePointAt(0))
      .filter((cp) => zwj || cp !== 0xfe0f)
      .map((cp) => cp.toString(16))
      .join('-');
  }

  function fileName(pic) {
    const s = String(pic || '').trim();
    if (!s || s[0] === '#') return '';
    if (/^(ve|mb)-[a-z0-9-]+$/.test(s)) return s;
    return twemojiName(s);
  }

  function url(pic) {
    const name = fileName(pic);
    return name ? `vendor/pics/${name}.svg` : '';
  }

  function ofWord(idOrWord) {
    const lang = Minna.core && Minna.core.lang;
    if (lang && lang.getCode() !== 'ja') return '';
    const table = window.VOCAB_PICS;
    if (!table) return '';
    const id = typeof idOrWord === 'string' ? idOrWord : (idOrWord && idOrWord.id);
    return (id && table[id]) || '';
  }

  Minna.core.pics = { fileName, url, ofWord, twemojiName };
})(window.Minna);
