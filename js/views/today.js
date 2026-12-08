/**
 * Trang "Hôm nay": mục tiêu ngày (gộp ôn + từ mới), chuỗi ngày và lịch hoạt động, từ hay quên,
 * ngữ pháp và kanji của ngày, dự báo 7 ngày, ước tính ngày học xong.
 */
(function (Minna) {
  'use strict';

  const { byId, todayKey, addDays, shortDate, escapeHtml: esc } = Minna.core.utils;
  const { progress, vocab, srs } = Minna.core;
  const { barChart, speak } = Minna.ui.components;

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

  function renderGoal() {
    const cfg = progress.config;
    const isZh = Minna.core.lang && Minna.core.lang.getCode() === 'zh';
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
        ? `Bạn đã học ${log.n} từ mới và ôn ${log.r} lượt hôm nay. Muốn học thêm thì bấm "Chỉ học từ mới".`
        : 'Chọn bài ở trang Học mới rồi bấm "Bắt đầu hôm nay".';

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

  function renderHard() {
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
    const curLessons = isZh && Minna.core.learnflow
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

  function renderForecast() {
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

  Minna.views.today = { init, render };
})(window.Minna);
