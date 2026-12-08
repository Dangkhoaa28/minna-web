/**
 * Trang "Kanji": kanji cần thuộc theo cấp độ JLPT (N5, N4, N3, N2).
 * Xem từng chữ (nét viết, Hán Việt, on/kun, thành phần, câu chuyện, từ ví dụ),
 * học chữ mới và ôn theo lịch giống từ vựng. Thẻ kanji lưu với id "k:<chữ>".
 */
(function (Minna) {
  'use strict';

  const { byId, escapeHtml: esc } = Minna.core.utils;
  const { progress, srs, vocab, lang } = Minna.core;
  const { speak, isSpeakKey } = Minna.ui.components;
  const { Grade } = srs;
  const isZh = lang && lang.getCode() === 'zh';
  const KANJI = isZh ? (window.HANZI_ZH || {}) : (window.KANJI || {});

  const LEVELS = isZh
    ? [
      { key: 'hsk1', lv: 1, name: 'HSK 1' },
      { key: 'hsk2', lv: 2, name: 'HSK 2' },
      { key: 'hsk3', lv: 3, name: 'HSK 3' },
      { key: 'hsk4', lv: 4, name: 'HSK 4' },
      { key: 'hsk5', lv: 5, name: 'HSK 5' },
      { key: 'hsk6', lv: 6, name: 'HSK 6' },
      { key: 'hsk7-9', lv: 7, name: 'HSK 7–9' },
    ]
    : [
      { key: 'n5', lv: 5, name: 'N5' },
      { key: 'n4', lv: 4, name: 'N4' },
      { key: 'n3', lv: 3, name: 'N3' },
      { key: 'n2', lv: 2, name: 'N2' },
    ];
  const REQUEUE_GAP = 3;
  const EXAMPLE_LIMIT = 6;
  const FILTERS = { all: 'Tất cả', new: 'Chưa học', learn: 'Đang học', known: 'Đã thuộc' };

  let filter = 'all';
  let query = '';
  let selected = null;
  let panel = null;
  let run = null; // { queue, done, total, flipped, failed:Set, newSet:Set }
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  const levelOf = () => LEVELS.find((l) => l.key === progress.config.kanjiLevel) || LEVELS[0];
  const charsOf = (level) => Object.keys(KANJI).filter((c) => KANJI[c].lv === level.lv);
  const statusOf = (ch) => progress.statusOf(progress.kanjiId(ch));

  /** Từ vựng có chứa chữ này, từ ngắn trước. */
  function examplesOf(ch) {
    return vocab.all
      .filter((w) => w.kanji && w.kanji.includes(ch))
      .sort((a, b) => a.kanji.length - b.kanji.length)
      .slice(0, EXAMPLE_LIMIT);
  }

  function counts(chars) {
    const c = { new: 0, learn: 0, known: 0 };
    chars.forEach((ch) => { c[statusOf(ch)] += 1; });
    return c;
  }

  /* ---------- duyệt danh sách ---------- */

  function render(param = '') {
    const activeParam = param || (Minna.router && Minna.router.current === 'kanji' ? Minna.router.param : '');
    const kTabs = byId('k-tabs');
    const rHost = byId('k-radicals-host');
    const rBrowse = byId('r-browse');
    const vRad = byId('v-radicals');
    if (isZh && kTabs) {
      kTabs.hidden = false;
      const onRad = activeParam === 'radicals' || String(activeParam).startsWith('radicals/');
      kTabs.querySelectorAll('[data-ktab]').forEach((t) => {
        const on = (t.dataset.ktab === 'radicals') === onRad;
        t.classList.toggle('tab-active', on);
        t.setAttribute('aria-selected', String(on));
      });
      if (onRad && rHost && rBrowse) {
        byId('k-browse').hidden = true;
        byId('k-run').hidden = true;
        rHost.hidden = false;
        if (rBrowse.parentElement !== rHost) rHost.appendChild(rBrowse);
        Minna.views.radicals.render();
        return;
      }
      if (rHost) rHost.hidden = true;
      if (rBrowse && vRad && rBrowse.parentElement !== vRad) vRad.appendChild(rBrowse);
    }
    const kanaHost = byId('k-kana-host');
    if (!isZh && kTabs) {
      kTabs.hidden = false;
      const done = progress.config.jaKanaDone || {};
      const kanaDoneAll = Boolean(done.hira && done.kata);
      const onKana = activeParam === 'kana' || String(activeParam).startsWith('kana/');
      const onRad = activeParam === 'radicals' || String(activeParam).startsWith('radicals/');
      kTabs.querySelectorAll('[data-ktab]').forEach((t) => {
        const kt = t.dataset.ktab;
        if (kt === 'kana') {
          t.hidden = false;
          t.textContent = kanaDoneAll ? 'Hiragana · Katakana ✓' : 'Hiragana · Katakana';
        } else if (kt === 'chars') {
          t.textContent = 'Kanji';
        }
        const on = (kt === 'kana' && onKana) || (kt === 'radicals' && onRad) || (kt === 'chars' && !onKana && !onRad);
        t.classList.toggle('tab-active', on);
        t.setAttribute('aria-selected', String(on));
      });
      if (onKana && kanaHost && Minna.views.kana) {
        byId('k-browse').hidden = true;
        byId('k-run').hidden = true;
        if (rHost) rHost.hidden = true;
        kanaHost.hidden = false;
        Minna.views.kana.render(kanaHost, activeParam);
        return;
      }
      if (onRad && rHost && rBrowse) {
        byId('k-browse').hidden = true;
        byId('k-run').hidden = true;
        if (kanaHost) kanaHost.hidden = true;
        rHost.hidden = false;
        if (rBrowse.parentElement !== rHost) rHost.appendChild(rBrowse);
        Minna.views.radicals.render();
        return;
      }
      if (kanaHost) kanaHost.hidden = true;
      if (rHost) rHost.hidden = true;
      if (rBrowse && vRad && rBrowse.parentElement !== vRad) vRad.appendChild(rBrowse);
    }
    byId('k-browse').hidden = !!run;
    byId('k-run').hidden = !run;
    if (run) return renderRun();

    const searchEl = byId('k-search');
    if (searchEl) searchEl.hidden = !isZh;
    const learnBar = document.querySelector('#k-browse .card.mb-3 .flex');
    if (learnBar) learnBar.hidden = isZh;
    let autoBox = byId('k-autochars-wrap');
    if (isZh) {
      if (!autoBox && learnBar && learnBar.parentElement) {
        autoBox = document.createElement('label');
        autoBox.id = 'k-autochars-wrap';
        autoBox.className = 'flex items-center gap-2 cursor-pointer text-sm mt-1';
        autoBox.innerHTML = `<input type="checkbox" id="k-autochars" class="toggle toggle-sm toggle-primary">
          <span>Ôn cả từng chữ trong từ đã học <span class="opacity-60">(sẽ có nhiều bài ôn hơn)</span></span>`;
        learnBar.parentElement.appendChild(autoBox);
        autoBox.querySelector('#k-autochars').addEventListener('change', (e) => {
          progress.updateConfig({ zhAutoChars: e.target.checked });
          if (e.target.checked && Minna.core.learnflow && Minna.core.learnflow.backfillLearnedChars) {
            Minna.core.learnflow.backfillLearnedChars();
          }
          if (Minna.views.review && Minna.views.review.updateBadge) Minna.views.review.updateBadge();
        });
      }
      if (autoBox) {
        autoBox.hidden = false;
        const cb = autoBox.querySelector('#k-autochars');
        if (cb) cb.checked = Boolean(progress.config.zhAutoChars);
      }
    } else if (autoBox) {
      autoBox.hidden = true;
    }

    const level = levelOf();
    const chars = charsOf(level);
    const c = counts(chars);

    byId('k-level').innerHTML = LEVELS.map((l) => {
      const on = l.key === level.key;
      const all = charsOf(l);
      const known = all.filter((ch) => statusOf(ch) === 'known').length;
      return `<button role="tab" class="tab ${on ? 'tab-active' : ''}" aria-selected="${on}" data-level="${l.key}">${l.name}<span class="ml-1 opacity-60 text-xs">${known}/${all.length}</span></button>`;
    }).join('');

    const due = progress.kanjiDue(chars);
    const newLeft = Math.min(progress.kanjiNewLeftToday(), c.new);
    byId('k-sum').innerHTML = `
      <div class="stat py-2"><div class="stat-title">Đã thuộc</div><div class="stat-value text-success text-3xl">${c.known}</div></div>
      <div class="stat py-2"><div class="stat-title">Đang học</div><div class="stat-value text-warning text-3xl">${c.learn}</div></div>
      <div class="stat py-2"><div class="stat-title">Chưa học</div><div class="stat-value text-3xl">${c.new}</div></div>`;
    byId('k-pd').value = String(progress.config.kanjiPerDay || 5);
    const learnBtn = byId('k-learn');
    learnBtn.textContent = newLeft ? `Học ${newLeft} chữ mới` : (c.new ? 'Đã đủ chữ mới hôm nay' : 'Đã học hết chữ mới');
    learnBtn.disabled = !newLeft;
    const reviewBtn = byId('k-review');
    reviewBtn.textContent = due.length ? `Ôn ${due.length} chữ đến hạn` : 'Không có chữ cần ôn';
    reviewBtn.disabled = !due.length;

    byId('k-filter').innerHTML = Object.entries(FILTERS).map(([k, label]) => {
      const n = k === 'all' ? chars.length : c[k];
      return `<button class="btn btn-xs ${k === filter ? 'btn-primary' : 'btn-ghost'}" data-filter="${k}" aria-pressed="${k === filter}">${label} (${n})</button>`;
    }).join('');

    const q = norm(query.trim());
    const shown = chars.filter((ch) => {
      if (filter !== 'all' && statusOf(ch) !== filter) return false;
      if (!q) return true;
      const d = KANJI[ch];
      return ch.includes(q) || norm(d.py).includes(q) || norm(d.hv).includes(q) || norm(d.vi).includes(q);
    });
    if (!selected || !KANJI[selected] || KANJI[selected].lv !== level.lv) selected = shown[0] || chars[0];
    byId('k-grid').innerHTML = shown.length ? shown.map((ch) => {
      const st = statusOf(ch);
      const sub = isZh ? (KANJI[ch].py || '').split(',')[0].trim() : KANJI[ch].hv.split('/')[0];
      const tip = isZh ? `${KANJI[ch].py} · ${KANJI[ch].hv} – ${KANJI[ch].vi}` : `${KANJI[ch].hv} – ${KANJI[ch].vi}`;
      return `<button class="ktile ktile-${st} ${ch === selected ? 'on' : ''}" data-kanji="${esc(ch)}" aria-pressed="${ch === selected}" title="${esc(tip)}">
        <span class="jp">${esc(ch)}</span><small>${esc(sub)}</small></button>`;
    }).join('') : '<p class="opacity-70 p-4">Không có chữ nào ở mục này.</p>';

    showDetail(selected);
  }

  function showDetail(ch) {
    if (!ch) return;
    panel.show({ kanji: ch });
    const card = progress.cardOf(progress.kanjiId(ch));
    const ex = examplesOf(ch);
    const st = statusOf(ch);
    const badge = { new: '<span class="badge badge-ghost">Chưa học</span>', learn: '<span class="badge badge-warning">Đang học</span>', known: '<span class="badge badge-success">Đã thuộc</span>' }[st];
    byId('k-ex').innerHTML = `
      <div class="flex flex-wrap items-center gap-2 mb-2">${badge}
        ${card ? `<span class="text-xs opacity-70">Ôn lại sau ${srs.intervalText(card)} (hạn ${esc(card.due)})</span>` : ''}
        ${st !== 'known' ? `<button class="btn btn-xs btn-outline ml-auto" data-mark="${esc(ch)}">Đánh dấu đã thuộc</button>` : ''}
      </div>
      ${card ? Minna.ui.components.memoryLine(card).replace('text-center mt-2', 'mb-2') : ''}
      <h4 class="font-semibold text-sm mb-1">Từ ví dụ</h4>
      ${ex.length ? `<ul class="space-y-1">${ex.map((w) => `
        <li class="flex items-center gap-2">
          <button class="btn btn-ghost btn-xs btn-square" data-say="${esc(w.id)}" aria-label="Nghe">🔊</button>
          <span class="jp text-lg">${esc(w.kanji)}</span><span class="jp opacity-70">${esc(w.reading)}</span>
          <span class="text-sm opacity-80">– ${esc(w.meaning)}</span></li>`).join('')}</ul>`
        : '<p class="text-sm opacity-70">Chưa có từ vựng nào trong app dùng chữ này.</p>'}`;
  }

  /* ---------- học / ôn ---------- */

  function start(kind) {
    const level = levelOf();
    const chars = charsOf(level);
    let queue;
    if (kind === 'review') queue = progress.kanjiDue(chars);
    else queue = chars.filter((ch) => statusOf(ch) === 'new').slice(0, progress.kanjiNewLeftToday());
    if (!queue.length) return;
    run = { kind, queue, done: 0, total: queue.length, flipped: false, failed: new Set(), newSet: new Set(kind === 'learn' ? queue : []) };
    render();
    window.scrollTo(0, 0);
  }

  function renderRun() {
    const ch = run.queue[0];
    byId('k-rtitle').textContent = `${run.kind === 'review' ? lang.t('kanjiRunReview') : lang.t('kanjiRunNew')} · ${levelOf().name}`;
    byId('k-rcount').textContent = `${run.done}/${run.total}`;
    if (!ch) {
      byId('k-stage').innerHTML = `<div class="card bg-base-100 shadow-md"><div class="card-body items-center text-center">
        <div class="text-5xl">🎉</div><h2 class="card-title">Xong ${run.total} chữ!</h2>
        <p class="opacity-70">Các chữ đã vào lịch ôn. Hẹn gặp lại ở lần ôn tới.</p>
        <button class="btn btn-primary" data-act="exit">${esc(lang.t('kanjiBackToList'))}</button></div></div>`;
      byId('k-btns').innerHTML = '';
      byId('k-rkp').hidden = true;
      return;
    }
    const d = KANJI[ch];
    byId('k-stage').innerHTML = `<div class="card bg-base-100 shadow-md"><div class="card-body items-center text-center">
      <div class="jp kbig">${esc(ch)}</div>
      ${run.flipped
        ? `<div class="text-2xl font-bold text-primary">${esc(d.hv)}</div>${isZh && d.py ? `<div class="text-base opacity-80">${esc(d.py)}</div>` : ''}<div class="text-lg">${esc(d.vi)}</div>`
        : `<p class="opacity-70">${run.newSet.has(ch) && !run.failed.has(ch) ? 'Chữ mới: lật thẻ để xem cách nhớ.' : (isZh ? 'Bạn nhớ pinyin, âm Hán Việt và nghĩa của chữ này không?' : 'Bạn nhớ âm Hán Việt và nghĩa của chữ này không?')}</p>`}
    </div></div>`;
    byId('k-btns').innerHTML = run.flipped
      ? `<div class="mt-3">${Minna.ui.components.gradeButtons(progress.cardOf(progress.kanjiId(ch)), { failed: run.failed.has(ch) })}</div>`
      : '<button class="btn btn-primary btn-block mt-3" data-act="flip">Lật thẻ <kbd class="kbd kbd-xs">Space</kbd></button>';
    const kp = byId('k-rkp');
    kp.hidden = !run.flipped;
    if (run.flipped) {
      runPanel.show({ kanji: ch });
    }
  }

  function flip() {
    if (!run || !run.queue.length || run.flipped) return;
    run.flipped = true;
    renderRun();
  }

  function answer(gradeValue) {
    if (!run || !run.flipped) return;
    const ch = run.queue.shift();
    const id = progress.kanjiId(ch);
    const failedBefore = run.failed.has(ch);
    if (gradeValue === Grade.AGAIN) {
      if (!run.newSet.has(ch) && !failedBefore) progress.grade(id, Grade.AGAIN);
      run.failed.add(ch);
      run.queue.splice(Math.min(run.queue.length, REQUEUE_GAP), 0, ch);
    } else {
      if (run.newSet.has(ch)) progress.grade(id, failedBefore ? Grade.HARD : gradeValue);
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

  let runPanel = null;

  function init() {
    panel = new Minna.ui.KanjiPanel(byId('k-kp'), { title: 'Chi tiết chữ' });
    runPanel = new Minna.ui.KanjiPanel(byId('k-rkp'), { title: 'Cách nhớ' });

    const searchEl = byId('k-search');
    if (searchEl) {
      searchEl.addEventListener('input', (e) => { query = e.target.value; selected = null; render(); });
    }
    byId('k-level').addEventListener('click', (e) => {
      const b = e.target.closest('[data-level]');
      if (!b) return;
      selected = null;
      progress.updateConfig({ kanjiLevel: b.dataset.level }, { sync: false });
      render();
    });
    byId('k-filter').addEventListener('click', (e) => {
      const b = e.target.closest('[data-filter]');
      if (!b) return;
      filter = b.dataset.filter;
      selected = null;
      render();
    });
    byId('k-grid').addEventListener('click', (e) => {
      const b = e.target.closest('[data-kanji]');
      if (!b) return;
      selected = b.dataset.kanji;
      byId('k-grid').querySelectorAll('.ktile').forEach((t) => {
        const on = t.dataset.kanji === selected;
        t.classList.toggle('on', on);
        t.setAttribute('aria-pressed', String(on));
      });
      showDetail(selected);
      if (matchMedia('(max-width: 1023px)').matches) byId('k-side').scrollIntoView({ behavior: 'smooth' });
    });
    byId('k-ex').addEventListener('click', (e) => {
      const say = e.target.closest('[data-say]');
      if (say) return speak(vocab.byId[say.dataset.say]);
      const mark = e.target.closest('[data-mark]');
      if (mark) { progress.markKnown(progress.kanjiId(mark.dataset.mark)); render(); }
    });
    byId('k-pd').addEventListener('change', (e) => {
      progress.updateConfig({ kanjiPerDay: Number(e.target.value) });
      render();
    });
    byId('k-learn').addEventListener('click', () => start('learn'));
    byId('k-review').addEventListener('click', () => start('review'));
    byId('k-run').addEventListener('click', (e) => {
      const g = e.target.closest('[data-grade]');
      if (g) return answer(Number(g.dataset.grade));
      const act = e.target.closest('[data-act]');
      if (!act) return;
      if (act.dataset.act === 'flip') flip();
      if (act.dataset.act === 'exit') exitRun();
    });
    byId('k-stop').addEventListener('click', exitRun);
  }

  function onKey(e, onButton) {
    if (!run) return;
    if (isSpeakKey(e)) {
      const ex = run.queue[0] && examplesOf(run.queue[0])[0];
      if (ex) speak(ex);
      return;
    }
    if ((e.key === ' ' || e.key === 'Enter') && !onButton) { e.preventDefault(); flip(); }
    else if (e.key === '1') answer(Grade.AGAIN);
    else if (e.key === '2') answer(Grade.HARD);
    else if (e.key === '3') answer(Grade.GOOD);
    else if (e.key === '4') answer(Grade.EASY);
    else if (e.key === 'Escape') exitRun();
  }

  /** Mở trang Kanji và chọn sẵn chữ `ch` (dùng từ trang Bộ thủ). */
  function openChar(ch) {
    const d = KANJI[ch];
    if (!d || !d.lv) return;
    const level = LEVELS.find((l) => l.lv === d.lv);
    run = null;
    filter = 'all';
    progress.updateConfig({ kanjiLevel: level.key });
    selected = ch;
    Minna.router.go('kanji');
    const tile = document.querySelector(`#k-grid [data-kanji="${ch}"]`);
    if (tile) tile.scrollIntoView({ block: 'center' });
  }

  Minna.views.kanji = { init, render, onKey, openChar };
})(window.Minna);
