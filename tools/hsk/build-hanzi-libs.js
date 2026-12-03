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

const [writerDir, dictFile] = process.argv.slice(2);
if (!writerDir || !dictFile) {
  console.error('Cách dùng: node tools/hsk/build-hanzi-libs.js <hanzi-writer-data/package> <dictionary.txt>');
  process.exit(1);
}

global.window = {};
require(path.resolve('data/hanzi-zh.js'));
const chars = Object.keys(window.HANZI_ZH);

// 1) Dữ liệu nét cho hanzi-writer
const writer = {};
const missingWriter = [];
for (const ch of chars) {
  const file = path.join(writerDir, `${ch}.json`);
  if (!fs.existsSync(file)) { missingWriter.push(ch); continue; }
  writer[ch] = JSON.parse(fs.readFileSync(file, 'utf8'));
}
fs.writeFileSync('data/hanzi-writer-zh.js',
  '/* Dữ liệu nét cho hanzi-writer, chỉ gồm chữ trong data/hanzi-zh.js.\n' +
  ' * Nguồn: hanzi-writer-data (chanind), giấy phép Arphic Public License: vendor/hanzi-writer-data.ARPHICPL.TXT\n' +
  ' * Sinh bằng tools/hsk/build-hanzi-libs.js. Dùng: HanziWriter.create(el, ch, { charDataLoader: (c, done) => done(window.HANZI_WRITER_DATA[c]) }) */\n' +
  'window.HANZI_WRITER_DATA=' + JSON.stringify(writer) + ';\n');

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
  const e = dict[ch];
  if (!e) continue;
  const item = { def: e.definition || '', py: e.pinyin || [], dec: e.decomposition || '', rad: e.radical || '' };
  if (e.etymology) item.ety = e.etymology; // { type: pictographic|ideographic|pictophonetic, hint, semantic, phonetic }
  if (!window.HANZI_ZH[ch]) item.part = 1; // chỉ là thành phần, không phải chữ HSK
  out[ch] = item;
}
fs.writeFileSync('data/makemeahanzi-zh.js',
  '/* Bộ thủ, cấu tạo và nguồn gốc chữ (dùng cho "💡 Cách nhớ"), chỉ gồm chữ trong data/hanzi-zh.js và thành phần của chúng.\n' +
  ' * Nguồn: makemeahanzi dictionary.txt (skishore), giấy phép LGPL: vendor/makemeahanzi-LICENSE.txt (toàn văn LGPL: vendor/makemeahanzi-LGPL.txt)\n' +
  ' * Trường: def nghĩa tiếng Anh, py pinyin, dec cấu tạo (IDS), rad bộ thủ, ety {type, hint, semantic, phonetic}, part=1 nếu chỉ là thành phần.\n' +
  ' * Sinh bằng tools/hsk/build-hanzi-libs.js. */\n' +
  'window.MMAH_ZH=' + JSON.stringify(out) + ';\n');

console.log(`hanzi-writer: ${Object.keys(writer).length}/${chars.length} chữ, thiếu: ${missingWriter.join('') || 'không'}`);
console.log(`makemeahanzi: ${Object.keys(out).length} mục (${chars.filter((c) => dict[c]).length}/${chars.length} chữ HSK)`);
