/**
 * Tải hình cho các emoji dùng trong data/topics-*.js vào vendor/pics/ (spec 021).
 * Ưu tiên Fluent Emoji kiểu Flat của Microsoft (giấy phép MIT, vendor/fluent-emoji.LICENSE);
 * emoji nào Fluent chưa có thì lấy Twemoji (CC-BY 4.0).
 * Chạy khi thêm từ hoặc đổi emoji trong file chủ đề:   node tools/topic-pics.js
 * Tên file = mã Unicode dạng hex nối bằng "-" (bỏ FE0F nếu emoji không có ZWJ 200D), giống hàm twemojiName trong app.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'vendor', 'pics');
const SRC = 'https://raw.githubusercontent.com/jdecked/twemoji/main/assets/svg/';
const FLUENT = 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/';
const FLUENT_TREE = 'https://api.github.com/repos/microsoft/fluentui-emoji/git/trees/main?recursive=1';

function twemojiName(emoji) {
  if (/^(ve|mb)-[a-z0-9-]+$/.test(String(emoji || ''))) return String(emoji); // hình tự vẽ hoặc Mulberry, không tải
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

/** Lập bảng emoji -> đường dẫn SVG kiểu Flat trong repo Fluent Emoji (đọc metadata.json của từng hình). */
async function fluentIndex(wanted) {
  const tree = await (await fetch(FLUENT_TREE)).json();
  const paths = tree.tree.map((t) => t.path);
  const flat = paths.filter((p) => /\/Flat\/[^/]+\.svg$/.test(p));
  const folders = [...new Set(paths.filter((p) => p.endsWith('/metadata.json')).map((p) => p.split('/')[1]))];
  const strip = (e) => String(e).replace(/\uFE0F/g, '');
  const need = new Set(wanted.map(strip));
  const index = new Map();
  for (const folder of folders) {
    const meta = await (await fetch(`${FLUENT}assets/${encodeURIComponent(folder)}/metadata.json`)).json().catch(() => null);
    if (!meta || !need.has(strip(meta.glyph))) continue;
    // Hình có màu da: dùng bản Default; còn lại: assets/<tên>/Flat/*.svg
    const svg = flat.find((p) => p.startsWith(`assets/${folder}/Default/`)) || flat.find((p) => p.startsWith(`assets/${folder}/Flat/`));
    if (svg) index.set(strip(meta.glyph), svg);
  }
  return index;
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const missing = collect().filter((e) => !fs.existsSync(path.join(OUT, `${twemojiName(e)}.svg`)));
  console.log('Cần tải:', missing.length, 'hình');
  if (!missing.length) return;
  const index = await fluentIndex(missing);
  for (const e of missing) {
    const name = twemojiName(e);
    const fluentPath = index.get(String(e).replace(/\uFE0F/g, ''));
    const url = fluentPath ? FLUENT + fluentPath.split('/').map(encodeURIComponent).join('/') : `${SRC}${name}.svg`;
    const res = await fetch(url);
    if (!res.ok) { console.error('KHÔNG CÓ HÌNH', e, name, res.status); continue; }
    fs.writeFileSync(path.join(OUT, `${name}.svg`), await res.text());
    console.log('Đã tải', e, name, fluentPath ? '(Fluent)' : '(Twemoji)');
  }
}

if (require.main === module) main();
module.exports = { twemojiName };
