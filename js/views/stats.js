/** Trang "Thống kê": tổng quan, lượt ôn 30 ngày, tiến độ từng bài, sao lưu/khôi phục. */
(function (Minna) {
  'use strict';

  const { byId, todayKey, addDays, shortDate } = Minna.core.utils;
  const { progress, vocab } = Minna.core;
  const { barChart } = Minna.ui.components;

  const HISTORY_DAYS = 30;
  const RESET_CONFIRM_MS = 4000;

  /** Chi tiết một ngày cho chú thích khi rê chuột: "01/12: 10 từ mới · 6 lượt ôn · 5 câu kiểm tra". */
  function dayDetail(day) {
    const l = progress.logOn(day);
    const { lang } = Minna.core;
    const isZh = lang && lang.getCode() === 'zh';
    const t = (k, fb) => (lang && lang.t ? lang.t(k) : fb);
    const parts = [
      [l.n, 'từ mới'], [l.r, 'lượt ôn từ'], [l.q, `câu kiểm tra (đúng ${l.qc})`],
      [l.kn, t('kanjiNew', 'kanji mới')], [l.kr, t('kanjiReview', 'lượt ôn kanji')],
      ...(isZh ? [] : [[l.rn, 'bộ thủ mới'], [l.rr, 'lượt ôn bộ thủ']]),
    ].filter(([n]) => n).map(([n, name]) => `${n} ${name}`);
    return `${shortDate(day)}: ${parts.length ? parts.join(' · ') : 'chưa học'}`;
  }

  /** Hiện chi tiết của một cột (ngày) ở dòng bên dưới biểu đồ và tô đậm cột đó. */
  function selectBar(index) {
    const bars = byId('st-30').querySelectorAll('[data-bar]');
    const bar = bars[index];
    if (!bar) return;
    bars.forEach((b) => b.classList.toggle('on', b === bar));
    byId('st-30-tip').textContent = bar.dataset.tip;
  }

  function render() {
    const counts = progress.countByStatus();
    byId('st-known').textContent = counts.known;
    byId('st-learn').textContent = counts.learn;
    byId('st-new').textContent = counts.new;
    const { grammar } = Minna.core;
    const gramKnown = grammar.all.filter((g) => progress.grammarKnown(g.id)).length;
    byId('st-gram').textContent = gramKnown;
    const isZh = Minna.core.lang && Minna.core.lang.getCode() === 'zh';
    byId('st-gram-d').textContent = isZh ? `trên ${grammar.all.length} mẫu (HSK 1–3)` : `trên ${grammar.all.length} mẫu (Minna, N3, N2)`;

    const today = todayKey();
    const history = [];
    for (let i = HISTORY_DAYS - 1; i >= 0; i--) {
      const day = addDays(today, -i);
      history.push([i % 5 === 0 ? shortDate(day) : '', progress.activityOn(day), dayDetail(day)]);
    }
    barChart(byId('st-30'), history);
    selectBar(HISTORY_DAYS - 1);

    renderLessons();
  }

  let statsLevel = null;
  const lbar = (label, c, total) => `<div class="lbar" role="img" aria-label="${label}: ${c.known} đã thuộc, ${c.learn} đang học, ${c.new} chưa học">
          <i style="width:${(c.known / total) * 100}%;background:var(--color-success)"></i><i style="width:${(c.learn / total) * 100}%;background:var(--color-warning)"></i>
        </div>`;

  /** "Theo từng bài": tab N5 / N4 / N3 / N2 kèm tiến độ cả cấp, chỉ hiện bài của cấp đang mở. */
  function renderLessons() {
    const groups = vocab.groups;
    if (!groups.some((g) => g.key === statsLevel)) {
      const saved = progress.config.lessonLevel;
      statsLevel = groups.some((g) => g.key === saved) ? saved : groups[0].key;
    }
    const group = groups.find((g) => g.key === statsLevel);
    const tabs = groups.map((g) => {
      const words = g.lessons.flatMap((l) => vocab.byLesson[l]);
      const c = progress.countByStatus(words);
      const pct = Math.round(((c.known + c.learn) / words.length) * 100);
      const on = g.key === group.key;
      return `<button role="tab" class="tab gap-1 ${on ? 'tab-active' : ''}" data-st-level="${g.key}" aria-selected="${on}" title="${g.desc}">
        ${g.name}<span class="opacity-60 text-xs">${pct}%</span></button>`;
    }).join('');
    const all = group.lessons.flatMap((l) => vocab.byLesson[l]);
    const ca = progress.countByStatus(all);
    const rows = group.lessons.map((lesson) => {
      const words = vocab.byLesson[lesson];
      const c = progress.countByStatus(words);
      return `<div class="lrow">
        <span>${vocab.label(lesson)}</span>
        ${lbar(vocab.label(lesson), c, words.length)}
        <span class="count">${c.known + c.learn}/${words.length}</span>
      </div>`;
    }).join('');
    byId('st-ls').innerHTML = `<div role="tablist" class="tabs tabs-box mb-2">${tabs}</div>
      <div class="lrow font-semibold mb-1">
        <span>Cả ${group.name}</span>
        ${lbar(`Cả ${group.name}`, ca, all.length)}
        <span class="count">${ca.known + ca.learn}/${all.length}</span>
      </div>
      <p class="text-xs opacity-70 mb-2">${group.desc} · ${group.lessons.length} bài · ${ca.known} từ đã thuộc, ${ca.learn} đang học, ${ca.new} chưa học</p>
      <div class="st-ls-list">${rows}</div>`;
  }

  const message = (text) => { byId('d-msg').textContent = text; };

  async function copyBackup() {
    const text = progress.exportJson();
    try {
      await navigator.clipboard.writeText(text);
      message('Đã sao chép mã sao lưu. Hãy dán vào ghi chú hoặc tin nhắn để giữ lại.');
    } catch (err) {
      const box = byId('d-in');
      box.value = text;
      box.select();
      message('Trình duyệt chặn sao chép tự động. Mã đã hiện trong ô bên dưới, hãy tự sao chép.');
    }
  }

  function downloadBackup() {
    const blob = new Blob([progress.exportJson()], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `minna-sao-luu-${todayKey()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    message('Đã tải file sao lưu.');
  }

  function restore(text) {
    try {
      progress.importJson(text.trim());
      byId('d-in').value = '';
      message('Đã khôi phục và gộp tiến độ.');
      render();
    } catch (err) {
      message('Mã sao lưu không hợp lệ.');
    }
  }

  function setupReset() {
    const btn = byId('d-reset');
    const label = btn.textContent;
    let armed = null;
    btn.addEventListener('click', () => {
      if (armed) {
        clearTimeout(armed);
        armed = null;
        btn.textContent = label;
        progress.resetProgress();
        Minna.core.cloud.sync({ replace: true });
        message('Đã xoá toàn bộ tiến độ.');
        render();
        return;
      }
      btn.textContent = 'Bấm lần nữa để xác nhận xoá';
      armed = setTimeout(() => { armed = null; btn.textContent = label; }, RESET_CONFIRM_MS);
    });
  }

  function bindBars() {
    const chart = byId('st-30');
    const pick = (e) => {
      const bar = e.target.closest('[data-bar]');
      if (bar) selectBar(Number(bar.dataset.bar));
    };
    chart.addEventListener('mouseover', pick);
    chart.addEventListener('click', pick);
    chart.addEventListener('focusin', pick);
  }

  function init() {
    byId('st-ls').addEventListener('click', (e) => {
      const tab = e.target.closest('[data-st-level]');
      if (!tab) return;
      statsLevel = tab.dataset.stLevel;
      renderLessons();
    });
    bindBars();
    byId('d-copy').addEventListener('click', copyBackup);
    byId('d-dl').addEventListener('click', downloadBackup);
    byId('d-imp').addEventListener('click', () => restore(byId('d-in').value));
    byId('d-file').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) file.text().then(restore);
      e.target.value = '';
    });
    setupReset();
  }

  Minna.views.stats = { init, render };
})(window.Minna);
