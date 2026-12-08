/**
 * Trang "Hôm nay": mục tiêu ngày (gộp ôn + từ mới), chuỗi ngày và lịch hoạt động, từ hay quên,
 * ngữ pháp và kanji của ngày, dự báo 7 ngày, ước tính ngày học xong.
 */
(function (Minna) {
  'use strict';

  const { byId, todayKey, addDays, shortDate, escapeHtml: esc } = Minna.core.utils;
  const { progress, vocab, srs } = Minna.core;
  const { barChart, speak, tonedPinyinHtml } = Minna.ui.components;

  const FORECAST_DAYS = 7;
  const PRACTICE_SIZE = 20;
  const REFRESH_MS = 60 * 1000;

  const HEAT_WEEKS = 20;
  const BADGES = [
    { days: 3, name: 'Khởi động', icon: '🌱' },
    { days: 7, name: '1 tuần', icon: '🔥' },
    { days: 14, name: '2 tuần', icon: '⭐' },
    { days: 30, name: '1 tháng', icon: '🏆' },
    { days: 100, name: '100 ngày', icon: '👑' },
  ];
  let kanjiPanel = null;
  let kanjiShown = null;
  let roadPace = null;
  let hardExpanded = false;
  let hardResult = null;

  function setHardResult(res) {
    hardResult = res;
  }

  /** Số thứ tự của ngày (để chọn "ngữ pháp / kanji của ngày" cố định trong cả ngày). */
  const dayNumber = () => Math.floor(Minna.core.utils.dayStart(todayKey()) / 86400000);

  function render() {
    renderGoal();
    renderStreak();
    renderHard();
    renderGrammarOfDay();
    renderKanjiOfDay();
    renderForecast();
  }

  /* ---------- 1. Mục tiêu hôm nay ---------- */

  function renderGoalZh() {
    const box = byId('t-goal-zh');
    const { learnflow } = Minna.core;
    if (!box || !learnflow || !learnflow.todayGoal) return;
    const g = learnflow.todayGoal();
    const isFirst = g.action === 'first';
    const lbl = g.lesson.lesson ? vocab.lessonLabel(g.lesson.lesson) : { main: '' };
    const grp = g.lesson.lesson && vocab.groupOf ? vocab.groupOf(g.lesson.lesson) : null;
    const nextLbl = g.lesson.nextLesson ? vocab.label(g.lesson.nextLesson) : '';
    const curLbl = g.lesson.lesson ? vocab.label(g.lesson.lesson) : '';

    const isZh = Minna.core.lang && Minna.core.lang.getCode() === 'zh';
    const jaGramGrp = !isZh && g.lesson.lesson && Minna.core.grammar && Minna.core.grammar.byGroup
      ? Minna.core.grammar.byGroup[g.lesson.lesson <= 50 ? `m${g.lesson.lesson}` : g.lesson.lesson < 200 ? `n3-${g.lesson.lesson - 100}` : `n2-${g.lesson.lesson - 200}`]
      : null;
    const jaPat = jaGramGrp && jaGramGrp.items && jaGramGrp.items[0] ? ` · ${jaGramGrp.items[0].pattern}` : '';
    const dateStr = new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric' });
    const HALF = 146.8; // nửa chu vi (r=48 -> 301.6) trừ khoảng hở 4px
    const CIRC = 301.59;
    const revLen = Math.round(HALF * Math.max(0, Math.min(1, g.review.frac)) * 10) / 10;
    const lesLen = Math.round((isFirst ? (CIRC * Math.max(0, Math.min(1, g.lesson.frac))) : (HALF * Math.max(0, Math.min(1, g.lesson.frac)))) * 10) / 10;

    const ringSvg = `
      <div class="goal-ring${g.doneTasks === 2 ? ' is-done' : ''}" role="progressbar" aria-label="Mục tiêu hôm nay">
        <svg viewBox="0 0 120 120" width="136" height="136" aria-hidden="true">
          ${isFirst
            ? `<circle cx="60" cy="60" r="48" fill="none" stroke="var(--color-base-300)" stroke-width="12"/>
               <circle cx="60" cy="60" r="48" fill="none" class="goal-arc-les" stroke-width="12" stroke-linecap="round" stroke-dasharray="${lesLen} ${CIRC}" transform="rotate(-90 60 60)"/>`
            : `<circle cx="60" cy="60" r="48" fill="none" class="goal-track-les" stroke-width="12" stroke-linecap="round" stroke-dasharray="${HALF} ${CIRC}" transform="rotate(-88 60 60)"/>
               <circle cx="60" cy="60" r="48" fill="none" class="goal-track-rev" stroke-width="12" stroke-linecap="round" stroke-dasharray="${HALF} ${CIRC}" transform="rotate(92 60 60)"/>
               ${revLen > 0 ? `<circle cx="60" cy="60" r="48" fill="none" class="goal-arc-rev" stroke-width="12" stroke-linecap="round" stroke-dasharray="${revLen} ${CIRC}" transform="rotate(92 60 60)"/>` : ''}
               ${lesLen > 0 ? `<circle cx="60" cy="60" r="48" fill="none" class="goal-arc-les" stroke-width="12" stroke-linecap="round" stroke-dasharray="${lesLen} ${CIRC}" transform="rotate(-88 60 60)"/>` : ''}`}
        </svg>
        <div class="goal-ring-center">
          <div class="text-3xl font-bold leading-none">${isFirst ? '0/1' : `${g.doneTasks}/2`}</div>
          <div class="text-xs opacity-70 mt-1">việc</div>
        </div>
      </div>`;

    const headline = isFirst
      ? `Chào bạn! Bắt đầu với ${esc(curLbl)}`
      : g.action === 'review-then-lesson'
        ? `Hôm nay: ôn từ cũ, rồi học ${esc(curLbl)}`
        : g.action === 'lesson'
          ? `Ôn xong! Giờ học ${esc(curLbl)} nhé`
          : g.action === 'review'
            ? `Học xong rồi! Ôn ${g.review.due} từ nhé`
            : 'Xong mục tiêu hôm nay!';

    const revText = g.review.due > 0
      ? `<b class="goal-rev-text">${g.review.due}</b> từ cần ôn`
      : g.review.done > 0
        ? `<b>${g.review.done}</b> từ cần ôn`
        : 'Hôm nay không có từ cần ôn';

    const lesText = g.lesson.complete
      ? `<b class="goal-les-text">Đã học ${esc(lbl.main)} hôm nay</b>`
      : `<b class="goal-les-text">Học tiếp ${esc(lbl.main)}</b>`;

    let btnCls = 'btn-primary';
    let btnLabel = `▶ Bắt đầu học ${esc(curLbl)}`;
    if (g.action === 'review-then-lesson') btnLabel = `▶ Bắt đầu: ôn ${g.review.due} từ rồi học ${esc(curLbl)}`;
    else if (g.action === 'review') btnLabel = `▶ Ôn ${g.review.due} từ`;
    else if (g.action === 'lesson') btnLabel = `▶ Học tiếp ${esc(curLbl)}`;
    else if (g.action === 'next-lesson') {
      btnCls = 'btn-outline btn-success';
      btnLabel = g.lesson.nextLesson === g.lesson.lesson
        ? `Đã xong · Học thêm ${esc(nextLbl)}`
        : `Đã xong · Học bài tiếp theo (${esc(nextLbl)})`;
    }

    box.innerHTML = `
      <p class="text-sm opacity-70 mb-2">Mục tiêu hôm nay · ${esc(dateStr)}</p>
      <div class="flex flex-col md:flex-row md:items-center gap-6">
        <div class="shrink-0 self-center">${ringSvg}</div>
        <div class="flex-1 min-w-0">
          <h1 class="text-xl sm:text-2xl font-bold">${headline}</h1>
          <div class="space-y-2 mt-3">
            ${isFirst ? '' : `
            <div class="goal-row">
              <span class="goal-dot goal-dot-rev"></span>
              <span class="flex-1 min-w-0">${revText}</span>
              ${g.review.complete ? '<span class="text-success text-xs font-semibold shrink-0">Xong</span>' : ''}
            </div>`}
            <div class="goal-row">
              <span class="goal-dot goal-dot-les"></span>
              <div class="flex-1 min-w-0">
                <div>${lesText}</div>
                ${grp ? `<div class="text-xs opacity-60">${esc(grp.name)}<span class="jp">${esc(jaPat)}</span></div>` : ''}
              </div>
              ${g.lesson.complete ? '<span class="text-success text-xs font-semibold shrink-0">Xong</span>' : ''}
            </div>
          </div>
          <button type="button" class="btn ${btnCls} btn-lg btn-block mt-4" data-goal-act="${g.action}" data-lesson="${g.lesson.lesson || ''}" data-next-lesson="${g.lesson.nextLesson || ''}">${btnLabel}</button>
        </div>
      </div>`;
  }

  function renderGoal() {
    const code = Minna.core.lang && Minna.core.lang.getCode();
    const isZh = code === 'zh';
    if ((isZh || code === 'ja') && Minna.core.learnflow && Minna.core.learnflow.todayGoal) {
      renderGoalZh();
      return;
    }
    const cfg = progress.config;
    const { learnflow } = Minna.core;
    const log = progress.logOn(todayKey());
    const plan = isZh && learnflow ? learnflow.todayPlan() : null;
    const due = plan ? plan.due : progress.dueIds().length;
    const left = plan ? (plan.due + plan.newCount) : Minna.views.session.dailyCount();
    const newLeft = plan ? plan.newCount : (left - due);
    // Đếm theo số từ (mỗi từ một lần), khớp với bảng lịch ôn; số lượt hiện ở dòng nhỏ.
    const done = progress.wordsDoneOn(todayKey()).length;
    const total = done + left;
    const pct = total ? Math.round((done / total) * 100) : 100;

    byId('t-date').textContent = 'Hôm nay, ' + new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric' });
    const ring = byId('t-ring');
    ring.style.setProperty('--value', pct);
    ring.setAttribute('aria-valuenow', pct);
    ring.classList.toggle('text-success', !left && total > 0);
    byId('t-ring-n').textContent = `${done}/${total}`;

    byId('t-headline').textContent = !total
      ? 'Bắt đầu hành trình nào!'
      : left ? `Còn ${left} từ cho hôm nay` : 'Xong mục tiêu hôm nay 🎉';
    const parts = [];
    if (due) parts.push(`${due} từ cần ôn`);
    const lessonsLabel = plan
      ? vocab.label(plan.lesson)
      : (cfg.learnLessons.map(vocab.label).join(', ') || 'chưa chọn bài');
    if (newLeft) parts.push(`${newLeft} từ mới (${lessonsLabel})`);
    byId('t-plan').textContent = left
      ? `Hôm nay: ${parts.join(' + ')}. Đã xong ${log.n} từ mới và ${log.r} lượt ôn.`
      : total
        ? `Bạn đã học ${log.n} từ mới và ôn ${log.r} lượt hôm nay. Muốn học thêm thì bấm "Học thêm từ mới".`
        : 'Chọn bài ở trang Học rồi bấm "Bắt đầu hôm nay".';

    const start = byId('t-start');
    start.disabled = !left;
    start.textContent = left ? `Bắt đầu hôm nay (${left} từ)` : 'Đã xong hôm nay';
    const review = byId('t-review');
    const learned = progress.schedule().length;
    review.disabled = !due && !learned;
    review.textContent = due ? `Chỉ ôn (${due})` : learned ? 'Ôn trước từ đã học' : 'Chưa có từ để ôn';
    byId('t-learn').textContent = newLeft ? 'Chỉ học từ mới' : 'Học thêm từ mới';
  }

  /* ---------- 2. Chuỗi ngày, lịch hoạt động, huy hiệu ---------- */

  function renderStreak() {
    const streak = progress.streak();
    const best = Math.max(progress.bestStreak(), streak);
    const goal = progress.config.newPerDay;
    byId('t-streak').textContent = `🔥 ${streak} ngày`;
    byId('t-best').textContent = `Kỷ lục: ${best} ngày`;

    // Lưới 20 tuần, mỗi cột là một tuần (thứ Hai ở trên cùng).
    const today = todayKey();
    const weekday = (new Date().getDay() + 6) % 7; // 0 = thứ Hai
    const first = addDays(today, -(HEAT_WEEKS - 1) * 7 - weekday);
    const cells = [];
    for (let i = 0; i < HEAT_WEEKS * 7; i++) {
      const day = addDays(first, i);
      if (day > today) { cells.push('<i class="heat-cell future"></i>'); continue; }
      const n = progress.activityOn(day);
      const level = n === 0 ? 0 : n < 10 ? 1 : n < 25 ? 2 : n < 50 ? 3 : 4;
      const log = progress.logOn(day);
      const met = log.n + log.r >= goal;
      cells.push(`<i class="heat-cell l${level}${met ? ' met' : ''}${day === today ? ' today' : ''}" title="${shortDate(day)}: ${log.n} từ mới, ${log.r} lượt ôn, ${log.q} câu kiểm tra"></i>`);
    }
    byId('t-heat').innerHTML = cells.join('');

    byId('t-badges').innerHTML = BADGES.map((b) => {
      const got = best >= b.days;
      return `<span class="badge ${got ? 'badge-warning' : 'badge-ghost opacity-60'} gap-1 py-3" title="${got ? 'Đã đạt' : `Học liên tục ${b.days} ngày để mở`}">
        ${got ? b.icon : '🔒'} ${esc(b.name)}</span>`;
    }).join('');

    const counts = progress.countByStatus();
    byId('m-known').textContent = counts.known;
    byId('m-learn').textContent = counts.learn;
    const { grammar } = Minna.core;
    byId('m-gram').textContent = grammar.all.filter((g) => progress.grammarKnown(g.id)).length;
    byId('m-gram-d').textContent = `trên ${grammar.all.length} mẫu`;
  }

  /* ---------- 3. Từ hay quên nhất ---------- */

  function hardChipHtml(item) {
    const map = {
      char: `Nhầm với ${esc(item.x || '?')}`,
      tone: 'Sai thanh',
      read: 'Quên cách đọc',
      meaning: 'Quên nghĩa',
      forgot: 'Quên khi ôn',
    };
    const label = map[item.kind] || 'Hay sai';
    return `<span class="hard-chip hard-chip-${esc(item.kind || 'forgot')}">${label}</span>`;
  }

  function renderHardZh() {
    const head = byId('t-hard-zh-head');
    const box = byId('t-hard');
    if (!box) return;
    const list = progress.hardList ? progress.hardList() : [];
    const today = todayKey();
    if (hardResult && hardResult.day !== today) hardResult = null;

    if (head) {
      head.innerHTML = `
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="card-title">Từ khó</h2>
          ${list.length ? `<span class="badge badge-warning badge-soft font-bold">${list.length}</span>` : ''}
        </div>
        <p class="text-xs opacity-70 mt-0.5 mb-3">Sai nhiều trong 30 ngày qua · đúng 3 lần liền (●●●) là ra khỏi danh sách</p>`;
    }

    const resHtml = hardResult ? `
      <div class="hard-result mb-3">
        <div class="font-bold">Kết quả: đúng ${hardResult.right} / ${hardResult.total}</div>
        ${hardResult.fixed && hardResult.fixed.length
          ? `<div class="text-xs mt-0.5">${hardResult.fixed.length} từ được khắc phục: <b>${hardResult.fixed.map((id) => esc(vocab.byId[id]?.kanji || vocab.byId[id]?.reading || id)).join(', ')}</b> → đã ra khỏi danh sách</div>`
          : ''}
      </div>` : '';

    if (!list.length) {
      box.innerHTML = `${resHtml}<div class="rounded-box bg-base-200 p-4 text-sm opacity-75">Chưa có từ nào khó. Từ nào bạn sai 2 lần trở lên sẽ hiện ở đây để luyện riêng.</div>`;
      return;
    }

    const maxShow = progress.HARD_SHOW || 8;
    const limit = hardExpanded ? list.length : maxShow;
    const shown = list.slice(0, limit);
    const tilesHtml = shown.map((item) => {
      const w = vocab.byId[item.id];
      if (!w) return '';
      const dots = [0, 1, 2].map((i) => `<i class="hard-dot${i < item.ok ? ' is-on' : ''}"></i>`).join('');
      const pyHtml = tonedPinyinHtml ? tonedPinyinHtml(w.reading) : esc(w.reading);
      return `<button type="button" class="hard-tile" data-hard-say="${esc(item.id)}" title="Bấm để nghe">
        <span class="jp text-2xl font-bold shrink-0">${esc(w.kanji || w.reading)}</span>
        <span class="min-w-0 flex-1 text-left">
          <span class="block text-sm truncate"><span class="font-semibold">${pyHtml}</span> <span class="opacity-80">${esc(w.meaning)}</span></span>
          <span class="block mt-1">${hardChipHtml(item)}</span>
        </span>
        <span class="hard-dots shrink-0" title="Đúng ${item.ok}/3 lần liên tiếp">${dots}</span>
      </button>`;
    }).join('');

    const moreCount = Math.max(0, list.length - maxShow);
    const moreHtml = moreCount > 0 ? `
      <div class="hard-more mt-3">
        <span class="text-xs opacity-80">${hardExpanded ? `Đang hiện tất cả <b>${list.length}</b> từ khó` : `Đang hiện ${maxShow} từ khó nhất · <b>+${moreCount} từ khác</b> đang chờ`}</span>
        <button type="button" class="link link-primary text-xs font-semibold" data-hard-toggle>${hardExpanded ? 'Thu gọn' : `Xem tất cả ${list.length} từ ›`}</button>
      </div>` : '';

    const btnHtml = hardResult
      ? `<button type="button" class="btn btn-outline btn-block mt-3" data-hard-check>↻ Kiểm tra lại (chấm chỉ tăng 1 lần mỗi ngày)</button>`
      : `<button type="button" class="btn btn-warning btn-block mt-3" data-hard-check>▶ ${list.length > maxShow ? `Kiểm tra ${maxShow} từ khó nhất` : `Kiểm tra ${list.length} từ khó`}</button>`;
    const footHtml = list.length > maxShow && !hardResult
      ? `<p class="text-xs opacity-60 text-center mt-2">Mỗi lượt ${maxShow} từ. Từ nào ra khỏi danh sách thì từ đang chờ được đẩy lên.</p>`
      : '';

    box.innerHTML = `${resHtml}<div class="grid gap-2 sm:grid-cols-2">${tilesHtml}</div>${moreHtml}${btnHtml}${footHtml}`;
  }

  function renderHard() {
    const code = Minna.core.lang && Minna.core.lang.getCode();
    if ((code === 'zh' || code === 'ja') && progress.hardList) {
      renderHardZh();
      return;
    }
    const ids = progress.hardestWords(8);
    byId('t-hard-go').hidden = !ids.length;
    byId('t-hard').innerHTML = ids.length
      ? `<div class="grid gap-2 sm:grid-cols-2">${ids.map((id) => {
        const w = vocab.byId[id];
        const card = progress.cardOf(id);
        return `<div class="flex items-center gap-3 rounded-box bg-base-200 px-3 py-2">
          <div class="min-w-0 flex-1">
            <div><span class="jp font-semibold text-lg">${esc(w.kanji || w.reading)}</span>${w.kanji ? ` <span class="jp text-sm opacity-70">${esc(w.reading)}</span>` : ''}</div>
            <div class="text-sm opacity-80 truncate">${esc(w.meaning)}</div>
          </div>
          <span class="badge badge-error badge-soft whitespace-nowrap">quên ${card.l} lần</span>
        </div>`;
      }).join('')}</div>`
      : '<p class="opacity-70">Chưa có từ nào bị quên. Khi bạn chấm "Quên" hoặc trả lời sai, từ đó sẽ hiện ở đây.</p>';
  }

  /* ---------- 4. Ngữ pháp và kanji của ngày ---------- */

  function renderGrammarOfDay() {
    const { grammar } = Minna.core;
    const set = grammar.sets[progress.config.grammarSet] || Object.values(grammar.sets)[0] || [];
    const items = set.flatMap((g) => g.items);
    const pool = items.filter((g) => !progress.grammarKnown(g.id));
    const list = pool.length ? pool : items;
    const g = list[dayNumber() % list.length];
    if (!g) { byId('t-gram').innerHTML = ''; return; }
    const known = progress.grammarKnown(g.id);
    const ex = g.examples[0];
    const exHtml = !ex ? '' : ex.length >= 3
      ? `<div><div class="jp">${esc(ex[0])}</div><div class="text-xs text-primary/80">${esc(ex[1])}</div><div class="text-sm opacity-70">${esc(ex[2])}</div></div>`
      : `<div><div class="jp">${esc(ex[0])}</div><div class="text-sm opacity-70">${esc(ex[1])}</div></div>`;
    byId('t-gram').innerHTML = `
      <div class="flex items-center gap-2">
        <h2 class="card-title text-base">Ngữ pháp của ngày</h2>
        <span class="badge badge-ghost badge-sm">${esc(grammar.byGroup[g.group].label)}</span>
      </div>
      <div class="jp text-2xl font-bold mt-1">${esc(g.pattern)}</div>
      <p class="opacity-80">${esc(g.meaning)}</p>
      ${g.form ? `<p class="text-sm"><span class="badge badge-ghost badge-sm mr-1">Cách ghép</span><span class="jp">${esc(g.form)}</span></p>` : ''}
      ${ex ? `<div class="rounded-box bg-base-200 p-3 mt-1 flex gap-2 items-start">
        <button class="btn btn-ghost btn-xs btn-square" data-say-ex aria-label="Nghe câu ví dụ">🔊</button>
        ${exHtml}
      </div>` : ''}
      <div class="card-actions mt-2">
        <button class="btn btn-sm ${known ? 'btn-ghost' : 'btn-success'}" data-gram-mark="${esc(g.id)}">${known ? 'Đã thuộc ✓' : 'Đánh dấu đã thuộc'}</button>
        <button class="btn btn-sm btn-outline" data-gram-open="${esc(g.group)}">Xem cả bài</button>
      </div>`;
    byId('t-gram').dataset.id = g.id;
  }

  function renderKanjiOfDay() {
    const isZh = Minna.core.lang && Minna.core.lang.getCode() === 'zh';
    const KANJI = (isZh ? window.HANZI_ZH : window.KANJI) || {};
    // Ưu tiên kanji trong các bài đang học.
    const curLessons = Minna.core.learnflow
      ? [Minna.core.learnflow.currentLesson()].filter(Boolean)
      : progress.config.learnLessons;
    const lessonChars = new Set(vocab.wordsOf(curLessons).flatMap((w) => [...(w.kanji || '')]).filter((c) => KANJI[c]));
    const pool = lessonChars.size ? [...lessonChars] : Object.keys(KANJI);
    const ch = pool[dayNumber() % pool.length];
    if (!ch || ch === kanjiShown) return; // không vẽ lại mỗi phút
    kanjiShown = ch;
    kanjiPanel.show({ kanji: ch });
  }

  /* ---------- 5. Dự báo và ước tính ---------- */

  const LV_LABELS = { rest: 'Nghỉ', light: 'Nhẹ', medium: 'Vừa', heavy: 'Nặng' };
  const ICON_CAL = '<svg class="w-4 h-4 shrink-0 mt-0.5 opacity-75" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>';
  const ICON_ARROW = '<svg class="w-4 h-4 shrink-0 mt-0.5 text-error" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>';
  const ICON_CHECK = '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

  const fmtDmy = (d) => `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  const fmtMy = (d) => `${d.getMonth() + 1}/${d.getFullYear()}`;

  function renderWeekZh() {
    const box = byId('t-week');
    const { forecast } = Minna.core;
    if (!box || !forecast) return;
    const days = forecast.weekLoad(7);
    const today = days[0];
    const headline = today.n > 0
      ? `Hôm nay cần ôn <span class="text-primary">${today.n} từ</span>`
      : 'Hôm nay không có từ nào cần ôn';
    const sub = today.n > 0
      ? `Khoảng ${today.minutes} phút.${today.overdue > 0 ? ` Trong đó có <b class="text-error">${today.overdue} từ của những ngày trước</b> chưa ôn.` : ''}`
      : 'Ngày nhẹ nhàng để nghỉ ngơi hoặc học từ mới.';

    const tiles = days.map((d, i) => {
      const isToday = i === 0;
      const canClick = isToday && d.n > 0;
      const tag = canClick ? 'button' : 'div';
      const attrs = canClick ? 'type="button" data-week-today title="Bấm để ôn ngay"' : '';
      return `<${tag} ${attrs} class="week-tile week-${d.level}${isToday ? ' is-today' : ''}">
        <span class="week-day">${esc(d.label)}</span>
        <span class="week-date">${esc(d.date)}</span>
        <b class="week-num">${d.n}</b>
        <span class="week-unit">từ</span>
        <span class="week-lv">${LV_LABELS[d.level]}</span>
      </${tag}>`;
    }).join('');

    box.innerHTML = `
      <div class="text-xs font-semibold uppercase tracking-wide opacity-60">Lịch ôn tuần này</div>
      <h2 class="text-xl font-bold mt-1">${headline}</h2>
      <p class="text-sm opacity-80 mt-0.5">${sub}</p>
      <div class="week-grid mt-3">${tiles}</div>
      <div class="week-note bg-base-200 mt-3">
        ${ICON_CAL}
        <div><b>Vì sao ngày nhiều, ngày ít?</b><br><span class="opacity-80">Mỗi từ có ngày hẹn ôn riêng. Từ nhớ tốt được hẹn xa hơn, từ hay quên được hẹn gần hơn. Hôm nào học nhiều từ mới thì vài hôm sau sẽ có nhiều từ cần ôn.</span></div>
      </div>
      <div class="week-note week-note-overdue mt-2">
        ${ICON_ARROW}
        <div><b>Bỏ một ngày thì sao?</b><br><span class="opacity-80">Từ chưa ôn không mất. Chúng dồn sang hôm sau và hiện màu đỏ. Ôn mỗi ngày một chút sẽ nhẹ hơn để dồn.</span></div>
      </div>`;
  }

  function renderRoadZh() {
    const box = byId('t-road');
    const { forecast } = Minna.core;
    if (!box || !forecast) return;
    const dp = forecast.defaultLessonPace ? forecast.defaultLessonPace() : forecast.defaultPace();
    if (roadPace === null) roadPace = dp.pick;
    const r = forecast.roadmapLessons ? forecast.roadmapLessons(roadPace) : forecast.roadmap(roadPace);

    const isZh = Minna.core.lang && Minna.core.lang.getCode() === 'zh';
    const headline = r.current
      ? `Xong <span class="text-primary">${esc(r.current.name)}</span> vào khoảng <span class="text-primary">${fmtDmy(r.current.finish)}</span>`
      : (isZh ? 'Bạn đã học hết các bài HSK!' : 'Bạn đã học hết các bài tiếng Nhật!');
    const sub = r.current
      ? `Đã học <b>${r.current.doneLessons}</b> / ${r.current.lessons} bài · mỗi tuần học <b>${r.perWeek}</b> bài thì còn khoảng <b>${r.weeksLeft}</b> tuần.`
      : (isZh ? 'Chúc mừng bạn đã hoàn thành toàn bộ các bài học HSK 1–9.' : 'Chúc mừng bạn đã hoàn thành toàn bộ các bài học tiếng Nhật.');

    const curIdx = r.nodes.findIndex((n) => n.state === 'current');
    const fillPct = curIdx >= 0
      ? Math.round((curIdx / Math.max(1, r.nodes.length - 1)) * 100)
      : (r.nodes.every((n) => n.state === 'done') ? 100 : 0);

    const nodesHtml = r.nodes.map((n) => {
      const dotContent = n.state === 'done' ? ICON_CHECK : (n.state === 'current' ? `${n.doneLessons}/${n.lessons}` : '');
      const bottom = n.state === 'done'
        ? 'Đã xong'
        : (n.state === 'current' && n.finish ? fmtDmy(n.finish) : (n.finish ? fmtMy(n.finish) : ''));
      return `<div class="road-node road-${n.state}">
        <span class="road-here">${n.state === 'current' ? 'Bạn ở đây' : ''}</span>
        <span class="road-dot">${dotContent}</span>
        <span class="road-name">${esc(n.name)}</span>
        <span class="road-count">${n.lessons} bài</span>
        <span class="road-sub">${esc(bottom)}</span>
      </div>`;
    }).join('');

    const paces = forecast.LESSON_PACES || [1, 2, 3, 5];
    const pacesHtml = paces.map((p) => `
      <button type="button" class="btn btn-sm min-h-11 ${p === roadPace ? 'btn-primary' : 'btn-outline'}" data-pace="${p}">${p} bài</button>`).join('');
    const paceNote = dp.actual !== null
      ? `4 tuần qua bạn học xong khoảng <b>${dp.actual.toLocaleString('vi-VN')}</b> bài mỗi tuần.`
      : 'Chưa đủ dữ liệu, tạm tính 3 bài mỗi tuần.';

    box.innerHTML = `
      <div class="text-xs font-semibold uppercase tracking-wide opacity-60">Chặng đường học</div>
      <h2 class="text-xl font-bold mt-1">${headline}</h2>
      <p class="text-sm opacity-80 mt-0.5">${sub}</p>
      <div class="road-wrap mt-3">
        <div class="road">
          <div class="road-line"><i style="width:${fillPct}%"></i></div>
          ${nodesHtml}
        </div>
      </div>
      <div class="rounded-box bg-base-200 p-3 mt-3">
        <div class="text-xs font-semibold opacity-80 mb-2">Mỗi tuần bạn học mấy bài?</div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">${pacesHtml}</div>
        <p class="text-xs opacity-70 mt-2">${paceNote}</p>
      </div>`;
  }

  function renderForecast() {
    const code = Minna.core.lang && Minna.core.lang.getCode();
    if ((code === 'zh' || code === 'ja') && Minna.core.forecast) {
      renderWeekZh();
      renderRoadZh();
      return;
    }
    const today = todayKey();
    const forecast = Array.from({ length: FORECAST_DAYS }, (_, i) => {
      const day = addDays(today, i);
      return [i === 0 ? 'Hôm nay' : shortDate(day), progress.dueCountOn(day, i === 0)];
    });
    barChart(byId('t-fc'), forecast);

    const avg = progress.averageNewPerDay(14);
    const pace = avg || progress.config.newPerDay;
    byId('t-pace').textContent = avg
      ? `Tốc độ 14 ngày qua: khoảng ${Math.round(avg * 10) / 10} từ mới mỗi ngày học.`
      : `Chưa đủ dữ liệu, tạm tính theo mục tiêu ${pace} từ mới mỗi ngày.`;
    byId('t-eta').innerHTML = vocab.groups.map((g) => {
      const words = vocab.wordsOf(g.lessons);
      const c = progress.countByStatus(words);
      const learned = words.length - c.new;
      const pct = Math.round((learned / words.length) * 100);
      const days = Math.ceil(c.new / pace);
      const finish = new Date(Date.now() + days * 86400000).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric', year: 'numeric' });
      return `<div>
        <div class="flex justify-between text-sm"><span class="font-semibold">${esc(g.name)} <span class="opacity-60 font-normal">${esc(g.desc)}</span></span>
          <span>${learned}/${words.length} từ</span></div>
        <progress class="progress progress-primary w-full" value="${learned}" max="${words.length}"></progress>
        <div class="text-xs opacity-70">${c.new ? `Còn ${c.new} từ mới · khoảng ${days} ngày nữa, xong vào ${finish}` : 'Đã học hết 🎉'} (${pct}%)</div>
      </div>`;
    }).join('');
  }

  function init() {
    const lang = Minna.core.lang;
    kanjiPanel = new Minna.ui.KanjiPanel(byId('t-kanji'), { title: lang && lang.t ? lang.t('kanjiOfDay') : 'Kanji của ngày' });
    const goalZhBox = byId('t-goal-zh');
    if (goalZhBox) {
      goalZhBox.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-goal-act]');
        if (!btn) return;
        const act = btn.dataset.goalAct;
        const lesson = Number(btn.dataset.lesson) || (Minna.core.learnflow && Minna.core.learnflow.currentLesson());
        const nextLesson = Number(btn.dataset.nextLesson) || lesson;
        const isZh = Minna.core.lang && Minna.core.lang.getCode() === 'zh';
        if (!isZh) {
          if (act === 'review-then-lesson') Minna.views.session.start('daily');
          else if (act === 'review') Minna.views.session.start('review');
          else if (act === 'next-lesson') {
            const list = new Set(progress.config.learnLessons || []);
            if (nextLesson) list.add(nextLesson);
            progress.updateConfig({ jaCurrent: nextLesson, learnLessons: [...list].sort((a, b) => a - b) });
            Minna.views.session.start('learn');
          } else Minna.views.session.start('learn');
          return;
        }
        if (act === 'review-then-lesson') Minna.views.session.start('review', [], { thenGuided: true });
        else if (act === 'review') Minna.views.session.start('review');
        else if (act === 'next-lesson') Minna.views.session.start('guided', { lesson: nextLesson, ignoreQuota: true });
        else Minna.views.session.start('guided', { lesson });
      });
    }
    byId('t-start').addEventListener('click', () => {
      const isZh = Minna.core.lang && Minna.core.lang.getCode() === 'zh';
      if (isZh && Minna.core.learnflow) {
        const plan = Minna.core.learnflow.todayPlan();
        if (plan.due) Minna.views.session.start('review', [], { thenGuided: true });
        else if (plan.newCount && plan.lesson) Minna.views.session.start('guided', { lesson: plan.lesson });
      } else {
        Minna.views.session.start('daily');
      }
    });
    byId('t-review').addEventListener('click', () => {
      if (progress.dueIds().length) Minna.views.session.start('review');
      else Minna.views.session.start('practice', progress.schedule().slice(0, PRACTICE_SIZE).map(({ id }) => id));
    });
    byId('t-learn').addEventListener('click', () => Minna.router.go('learn'));
    byId('t-hard-go').addEventListener('click', () => Minna.views.session.start('hard', progress.hardestWords(8)));
    byId('t-hard').addEventListener('click', (e) => {
      const sayBtn = e.target.closest('[data-hard-say]');
      if (sayBtn) {
        const w = vocab.byId[sayBtn.dataset.hardSay];
        if (w) speak(w);
        return;
      }
      if (e.target.closest('[data-hard-toggle]')) {
        hardExpanded = !hardExpanded;
        renderHardZh();
        return;
      }
      if (e.target.closest('[data-hard-check]') && progress.hardList) {
        const list = progress.hardList().slice(0, progress.HARD_SHOW || 8);
        if (list.length) Minna.views.session.start('hardcheck', list);
      }
    });
    const weekBox = byId('t-week');
    if (weekBox) {
      weekBox.addEventListener('click', (e) => {
        if (e.target.closest('[data-week-today]') && progress.dueIds().length) {
          Minna.views.session.start('review');
        }
      });
    }
    const roadBox = byId('t-road');
    if (roadBox) {
      roadBox.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-pace]');
        if (!btn) return;
        roadPace = Number(btn.dataset.pace);
        renderRoadZh();
      });
    }
    byId('t-gram').addEventListener('click', (e) => {
      const { grammar } = Minna.core;
      const g = grammar.byId[byId('t-gram').dataset.id];
      if (!g) return;
      if (e.target.closest('[data-say-ex]') && g.examples[0]) speak({ kanji: g.examples[0][0], reading: g.examples[0][0] });
      else if (e.target.closest('[data-gram-mark]')) { progress.setGrammarKnown(g.id, !progress.grammarKnown(g.id)); renderGrammarOfDay(); }
      else if (e.target.closest('[data-gram-open]')) {
        progress.updateConfig({ grammarSet: grammar.byGroup[g.group].set, grammarGroup: g.group, ...(isZh ? { _gramManual: true } : {}) });
        Minna.router.go('grammar');
      }
    });
    // Cập nhật thời gian còn lại mỗi phút khi đang mở trang Hôm nay.
    setInterval(() => { if (Minna.router.current === 'today' && !document.hidden) render(); }, REFRESH_MS);
  }

  Minna.views.today = { init, render, setHardResult };
})(window.Minna);
