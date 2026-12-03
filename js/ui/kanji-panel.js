/**
 * Ô học kanji: liệt kê kanji trong từ, vẽ thứ tự nét (KanjiVG),
 * hiện âm Hán Việt, nghĩa, âm on/kun, các thành phần và câu chuyện liên tưởng.
 */
(function (Minna) {
  'use strict';

  const { escapeHtml: esc } = Minna.core.utils;
  const lang = Minna.core.lang;
  const isZhMode = () => Boolean(lang && lang.getCode() === 'zh');
  const getKanjiMap = () => (isZhMode() ? (window.HANZI_ZH || {}) : (window.KANJI || {}));
  const t = (key, fallback) => (lang && lang.t ? lang.t(key) : fallback);
  const PARTS = window.KANJI_PARTS || {};
  const STROKE_SPEED = 90; // đơn vị chiều dài nét mỗi giây


  /** SVG thứ tự nét: nét mờ làm nền, nét đậm để vẽ dần. */
  function strokeSvg(paths, label) {
    const ghost = paths.map((p) => `<path class="g" d="${esc(p)}"/>`).join('');
    const strokes = paths.map((p) => `<path class="s" d="${esc(p)}"/>`).join('');
    return `<svg viewBox="0 0 109 109" role="img" aria-label="${esc(label)}">${ghost}${strokes}</svg>`;
  }

  /* ---------- Nguồn gốc chữ (hoạt hình Kanji alive) ---------- */

  /** Bảng màu cho các thành phần (khớp màu chữ trong danh sách thành phần). */
  const PART_COLORS = ['#2f9e44', '#e8590c', '#1c7ed6', '#c2255c', '#7048e8', '#0c8599'];
  const partColor = (i) => PART_COLORS[i % PART_COLORS.length];
  const RADICAL_ANIM = window.RADICAL_ANIM || {};
  /** Dạng biến thể của bộ → bộ gốc (亻→人, 氵→水…), lấy từ danh sách bộ thủ, để tìm hoạt hình. */
  const VARIANT_OF = (() => {
    const map = { '辶': '辵', '艹': '艸', '阝': '阜', '罒': '网', '𠂇': '又', '⺕': '又', '夂': '夊', '𠂉': '人', '⺧': '止',
      '龶': '生', '䒑': '艸', '⺍': '小', '开': '廾', '匸': '匚', 'レ': '方', '𧘇': '衣' };
    for (const r of window.RADICALS || []) for (const v of [...(r.v || '')]) if (v.trim() && !(v in map)) map[v] = r.c;
    return map;
  })();
  const SYMBOL_ANIM = window.SYMBOL_ANIM || {};
  /** Khóa hoạt hình cho một chữ / bộ (Kanji alive trước, rồi hình tự vẽ), hoặc '' nếu không có. */
  function animKey(ch) {
    if (RADICAL_ANIM[ch] || SYMBOL_ANIM[ch]) return ch;
    const base = VARIANT_OF[ch];
    return base && (RADICAL_ANIM[base] || SYMBOL_ANIM[base]) ? base : '';
  }
  const framesOf = (key) => RADICAL_ANIM[key] || SYMBOL_ANIM[key];
  /** Bộ phận ghép chưa có hình riêng → tách tiếp thành các bộ có hình. */
  const DECOMP = { '云': ['二', '厶'], '聿': ['又', '丨'], '也': ['虫'], '吾': ['五', '口'], '哥': ['口', '丁', '口'], '翟': ['羽', '隹'],
    '𠦝': ['十', '日', '十'], '𡗗': ['三', '人'], '帚': ['又', '冖', '巾'], '吏': ['一', '口', '乂'], '尺': ['尸', '乂'], '㑒': ['人', '一', '口'],
    '丙': ['一', '冂', '人'], '勿': ['勹', '丿'], '甬': ['フ', '用'], '昜': ['日', '一', '勿'], '关': ['䒑', '天'], '丂': ['一', '丁'], '𠂊': ['勹'] };
  /** Danh sách khóa hoạt hình để minh họa một bộ phận (tối đa 3). */
  function partKeys(p, depth = 0) {
    const k = animKey(p);
    if (k) return [k];
    if (depth > 2) return [];
    const sub = DECOMP[p] || (getKanjiMap()[p] && getKanjiMap()[p].c) || [];
    return [...new Set(sub.flatMap((q) => partKeys(q, depth + 1)))].slice(0, 3);
  }
  const animSvg = ([vb, body]) => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;
  const ANIM_CREDIT = `<div class="ranim-src">Hoạt hình: <a class="link" href="https://kanjialive.com" target="_blank" rel="noopener">Kanji alive</a> · <a class="link" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></div>`;

  /** Chữ tô màu: mỗi nét theo màu thành phần (`pc`: chuỗi chỉ số thành phần cho từng nét, '-' = nét chung). */
  function coloredGlyph(paths, pc, label, single) {
    const strokes = paths.map((p, i) => {
      const k = pc ? pc[i] : '0';
      const color = single || (k === '-' || k == null ? 'var(--kpic-neutral, #9aa3ad)' : partColor(Number(k)));
      return `<path d="${esc(p)}" stroke="${color}"/>`;
    }).join('');
    return `<svg viewBox="0 0 109 109" class="kpic-glyph" role="img" aria-label="${esc(label)}">${strokes}</svg>`;
  }

  /** Chữ ghép: chữ tô màu theo thành phần = hoạt hình nguồn gốc của từng bộ (chỉ khi ít nhất một bộ có hoạt hình). */
  function partsOriginHtml(ch, d) {
    const parts = d.c || [];
    const keys = parts.map((p) => partKeys(p));
    if (!keys.some((k) => k.length)) return '';
    const cards = parts.map((p, i) => {
      const info = PARTS[p] || [];
      const plays = keys[i].map((k) => `<div class="ranim-play ranim-sm" role="img" aria-label="Hình nguồn gốc ${esc(k)}">${framesOf(k).map(animSvg).join('')}</div>`).join('');
      return `<div class="kpic-part${keys[i].length > 1 ? ' kpic-wide' : ''}" style="--c:${partColor(i)}">
        ${plays ? `<div class="kpic-plays">${plays}</div>` : `<div class="kpic-char jp">${esc(p)}</div>`}
        <div class="jp kpic-name">${esc(p)}${keys[i].length > 1 ? `<span class="text-xs opacity-70"> = ${keys[i].map(esc).join(' + ')}</span>` : ''}</div><div class="text-xs opacity-80">${esc(info[1] || '')}</div></div>`;
    }).join('<span class="kpic-plus">+</span>');
    return `<div class="ranim mt-3">
      <div class="text-sm font-semibold mb-1">📜 Các bộ trong chữ này bắt nguồn từ hình gì</div>
      <div class="kpic-row">
        <div class="kpic-main">${coloredGlyph(d.p, d.pc, `Chữ ${ch} tô màu theo thành phần`)}</div>
        <span class="kpic-eq">=</span><div class="kpic-parts">${cards}</div>
      </div>${ANIM_CREDIT.replace('</div>', keys.flat().some((k) => !RADICAL_ANIM[k]) ? ' · có hình tự vẽ cho bộ Kanji alive không có</div>' : '</div>')}</div>`;
  }

  /** Chữ không có hoạt hình (chữ ký hiệu như 一, 二, 三): hiện chữ to tô màu theo thành phần. */
  function symbolHtml(ch, d) {
    const single = (d.c || []).length ? null : partColor(0);
    return `<div class="ranim mt-3">
      <div class="text-sm font-semibold mb-1">✍️ Chữ ký hiệu, không vẽ từ hình</div>
      <div class="kpic-row">
        <div class="kpic-main">${coloredGlyph(d.p, d.pc, `Chữ ${ch} tô màu theo thành phần`, single)}</div>
        <p class="text-sm opacity-80 flex-1">Người xưa dùng nét để ghi ý (như que tính, dấu hiệu), nên chữ này không có hình vẽ gốc. Xem cách nhớ bên dưới.</p>
      </div></div>`;
  }

  const SIMP_TO_TRAD = {
    '马': '馬', '鱼': '魚', '车': '車', '门': '門', '鸟': '鳥', '见': '見', '贝': '貝', '长': '長',
    '风': '風', '飞': '飛', '页': '頁', '书': '書', '东': '東', '电': '電', '两': '兩', '麦': '麥',
    '齿': '齒', '龙': '龍', '龟': '龜', '齐': '齊', '云': '雲', '买': '買', '卖': '賣', '开': '開',
    '关': '關', '时': '時', '说': '說', '读': '讀', '听': '聽', '写': '寫', '画': '畫', '国': '國',
    '学': '學', '体': '體', '会': '會', '来': '來', '气': '氣', '汉': '漢', '爱': '愛', '问': '問',
    '间': '間', '钱': '錢', '饭': '飯', '饮': '飲', '面': '麵', '对': '對', '错': '錯', '热': '熱',
  };

  /** Hoạt hình nguồn gốc (Kanji alive / hình tự vẽ) dùng chung cho cả Nhật và Trung. */
  function pictureSection(ch) {
    const direct = originHtml(ch, '📜 Nhìn hình nhớ chữ');
    if (direct) return direct;
    const trad = SIMP_TO_TRAD[ch];
    if (!trad) return '';
    const html = originHtml(trad, '📜 Nhìn hình nhớ chữ');
    if (!html) return '';
    return html.replace('</div>', `<div class="ranim-src">Hình gốc của dạng phồn thể ${esc(trad)}</div></div>`);
  }

  /** Hoạt hình nguồn gốc (Kanji alive): hình vẽ cổ → biến đổi → chữ ngày nay. Chỉ khi có trong data/radical-anim.js. */
  function originHtml(ch, title = '📜 Chữ này bắt nguồn từ hình gì') {
    const own = (window.SYMBOL_ANIM || {})[ch];
    const key = own ? '' : animKey(ch);
    if (!own && !key) return '';
    const frames = own || framesOf(key);
    const svg = animSvg;
    const labels = [own ? 'Hình liên tưởng' : 'Hình vẽ xưa', 'Biến đổi dần', 'Chữ ngày nay'];
    if (own) title = '📜 Nhìn hình nhớ chữ';
    return `<div class="ranim mt-3">
      <div class="text-sm font-semibold mb-1">${title}</div>
      <div class="ranim-row">
        <div class="ranim-play" role="img" aria-label="Hoạt hình chữ ${esc(ch)} từ hình vẽ xưa thành chữ ngày nay">${frames.map(svg).join('')}</div>
        <div class="ranim-steps">${frames.map((f, i) => `<figure>${svg(f)}<figcaption>${labels[i]}</figcaption></figure>`).join('<span class="ranim-arrow">→</span>')}</div>
      </div>
      ${own ? '<div class="ranim-src">Hình tự vẽ (Kanji alive không có hình cho chữ này)</div>' : ANIM_CREDIT}
    </div>`;
  }

  /** Vẽ lần lượt từng nét của `svg` bằng stroke-dashoffset. `setTimer` nhận id hẹn giờ để có thể hủy. */
  function animateStrokes(svg, setTimer = () => {}) {
    if (!svg) return;
    const paths = [...svg.querySelectorAll('path.s')];
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const p of paths) {
      const len = p.getTotalLength ? p.getTotalLength() : 100;
      p.style.transition = 'none';
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = reduceMotion ? 0 : len;
    }
    if (reduceMotion) return;
    let i = 0;
    const step = () => {
      if (i >= paths.length || !svg.isConnected) return;
      const p = paths[i++];
      const len = Number(p.style.strokeDasharray);
      const seconds = Math.max(0.25, len / STROKE_SPEED);
      p.getBoundingClientRect(); // ép trình duyệt áp dụng trạng thái ban đầu trước khi chuyển động
      p.style.transition = `stroke-dashoffset ${seconds}s linear`;
      p.style.strokeDashoffset = 0;
      setTimer(setTimeout(step, seconds * 1000 + 120));
    };
    setTimer(setTimeout(step, 200));
  }

  class KanjiPanel {
    /**
     * @param {HTMLElement} el
     * @param {{ title?: string }} [options]
     */
    constructor(el, { title = null } = {}) {
      this.el = el;
      this.title = title;
      this.word = null;
      this.selected = 0;
      this.timer = null;
      this.writer = null;
      this.quizWriter = null;
      this.currentChar = null;
      el.addEventListener('click', (e) => {
        const tab = e.target.closest('[data-kanji-index]');
        if (tab) {
          this.selected = Number(tab.dataset.kanjiIndex);
          this.render();
        } else if (e.target.closest('[data-action="replay"]')) {
          this.animate();
        } else if (e.target.closest('[data-action="hw-anim"]')) {
          if (this.writer) this.writer.animateCharacter();
        } else if (e.target.closest('[data-action="hw-quiz"]') || e.target.closest('[data-action="hw-retry"]')) {
          this.startQuiz(this.currentChar);
        } else {
          const radBtn = e.target.closest('[data-open-radical]');
          if (radBtn) {
            const rad = radBtn.dataset.openRadical;
            const inSession = (Minna.router && Minna.router.current === 'session') || this.el.closest('#hanzi-modal');
            if (inSession) {
              const list = window.RADICALS_ZH || window.RADICALS || [];
              const found = list.find((r) => r.c === rad || r.sv === rad || (r.v && r.v.includes(rad)));
              const box = this.el.querySelector('#kp-rad-inline');
              if (box && found) {
                box.hidden = false;
                box.innerHTML = `<span><b>Bộ ${esc(found.c)}${found.sv ? ` (${esc(found.sv)})` : ''} · ${esc(found.hv)}</b>: ${esc(found.vi)}${found.s ? ` — ${esc(found.s)}` : ''}</span>`;
              }
            } else if (Minna.views.radicals && Minna.views.radicals.openRadical) {
              Minna.views.radicals.openRadical(rad);
            }
          } else {
            const charBtn = e.target.closest('[data-open-char]');
            if (charBtn && Minna.ui.components && Minna.ui.components.openHanziModal) {
              Minna.ui.components.openHanziModal(charBtn.dataset.openChar);
            }
          }
        }
      });
    }

    /** Hiển thị kanji của một từ mới (null để làm trống ô). */
    show(word) {
      this.word = word;
      this.selected = 0;
      this.render();
    }

    kanjiOf(word) {
      const kanjiMap = getKanjiMap();
      const mmah = isZhMode() ? window.MMAH_ZH : null;
      return [...new Set([...(word.kanji || '')].filter((ch) => kanjiMap[ch] || (mmah && mmah[ch])))];
    }

    render() {
      clearTimeout(this.timer);
      const isZh = isZhMode();
      const kanjiMap = getKanjiMap();
      const panelTitle = this.title || t('kanjiPanelInWord', 'Học kanji trong từ này');
      const word = this.word;
      if (!word) return this.message('Chưa có thẻ nào.');
      const chars = this.kanjiOf(word);
      if (!chars.length) return this.message(t('noKanjiInWord', isZh ? 'Từ này không có chữ Hán.' : 'Từ này không có kanji.'));
      if (this.selected >= chars.length) this.selected = 0;

      const ch = chars[this.selected];
      let d = kanjiMap[ch];
      const list = (items) => (items.length ? items.map(esc).join('、') : '—');
      const tabs = chars.map((c, i) => `
        <button class="btn ${i === this.selected ? 'btn-primary' : 'btn-outline'} jp" data-kanji-index="${i}" aria-pressed="${i === this.selected}" aria-label="Chữ ${esc(c)}">${esc(c)}</button>`).join('');

      if (isZh) {
        if (!d) {
          const m = window.MMAH_ZH && window.MMAH_ZH[ch];
          const radList = window.RADICALS_ZH || window.RADICALS || [];
          const radInfo = radList.find((r) => r.c === ch || r.sv === ch || (r.v && r.v.includes(ch)));
          d = {
            hv: radInfo ? radInfo.hv : ch,
            vi: (radInfo && radInfo.vi) || (m && m.def) || '',
            py: (m && m.py) || '',
            rad: (m && m.rad) || (radInfo && radInfo.c) || '',
            p: (m && m.p) || [],
            s: (radInfo && radInfo.s) || '',
            e: '',
            parts: [],
          };
        }
        this.currentChar = ch;
        const hw = Minna.ui.hanziWriter;
        const useHw = hw && hw.hasData(ch);
        const wStat = Minna.core.progress && Minna.core.progress.writingOf && Minna.core.progress.writingOf(ch);
        const etyLabel = { 'tuong-hinh': 'Tượng hình', 'hoi-y': 'Hội ý', 'hinh-thanh': 'Hình thanh' }[d.e] || '';
        const tonedPy = Minna.ui.components && Minna.ui.components.tonedPinyinHtml
          ? Minna.ui.components.tonedPinyinHtml(d.py)
          : esc(d.py || '—');
        const parts = Array.isArray(d.parts) ? d.parts : [];
        const partsHtml = parts.length ? `<div class="kparts-zh">${parts.map((pt) => {
          const role = pt.role || 'hinh';
          const cls = role === 'nghia' ? 'kpart-nghia' : role === 'am' ? 'kpart-am' : 'kpart-hinh';
          const tag = role === 'nghia' ? 'nghĩa' : role === 'am' ? `âm${pt.py ? ` ${pt.py}` : ''}` : '';
          return `<button type="button" class="kpart-chip ${cls}" data-open-char="${esc(pt.c)}" title="Xem chữ ${esc(pt.c)}">
            <span class="jp">${esc(pt.c)}</span>
            ${pt.vi ? `<span>${esc(pt.vi)}</span>` : ''}
            ${tag ? `<span class="kpart-tag">${esc(tag)}</span>` : ''}
          </button>`;
        }).join('')}</div>` : '';
        const picHtml = pictureSection(ch);
        const memHtml = (d.s || d.sa)
          ? `<div class="alert mt-2 text-sm"><div><b>💡 Cách nhớ${etyLabel ? ` (${esc(etyLabel)})` : ''}:</b> ${esc(d.s || '')}${d.sa ? `<div class="kmem-sound">🔊 ${esc(d.sa)}</div>` : ''}</div></div>`
          : '';
        this.el.innerHTML = `
          <h3 class="card-title text-base mb-2">${esc(panelTitle)}</h3>
          <div class="ktabs">${tabs}</div>
          <div class="ksvg">
            ${useHw ? '<div class="hw-box" id="hw-preview"></div>' : strokeSvg(d.p, `Thứ tự nét chữ ${ch}`)}
            <div>
              <div class="hv">${esc(d.hv)}</div>
              <div class="kvi">${esc(d.vi)}</div>
              <p class="rd"><b>Pinyin</b> <span>${tonedPy}</span></p>
              <p class="rd"><b>Bộ thủ</b> <span>${d.rad ? `<button type="button" class="link link-primary" data-open-radical="${esc(d.rad)}">${esc(d.rad)}</button>` : '—'}</span></p>
              <p class="rd"><b>Số nét</b> ${d.p.length}</p>
            </div>
          </div>
          <div id="kp-rad-inline" class="alert mt-2 text-sm" hidden></div>
          <div class="mt-3 flex flex-wrap gap-2">
            ${useHw
              ? '<button class="btn btn-sm btn-outline" data-action="hw-anim">▶ Xem nét</button><button class="btn btn-sm btn-primary" data-action="hw-quiz">✍ Luyện viết</button>'
              : '<button class="btn btn-sm btn-outline" data-action="replay">↻ Xem lại cách viết</button>'}
          </div>
          <div id="hw-quiz-wrap" class="mt-3" hidden>
            <div class="hw-quiz-box" id="hw-quiz-box"></div>
            <div class="text-center text-sm mt-2" id="hw-quiz-msg">Viết từng nét vào ô trên (sai 3 lần sẽ gợi ý).</div>
          </div>
          ${wStat ? `<p class="text-xs opacity-70 mt-2">Luyện viết: tốt nhất ${wStat.best}/${wStat.total} nét · đã tập ${wStat.n} lần</p>` : ''}
          ${partsHtml}
          ${picHtml}
          ${memHtml}
          <div class="ranim-src mt-2">Thứ tự nét & bộ thủ: MakeMeAHanzi / Hanzi Writer (Arphic PL / LGPL)</div>`;
        if (useHw) {
          this.writer = hw.create(this.el.querySelector('#hw-preview'), ch, 150);
          if (this.writer) this.writer.animateCharacter();
        } else {
          this.animate();
        }
        return;
      }

      this.el.innerHTML = `
        <h3 class="card-title text-base mb-2">${esc(panelTitle)}</h3>
        <div class="ktabs">${tabs}</div>
        <div class="ksvg">
          ${strokeSvg(d.p, `Thứ tự nét chữ ${ch}`)}
          <div>
            <div class="hv">${esc(d.hv)}</div>
            <div class="kvi">${esc(d.vi)}</div>
            <p class="rd"><b>Âm on</b> <span>${list(d.on)}</span></p>
            <p class="rd"><b>Âm kun</b> <span>${list(d.kun.map((k) => k.replace('.', '・')))}</span></p>
            <p class="rd"><b>Số nét</b> ${d.p.length}</p>
          </div>
        </div>
        <div class="mt-3"><button class="btn btn-sm btn-outline" data-action="replay">↻ Xem lại cách viết</button></div>
        ${originHtml(ch) || partsOriginHtml(ch, d) || symbolHtml(ch, d)}
        ${this.partsHtml(ch, d)}
        <div class="alert mt-2 text-sm"><span><b>💡 Cách nhớ:</b> ${esc(d.s)}</span></div>`;
      this.animate();
    }

    /** Danh sách thành phần: chữ, âm Hán Việt (cách đọc) và nghĩa. */
    partsHtml(ch, d) {
      const parts = (d.c || []).filter((p) => PARTS[p]);
      const head = `<p class="mt-3 text-sm"><b>${esc(ch)}（${esc(d.hv)}）</b> – ${esc(d.vi)}</p>`;
      if (!parts.length) return `${head}<p class="text-sm opacity-70">Chữ đơn, không tách thành phần.</p>`;
      const items = (d.c || []).map((p, i) => [p, i]).filter(([p]) => PARTS[p]).map(([p, i]) => {
        const [hv, vi, rd] = PARTS[p];
        const name = [hv !== '—' ? hv : '', rd].filter(Boolean).join(' · ');
        return `<li><span class="jp text-lg font-bold" style="color:${partColor(i)}">${esc(p)}</span>${name ? ` <span class="opacity-70">（${esc(name)}）</span>` : ''}: ${esc(vi)}</li>`;
      }).join('');
      return `${head}<ul class="kparts text-sm">${items}</ul>`;
    }

    message(text) {
      const heading = this.title || t('kanjiPanelTitle', 'Học kanji');
      this.el.innerHTML = `<h3 class="card-title text-base mb-2">${esc(heading)}</h3><p class="opacity-70">${esc(text)}</p>`;
    }

    /** Vẽ lần lượt từng nét. */
    animate() {
      clearTimeout(this.timer);
      animateStrokes(this.el.querySelector('svg'), (t) => { this.timer = t; });
    }

    /** Mở ô luyện viết HanziWriter và chấm từng nét. */
    startQuiz(ch) {
      const hw = Minna.ui.hanziWriter;
      const wrap = this.el.querySelector('#hw-quiz-wrap');
      const box = this.el.querySelector('#hw-quiz-box');
      const msg = this.el.querySelector('#hw-quiz-msg');
      if (!hw || !hw.hasData(ch) || !wrap || !box || !msg) return;
      wrap.hidden = false;
      msg.innerHTML = 'Viết từng nét theo thứ tự vào ô trên (sai 3 lần sẽ gợi ý).';
      this.quizWriter = hw.create(box, ch, Math.max(160, Math.min(220, box.clientWidth || 200)));
      hw.startQuiz(this.quizWriter, ch, ({ correct, total }) => {
        if (Minna.core.progress && Minna.core.progress.recordWriting) {
          Minna.core.progress.recordWriting(ch, correct, total);
        }
        msg.innerHTML = `<span class="font-semibold text-success">Đúng ${correct}/${total} nét!</span>
          <button class="btn btn-xs btn-outline ml-2" data-action="hw-retry">Viết lại</button>`;
      });
    }
  }

  Minna.ui.KanjiPanel = KanjiPanel;
  Minna.ui.pictureSection = pictureSection;
  Minna.ui.strokes = { strokeSvg, animateStrokes, coloredGlyph, partColor, originHtml, pictureSection };
})(window.Minna);
