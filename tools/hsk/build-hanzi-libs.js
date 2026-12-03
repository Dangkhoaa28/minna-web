/**
 * Đóng gói dữ liệu nét (hanzi-writer-data) và dữ liệu cấu tạo chữ (makemeahanzi dictionary.txt)
 * cho đúng các chữ có trong data/hanzi-zh.js, để web chạy offline bằng file://.
 *
 * Cách chạy (từ thư mục gốc của web):
 *   1. npm pack hanzi-writer-data  rồi giải nén vào thư mục tạm (có các file 字.json)
 *   2. tải https://raw.githubusercontent.com/skishore/makemeahanzi/master/dictionary.txt
 *   3. node tools/hsk/build-hanzi-libs.js <thư-mục-hanzi-writer-data/package> <dictionary.txt>
 * Kết quả: data/hanzi-writer-zh.js và data/makemeahanzi-zh.js
 */
'use strict';
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
let inputFile = 'data/hanzi-zh.js';
let suffix = '';
const positional = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--input' && args[i + 1]) { inputFile = args[++i]; }
  else if (args[i] === '--suffix' && args[i + 1]) { suffix = args[++i]; }
  else positional.push(args[i]);
}
const [writerDir, dictFile] = positional;
if (!writerDir || !dictFile) {
  console.error('Cách dùng: node tools/hsk/build-hanzi-libs.js <hanzi-writer-data/package> <dictionary.txt> [--input data/hanzi-zh-hsk4-6.js --suffix -hsk4-6]');
  process.exit(1);
}

global.window = {};
if (inputFile !== 'data/hanzi-zh.js' && fs.existsSync('data/hanzi-zh.js')) {
  require(path.resolve('data/hanzi-zh.js'));
}
const baseChars = new Set(Object.keys(window.HANZI_ZH || {}));
if (inputFile !== 'data/hanzi-zh.js') {
  window.HANZI_ZH = {};
  require(path.resolve(inputFile));
}
const chars = Object.keys(window.HANZI_ZH);

// 1) Dữ liệu nét cho hanzi-writer
const writer = {};
const missingWriter = [];
for (const ch of chars) {
  const file = path.join(writerDir, `${ch}.json`);
  if (!fs.existsSync(file)) { missingWriter.push(ch); continue; }
  writer[ch] = JSON.parse(fs.readFileSync(file, 'utf8'));
}
const writerVar = suffix
  ? `Object.assign(window.HANZI_WRITER_DATA=window.HANZI_WRITER_DATA||{},${JSON.stringify(writer)});\n`
  : `window.HANZI_WRITER_DATA=${JSON.stringify(writer)};\n`;
fs.writeFileSync(`data/hanzi-writer-zh${suffix}.js`,
  `/* Dữ liệu nét cho hanzi-writer, chỉ gồm chữ trong ${inputFile}.\n` +
  ' * Nguồn: hanzi-writer-data (chanind), giấy phép Arphic Public License: vendor/hanzi-writer-data.ARPHICPL.TXT\n' +
  ' * Sinh bằng tools/hsk/build-hanzi-libs.js. Dùng: HanziWriter.create(el, ch, { charDataLoader: (c, done) => done(window.HANZI_WRITER_DATA[c]) }) */\n' +
  writerVar);

// 2) Bộ thủ, cấu tạo, nguồn gốc chữ từ makemeahanzi (gồm cả các thành phần trực tiếp)
const dict = {};
for (const line of fs.readFileSync(dictFile, 'utf8').split('\n')) {
  if (!line.trim()) continue;
  const e = JSON.parse(line);
  dict[e.character] = e;
}
const want = new Set(chars);
for (const ch of chars) {
  const e = dict[ch];
  if (!e) continue;
  for (const c of [...(e.decomposition || '')]) if (dict[c]) want.add(c);
  if (e.radical && dict[e.radical]) want.add(e.radical);
  if (e.etymology) for (const k of ['semantic', 'phonetic']) if (e.etymology[k] && dict[e.etymology[k]]) want.add(e.etymology[k]);
}
const out = {};
for (const ch of want) {
  if (suffix && baseChars.has(ch)) continue;
  const e = dict[ch];
  if (!e) continue;
  const item = { def: e.definition || '', py: e.pinyin || [], dec: e.decomposition || '', rad: e.radical || '' };
  if (e.etymology) item.ety = e.etymology; // { type: pictographic|ideographic|pictophonetic, hint, semantic, phonetic }
  if (!window.HANZI_ZH[ch] && !baseChars.has(ch)) item.part = 1; // chỉ là thành phần, không phải chữ HSK
  out[ch] = item;
}
const mmahVar = suffix
  ? `Object.assign(window.MMAH_ZH=window.MMAH_ZH||{},${JSON.stringify(out)});\n`
  : `window.MMAH_ZH=${JSON.stringify(out)};\n`;
fs.writeFileSync(`data/makemeahanzi-zh${suffix}.js`,
  `/* Bộ thủ, cấu tạo và nguồn gốc chữ (dùng cho "💡 Cách nhớ"), chỉ gồm chữ trong ${inputFile} và thành phần của chúng.\n` +
  ' * Nguồn: makemeahanzi dictionary.txt (skishore), giấy phép LGPL: vendor/makemeahanzi-LICENSE.txt (toàn văn LGPL: vendor/makemeahanzi-LGPL.txt)\n' +
  ' * Trường: def nghĩa tiếng Anh, py pinyin, dec cấu tạo (IDS), rad bộ thủ, ety {type, hint, semantic, phonetic}, part=1 nếu chỉ là thành phần.\n' +
  ' * Sinh bằng tools/hsk/build-hanzi-libs.js. */\n' +
  mmahVar);

console.log(`hanzi-writer: ${Object.keys(writer).length}/${chars.length} chữ, thiếu: ${missingWriter.join('') || 'không'}`);
console.log(`makemeahanzi: ${Object.keys(out).length} mục (${chars.filter((c) => dict[c]).length}/${chars.length} chữ HSK)`);
