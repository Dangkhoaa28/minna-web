#!/usr/bin/env node
/**
 * Trích lọc file mp3 tiếng Trung từ audio-cmn (thư mục 24k-abr) cho các từ/chữ có trong app,
 * chép vào audio/zh/hsk/ và audio/zh/syllabs/, và sinh data/audio-zh.js.
 *
 * Cách chạy: node tools/hsk/build-audio.js [đường_dẫn_audio-cmn/24k-abr]
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '../..');
const DEFAULT_SRC = 'C:/Users/HP/.gemini/antigravity/brain/1085a93d-277f-4096-b8e1-cbea75b52a8b/scratch/audio-cmn/24k-abr';
const SRC = path.resolve(process.argv[2] || DEFAULT_SRC);
const OUT_DIR = path.join(ROOT, 'audio/zh');
const OUT_HSK = path.join(OUT_DIR, 'hsk');
const OUT_SYL = path.join(OUT_DIR, 'syllabs');
const OUT_JS = path.join(ROOT, 'data/audio-zh.js');

if (!fs.existsSync(SRC)) {
  console.error('Không tìm thấy thư mục nguồn:', SRC);
  process.exit(1);
}

const ctx = { window: {} };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of [
  'data/vocab-zh-hsk1.js', 'data/vocab-zh-hsk2.js', 'data/vocab-zh-hsk3.js',
  'data/vocab-zh-hsk4.js', 'data/vocab-zh-hsk5.js', 'data/vocab-zh-hsk6.js', 'data/vocab-zh-hsk7-9.js',
  'data/hanzi-zh.js', 'js/core/namespace.js', 'js/core/pinyin.js',
]) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
}

const { parse } = ctx.Minna.core.pinyin;
const wordSet = new Set();
const sylSet = new Set();
const hsk13Words = [];

for (const [lvKey, rawObj] of [
  [1, ctx.RAW_ZH_HSK1], [2, ctx.RAW_ZH_HSK2], [3, ctx.RAW_ZH_HSK3],
  [4, ctx.RAW_ZH_HSK4], [5, ctx.RAW_ZH_HSK5], [6, ctx.RAW_ZH_HSK6], [7, ctx.RAW_ZH_HSK7_9],
]) {
  for (const text of Object.values(rawObj || {})) {
    for (const line of text.split('\n')) {
      const [kanji = '', reading = ''] = line.split('|').map((s) => s.trim());
      if (!kanji) continue;
      wordSet.add(kanji);
      if (lvKey <= 3) hsk13Words.push({ lv: lvKey, kanji, reading });
    }
  }
}

for (const [ch, d] of Object.entries(ctx.HANZI_ZH || {})) {
  wordSet.add(ch);
  for (const py of String(d.py || '').split(/[,/]/)) {
    const p = parse(py.trim());
    if (p.base) {
      sylSet.add(`${p.base}${p.tones[0] || 5}`);
      if (p.tones[0]) sylSet.add(`${p.base}${p.tones[0]}`);
    }
  }
}

fs.mkdirSync(OUT_HSK, { recursive: true });
fs.mkdirSync(OUT_SYL, { recursive: true });

const words = {};
const srcHskDir = path.join(SRC, 'hsk');
for (const name of fs.readdirSync(srcHskDir)) {
  if (!name.startsWith('cmn-') || !name.endsWith('.mp3')) continue;
  const key = name.slice(4, -4);
  if (wordSet.has(key)) {
    fs.copyFileSync(path.join(srcHskDir, name), path.join(OUT_HSK, name));
    words[key] = 1;
  }
}

const syllables = {};
const srcSylDir = path.join(SRC, 'syllabs');
for (const name of fs.readdirSync(srcSylDir)) {
  if (!name.startsWith('cmn-') || !name.endsWith('.mp3')) continue;
  const key = name.slice(4, -4);
  if (sylSet.has(key)) {
    fs.copyFileSync(path.join(srcSylDir, name), path.join(OUT_SYL, name));
    syllables[key] = 1;
  }
}

const header = '// Danh sách file phát âm tiếng Trung có sẵn trong audio/zh/ (nguồn: hugolpz/audio-cmn 24k-abr, CC BY-SA 4.0).\n';
fs.writeFileSync(OUT_JS, `${header}window.AUDIO_ZH=${JSON.stringify({ words, syllables })};\n`, 'utf8');

function dirSize(dir) {
  let total = 0;
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    const st = fs.statSync(p);
    total += st.isDirectory() ? dirSize(p) : st.size;
  }
  return total;
}

const byLv = { 1: [0, 0], 2: [0, 0], 3: [0, 0] };
for (const w of hsk13Words) {
  byLv[w.lv][1] += 1;
  const chars = [...w.kanji];
  const hasWord = Boolean(words[w.kanji]);
  const hasSingleSyl = chars.length === 1 && (() => {
    const p = parse(w.reading.split(/[,/]/)[0] || '');
    return p.base && syllables[`${p.base}${p.tones[0] || 5}`];
  })();
  if (hasWord || hasSingleSyl) byLv[w.lv][0] += 1;
}

const h13Hit = byLv[1][0] + byLv[2][0] + byLv[3][0];
const h13All = byLv[1][1] + byLv[2][1] + byLv[3][1];
const bytes = dirSize(OUT_DIR);

console.log('words:', Object.keys(words).length, 'syllables:', Object.keys(syllables).length);
console.log('HSK 1:', `${byLv[1][0]}/${byLv[1][1]} (${((byLv[1][0] / byLv[1][1]) * 100).toFixed(1)}%)`);
console.log('HSK 2:', `${byLv[2][0]}/${byLv[2][1]} (${((byLv[2][0] / byLv[2][1]) * 100).toFixed(1)}%)`);
console.log('HSK 3:', `${byLv[3][0]}/${byLv[3][1]} (${((byLv[3][0] / byLv[3][1]) * 100).toFixed(1)}%)`);
console.log('HSK 1-3 tổng:', `${h13Hit}/${h13All} (${((h13Hit / h13All) * 100).toFixed(1)}%)`);
console.log('Dung lượng audio/zh/:', (bytes / (1024 * 1024)).toFixed(2), 'MB');
