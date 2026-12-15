/**
 * Tải hình Twemoji (SVG, giấy phép CC-BY 4.0) cho các emoji dùng trong data/topics-*.js vào vendor/twemoji/.
 * Chạy khi thêm từ hoặc đổi emoji trong file chủ đề:   node tools/topic-pics.js
 * Tên file = mã Unicode dạng hex nối bằng "-" (bỏ FE0F nếu emoji không có ZWJ 200D), giống hàm twemojiName trong app.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'vendor', 'twemoji');
const SRC = 'https://raw.githubusercontent.com/jdecked/twemoji/main/assets/svg/';

function twemojiName(emoji) {
  const zwj = emoji.includes('‍');
  return [...emoji].map((c) => c.codePointAt(0)).filter((cp) => zwj || cp !== 0xfe0f).map((cp) => cp.toString(16)).join('-');
}

function collect() {
  global.window = {};
  const set = new Set();
  for (const f of fs.readdirSync(path.join(ROOT, 'data')).filter((n) => /^topics-.*\.js$/.test(n))) {
    eval(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));
  }
  for (const key of Object.keys(window)) {
    if (!/^TOPICS_/.test(key)) continue;
    for (const t of window[key]) {
      if (t.icon) set.add(t.icon);
      for (const line of t.words.split('\n')) {
        const pic = (line.split('|')[3] || '').trim();
        if (pic && pic[0] !== '#') set.add(pic);
      }
    }
  }
  return [...set];
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const missing = collect().filter((e) => !fs.existsSync(path.join(OUT, `${twemojiName(e)}.svg`)));
  console.log('Cần tải:', missing.length, 'hình');
  for (const e of missing) {
    const name = twemojiName(e);
    const res = await fetch(`${SRC}${name}.svg`);
    if (!res.ok) { console.error('KHÔNG CÓ HÌNH', e, name, res.status); continue; }
    fs.writeFileSync(path.join(OUT, `${name}.svg`), await res.text());
    console.log('Đã tải', e, name);
  }
}

if (require.main === module) main();
module.exports = { twemojiName };
