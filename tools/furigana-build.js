// Tính sẵn furigana cho câu ví dụ ngữ pháp bằng kuromoji.js. Chạy: npm i kuromoji && node tools/furigana-build.js .
const path = require('path'), fs = require('fs'), vm = require('vm');
const kuromoji = require('kuromoji');
const app = process.argv[2];
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(app, 'data/grammar.js'), 'utf8'), ctx);
// Câu trong phần chi tiết tiếng Nhật (dạng câu, ví dụ thêm) và furigana đã có (giữ nguyên chỗ đã sửa tay).
const detailFile = path.join(app, 'data/grammar-ja-detail.js');
if (fs.existsSync(detailFile)) vm.runInContext(fs.readFileSync(detailFile, 'utf8'), ctx);
const furiFile = path.join(app, 'data/furigana.js');
if (fs.existsSync(furiFile)) vm.runInContext(fs.readFileSync(furiFile, 'utf8'), ctx);
const W = ctx.window;
const sets = Object.keys(W).filter((k) => k.startsWith('GRAMMAR') && Array.isArray(W[k]));
const sentences = new Set();
for (const k of sets) for (const g of W[k]) for (const [ja] of g.ex || []) sentences.add(ja);
for (const d of Object.values(W.GRAMMAR_JA_DETAIL || {})) {
  for (const f of d.forms || []) if (f) sentences.add(f[0]);
  for (const [ja] of d.x || []) sentences.add(ja);
}
const old = W.FURIGANA || {};
const hira = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const isKanji = (c) => /[一-鿿㐀-䶿々〆ヶ]/.test(c);
function align(surface, reading) {
  // Tách surface thành các đoạn kanji/kana, khớp bằng regex với cách đọc.
  const parts = surface.match(/[一-鿿㐀-䶿々〆ヶ]+|[^一-鿿㐀-䶿々〆ヶ]+/g);
  const re = new RegExp('^' + parts.map((p) => (isKanji(p[0]) ? '(.+?)' : `(${hira(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`)).join('') + '$');
  const m = hira(reading).match(re);
  if (!m) return `{${surface}|${hira(reading)}}`;
  return parts.map((p, i) => (isKanji(p[0]) ? `{${p}|${m[i + 1]}}` : p)).join('');
}
// Sửa vài cách đọc kuromoji hay sai trong ngữ cảnh học tiếng Nhật.
const FIX = { '{日本|にっぽん}': '{日本|にほん}', '{大勢|たいせい}': '{大勢|おおぜい}', '{通行止|つうこうど}': '{通行|つうこう}{止|ど}' };
kuromoji.builder({ dicPath: path.join(path.dirname(require.resolve('kuromoji')), '..', 'dict') }).build((err, t) => {
  if (err) throw err;
  const out = {};
  let n = 0;
  for (const s of sentences) {
    if (![...s].some(isKanji)) continue;
    if (old[s]) { out[s] = old[s]; n++; continue; }
    out[s] = t.tokenize(s).map((tok) => {
      const sf = tok.surface_form;
      if (![...sf].some(isKanji) || !tok.reading || tok.reading === '*') return sf;
      return align(sf, tok.reading);
    }).join('');
    for (const [a, b] of Object.entries(FIX)) out[s] = out[s].split(a).join(b);
    n++;
  }
  const head = '/* Furigana cho câu ví dụ ngữ pháp, tính sẵn bằng kuromoji.js (Apache-2.0, vendor/kuromoji.LICENSE).\n' +
    ' * Định dạng: {chữ Hán|cách đọc}. Tạo lại bằng tools/furigana-build.js; có thể sửa tay cách đọc sai ở đây. */\n';
  fs.writeFileSync(path.join(app, 'data/furigana.js'), head + 'window.FURIGANA = ' + JSON.stringify(out, null, 0).replace(/","/g, '",\n"') + ';\n');
  console.log('sentences', sentences.size, 'with kanji', n);
});
