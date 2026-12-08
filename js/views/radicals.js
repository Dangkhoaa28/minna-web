/**
 * Trang "Bộ thủ": 214 bộ thủ Khang Hy, chia theo số nét và nhóm bộ hay gặp.
 * Mỗi bộ: nét viết, Hán Việt, tên tiếng Nhật, nghĩa, dạng biến thể, mẹo nhớ
 * và các kanji trong app có chứa bộ đó. Học/ôn theo lịch, thẻ lưu với id "r:<số thứ tự>".
 */
(function (Minna) {
  'use strict';

  const { byId, escapeHtml: esc } = Minna.core.utils;
  const { progress, srs, lang } = Minna.core;
  const { strokeSvg, animateStrokes, originHtml } = Minna.ui.strokes;
  const { Grade } = srs;
  const isZh = lang && lang.getCode() === 'zh';
  const RADICALS = isZh ? (window.RADICALS_ZH || window.RADICALS || []) : (window.RADICALS || []);
  const KANJI = isZh ? (window.HANZI_ZH || {}) : (window.KANJI || {});

  const GROUPS = [
    { key: 'common', name: '⭐ Hay gặp', test: (r) => r.k === 1 },
    { key: 's12', name: '1–2 nét', test: (r) => r.st <= 2 },
    { key: 's3', name: '3 nét', test: (r) => r.st === 3 },
    { key: 's4', name: '4 nét', test: (r) => r.st === 4 },
    { key: 's56', name: '5–6 nét', test: (r) => r.st === 5 || r.st === 6 },
    { key: 's79', name: '7–9 nét', test: (r) => r.st >= 7 && r.st <= 9 },
    { key: 's10', name: '10–17 nét', test: (r) => r.st >= 10 },
  ];
  const FILTERS = { all: 'Tất cả', new: 'Chưa học', learn: 'Đang học', known: 'Đã thuộc' };
  const REQUEUE_GAP = 3;
  const KANJI_SHOWN = 24;
  const RUN_KANJI = 8;

  const byNo = Object.fromEntries(RADICALS.map((r) => [r.n, r]));
  let filter = 'all';
  let selected = null;
  let timer = null;
  let run = null;

  const groupOf = () => GROUPS.find((g) => g.key === progress.config.radicalGroup) || GROUPS[0];
  const listOf = (g) => RADICALS.filter(g.test);
  const idOf = (r) => progress.radicalId(r.n);
  const statusOf = (r) => progress.statusOf(idOf(r));

  function counts(list) {
    const c = { new: 0, learn: 0, known: 0 };
    list.forEach((r) => { c[statusOf(r)] += 1; });
    return c;
  }

  /* ---------- duyệt ---------- */

  function render() {
    if (isZh) {
      const h1 = document.querySelector('#r-browse h1');
      const p = document.querySelector('#r-browse > p');
      const bar = document.querySelector('#r-browse .card.mb-3 .flex');
      if (h1) h1.hidden = true;
      if (p) p.hidden = true;
      if (bar) bar.hidden = true;
    }
    byId('r-browse').hidden = !!run;
    byId('r-run').hidden = !run;
    if (run) return renderRun();

    const group = groupOf();
    const list = listOf(group);
    const c = counts(list);

    byId('r-group').innerHTML = GROUPS.map((g) => {
      const all = listOf(g);
      const on = g.key === group.key;
      const known = all.filter((r) => statusOf(r) === 'known').length;
      return `<button role="tab" class="tab ${on ? 'tab-active' : ''}" aria-selected="${on}" data-group="${g.key}">${esc(g.name)}<span class="ml-1 opacity-60 text-xs">${known}/${all.length}</span></button>`;
    }).join('');

    byId('r-sum').innerHTML = `
      <div class="stat py-2"><div class="stat-title">Đã thuộc</div><div class="stat-value text-success text-3xl">${c.known}</div></div>
      <div class="stat py-2"><div class="stat-title">Đang học</div><div class="stat-value text-warning text-3xl">${c.learn}</div></div>
      <div class="stat py-2"><div class="stat-title">Chưa học</div><div class="stat-value text-3xl">${c.new}</div></div>`;
    byId('r-pd').value = String(progress.config.radicalPerDay || 5);
    const due = progress.dueAmong(list.map(idOf));
    const newLeft = Math.min(progress.radicalNewLeftToday(), c.new);
    const learnBtn = byId('r-learn');
    learnBtn.textContent = newLeft ? `Học ${newLeft} bộ mới` : (c.new ? 'Đã đủ bộ mới hôm nay' : 'Đã học hết bộ mới');
    learnBtn.disabled = !newLeft;
    const reviewBtn = byId('r-review');
    reviewBtn.textContent = due.length ? `Ôn ${due.length} bộ đến hạn` : 'Không có bộ cần ôn';
    reviewBtn.disabled = !due.length;

    byId('r-filter').innerHTML = Object.entries(FILTERS).map(([k, label]) => {
      const n = k === 'all' ? list.length : c[k];
      return `<button class="btn btn-xs ${k === filter ? 'btn-primary' : 'btn-ghost'}" data-filter="${k}" aria-pressed="${k === filter}">${label} (${n})</button>`;
    }).join('');

    const shown = list.filter((r) => filter === 'all' || statusOf(r) === filter);
    if (!selected || !group.test(byNo[selected])) selected = (shown[0] || list[0]).n;
    byId('r-grid').innerHTML = shown.length ? shown.map((r) => `
      <button class="ktile rtile ktile-${statusOf(r)} ${r.n === selected ? 'on' : ''}" data-no="${r.n}" aria-pressed="${r.n === selected}" title="${esc(r.hv)} – ${esc(r.vi)}">
        ${r.v ? `<span class="rtile-var jp" aria-hidden="true">${esc(r.v)}</span>` : ''}
        <span class="jp">${esc(r.c)}</span><small>${esc(r.hv)}</small><em>${esc(r.vi.split(/[;,]/)[0])}</em></button>`).join('')
      : '<p class="opacity-70 p-4">Không có bộ nào ở mục này.</p>';

    showDetail(byNo[selected]);
  }

  function detailHtml(r, { full = true } = {}) {
    const ks = [...r.ks].slice(0, full ? KANJI_SHOWN : RUN_KANJI);
    const card = progress.cardOf(idOf(r));
    const st = statusOf(r);
    const badge = { new: '<span class="badge badge-ghost badge-sm">Chưa học</span>', learn: '<span class="badge badge-warning badge-sm">Đang học</span>', known: '<span class="badge badge-success badge-sm">Đã thuộc</span>' }[st];
    const row = (label, value) => `<dt>${label}</dt><dd>${value}</dd>`;
    return `
      ${full ? `<div class="rhead">
        <div class="rchar jp">${esc(r.c)}${r.v ? `<span class="rchar-var">${esc(r.v)}</span>` : ''}</div>
        <div class="min-w-0">
          <div class="hv">${esc(r.hv)}</div>
          <div class="kvi">${esc(r.vi)}</div>
          <div class="flex flex-wrap gap-1">${r.k ? '<span class="badge badge-primary badge-soft badge-sm">⭐ Hay gặp</span>' : ''}${badge}</div>
        </div>
      </div>` : `<div class="text-center mb-2"><div class="hv">${esc(r.hv)}</div><div class="kvi">${esc(r.vi)}</div></div>`}
      <div class="rbody">
        <div class="rsvg">${strokeSvg(r.p, `Thứ tự nét bộ ${r.c}`)}
          ${full ? '<button class="btn btn-xs btn-ghost mt-1 w-full" data-act="replay">↻ Xem lại nét</button>' : ''}</div>
        <dl class="rinfo">
          ${row('Bộ số', r.n)}
          ${row('Số nét', r.st)}
          ${isZh
            ? (r.sv ? row('Giản thể', `<span class="jp text-xl">${esc(r.sv)}</span>`) : '')
            : row('Tên Nhật', r.ja.split(' / ').map((n) => `<span class="jp block">${esc(n)}</span>`).join(''))}
          ${r.v ? row('Biến thể', `<span class="jp text-xl">${esc(r.v)}</span>`) : ''}
          ${card ? row('Ôn lại', `sau ${srs.intervalText(card)}`) : ''}
          ${card && srs.memory(card) ? row('Trí nhớ', `bền ${srs.formatInterval(srs.memory(card).s)} · nhớ ${Math.round(srs.memory(card).r * 100)}%`) : ''}
        </dl>
      </div>
      ${isZh ? '' : (originHtml(r.c, '📜 Bộ này bắt nguồn từ hình gì') || [...(r.v || '')].map((v) => originHtml(v, '📜 Bộ này bắt nguồn từ hình gì')).find(Boolean) || '')}
      <div class="alert mt-3 text-sm"><span><b>💡 Mẹo nhớ hình:</b> ${esc(r.s)}</span></div>
      ${full && st !== 'known' ? `<button class="btn btn-sm btn-outline btn-block mt-2" data-mark="${r.n}">Đánh dấu đã thuộc</button>` : ''}
      <h4 class="font-semibold text-sm mt-3 mb-1">${esc(lang.t('radicalCharsTitle'))} ${r.ks ? `<span class="opacity-60 font-normal">(${[...r.ks].length} chữ trong app)</span>` : ''}</h4>
      ${ks.length ? `<div class="rkanji">${ks.map((ch) => {
        const d = KANJI[ch];
        return `<button class="${d.lv ? '' : 'opacity-60'}" data-kanji="${esc(ch)}" title="${esc(d.hv)} – ${esc(d.vi)}${d.lv ? ` · ${isZh ? 'HSK ' : 'N'}${d.lv}` : ''}"><span class="jp">${esc(ch)}</span><small>${esc(d.hv.split('/')[0])}</small></button>`;
      }).join('')}</div>`
        : `<p class="text-sm opacity-70">${esc(KANJI[r.c] ? lang.t('radicalSelfChar') : lang.t('radicalNoChars'))}</p>`}`;
  }

  function showDetail(r) {
    clearTimeout(timer);
    const el = byId('r-detail');
    el.innerHTML = `<h3 class="card-title text-base mb-2">Chi tiết bộ thủ</h3>${detailHtml(r)}`;
    animateStrokes(el.querySelector('svg'), (t) => { timer = t; });
  }

  /* ---------- học / ôn ---------- */

  function start(kind) {
    const list = listOf(groupOf());
    const queue = kind === 'review'
      ? progress.dueAmong(list.map(idOf)).map((id) => Number(id.slice(2)))
      : list.filter((r) => statusOf(r) === 'new').slice(0, progress.radicalNewLeftToday()).map((r) => r.n);
    if (!queue.length) return;
    run = { kind, queue, done: 0, total: queue.length, flipped: false, failed: new Set(), newSet: new Set(kind === 'learn' ? queue : []) };
    render();
    window.scrollTo(0, 0);
  }

  function renderRun() {
    clearTimeout(timer);
    const r = byNo[run.queue[0]];
    byId('r-rtitle').textContent = `${run.kind === 'review' ? 'Ôn bộ thủ' : 'Học bộ thủ mới'} · ${groupOf().name}`;
    byId('r-rcount').textContent = `${run.done}/${run.total}`;
    if (!r) {
      byId('r-stage').innerHTML = `<div class="card bg-base-100 shadow-md"><div class="card-body items-center text-center">
        <div class="text-5xl">🎉</div><h2 class="card-title">Xong ${run.total} bộ!</h2>
        <p class="opacity-70">Các bộ đã vào lịch ôn.</p>
        <button class="btn btn-primary" data-act="exit">Về danh sách bộ thủ</button></div></div>`;
      byId('r-btns').innerHTML = '';
      return;
    }
    const isNew = run.newSet.has(r.n) && !run.failed.has(r.n);
    byId('r-stage').innerHTML = `<div class="card bg-base-100 shadow-md"><div class="card-body">
      <div class="text-center"><span class="jp kbig">${esc(r.c)}</span>${r.v ? `<span class="jp text-5xl opacity-70 ml-3">${esc(r.v)}</span>` : ''}</div>
      ${run.flipped ? detailHtml(r, { full: false })
        : `<p class="opacity-70 text-center">${isNew ? 'Bộ mới: lật thẻ để xem tên và mẹo nhớ.' : 'Bộ này tên Hán Việt là gì, nghĩa là gì?'}</p>`}
    </div></div>`;
    byId('r-btns').innerHTML = run.flipped
      ? `<div class="mt-3">${Minna.ui.components.gradeButtons(progress.cardOf(idOf(r)), { failed: run.failed.has(r.n) })}</div>`
      : '<button class="btn btn-primary btn-block mt-3" data-act="flip">Lật thẻ <kbd class="kbd kbd-xs">Space</kbd></button>';
    if (run.flipped) animateStrokes(byId('r-stage').querySelector('svg'), (t) => { timer = t; });
  }

  function flip() {
    if (!run || !run.queue.length || run.flipped) return;
    run.flipped = true;
    renderRun();
  }

  function answer(gradeValue) {
    if (!run || !run.flipped) return;
    const n = run.queue.shift();
    const id = progress.radicalId(n);
    const failedBefore = run.failed.has(n);
    if (gradeValue === Grade.AGAIN) {
      if (!run.newSet.has(n) && !failedBefore) progress.grade(id, Grade.AGAIN);
      run.failed.add(n);
      run.queue.splice(Math.min(run.queue.length, REQUEUE_GAP), 0, n);
    } else {
      if (run.newSet.has(n)) progress.grade(id, failedBefore ? Grade.HARD : gradeValue);
      else if (!failedBefore) progress.grade(id, gradeValue);
      run.done += 1;
    }
    run.flipped = false;
    renderRun();
  }

  function exitRun() {
    run = null;
    render();
  }

  /* ---------- khởi tạo ---------- */

  function init() {
    byId('r-group').addEventListener('click', (e) => {
      const b = e.target.closest('[data-group]');
      if (!b) return;
      selected = null;
      progress.updateConfig({ radicalGroup: b.dataset.group }, { sync: false });
      render();
    });
    byId('r-filter').addEventListener('click', (e) => {
      const b = e.target.closest('[data-filter]');
      if (!b) return;
      filter = b.dataset.filter;
      selected = null;
      render();
    });
    byId('r-grid').addEventListener('click', (e) => {
      const b = e.target.closest('[data-no]');
      if (!b) return;
      selected = Number(b.dataset.no);
      byId('r-grid').querySelectorAll('.ktile').forEach((t) => {
        const on = Number(t.dataset.no) === selected;
        t.classList.toggle('on', on);
        t.setAttribute('aria-pressed', String(on));
      });
      showDetail(byNo[selected]);
      if (matchMedia('(max-width: 1023px)').matches) byId('r-detail').scrollIntoView({ behavior: 'smooth' });
    });
    byId('r-detail').addEventListener('click', (e) => {
      if (e.target.closest('[data-act="replay"]')) return showDetail(byNo[selected]);
      const mark = e.target.closest('[data-mark]');
      if (mark) { progress.markKnown(progress.radicalId(Number(mark.dataset.mark))); return render(); }
      const k = e.target.closest('[data-kanji]');
      if (k) Minna.views.kanji.openChar(k.dataset.kanji);
    });
    byId('r-pd').addEventListener('change', (e) => {
      progress.updateConfig({ radicalPerDay: Number(e.target.value) });
      render();
    });
    byId('r-learn').addEventListener('click', () => start('learn'));
    byId('r-review').addEventListener('click', () => start('review'));
    byId('r-run').addEventListener('click', (e) => {
      const g = e.target.closest('[data-grade]');
      if (g) return answer(Number(g.dataset.grade));
      const act = e.target.closest('[data-act]');
      if (act && act.dataset.act === 'flip') flip();
      if (act && act.dataset.act === 'exit') exitRun();
    });
    byId('r-stop').addEventListener('click', exitRun);
  }

  function onKey(e, onButton) {
    if (!run) return;
    if ((e.key === ' ' || e.key === 'Enter') && !onButton) { e.preventDefault(); flip(); }
    else if (e.key === '1') answer(Grade.AGAIN);
    else if (e.key === '2') answer(Grade.HARD);
    else if (e.key === '3') answer(Grade.GOOD);
    else if (e.key === '4') answer(Grade.EASY);
    else if (e.key === 'Escape') exitRun();
  }

  function openRadical(ch) {
    if (!ch) return;
    const found = RADICALS.find((r) => r.c === ch || r.sv === ch || (r.v && r.v.includes(ch)));
    if (!found) return;
    selected = found.n;
    filter = 'all';
    const grp = GROUPS.find((g) => g.key !== 'all' && g.test(found)) || GROUPS[GROUPS.length - 1];
    progress.updateConfig({ radicalGroup: grp.key });
    if (isZh) Minna.router.go('kanji', 'radicals');
    else Minna.router.go('radicals');
  }

  Minna.views.radicals = { init, render, onKey, openRadical };
})(window.Minna);
