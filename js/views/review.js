/**
 * Trang "Ôn tập": nút ôn từ đến hạn, ôn trước (không đổi lịch) và lịch ôn từng từ, chia trang.
 */
(function (Minna) {
  'use strict';

  const { byId, todayKey, addDays, shortDate, timeUntil, escapeHtml: esc } = Minna.core.utils;
  const { progress, vocab, srs } = Minna.core;

  const WEEK_DAYS = 7;
  const PAGE_SIZE = 30;
  const PRACTICE_SIZE = 20;
  const REFRESH_MS = 60 * 1000;
  const BADGE = { overdue: 'badge-error', due: 'badge-warning', soon: 'badge-info', later: 'badge-ghost' };
  let filter = 'all';
  let page = 0;

  function filteredSchedule() {
    const today = todayKey();
    const weekEnd = addDays(today, WEEK_DAYS);
    const all = progress.schedule();
    const now = Date.now();
    if (filter === 'due') return all.filter(({ card }) => srs.isDue(card, today, now));
    if (filter === 'week') return all.filter(({ card }) => card.due <= weekEnd);
    return all;
  }

  /** Từ để "ôn trước": trong danh sách đang lọc, ưu tiên từ chưa đến hạn gần hạn nhất. */
  function practiceIds() {
    const today = todayKey();
    const now = Date.now();
    const rows = filteredSchedule();
    const ahead = rows.filter(({ card }) => !srs.isDue(card, today, now));
    return (ahead.length ? ahead : rows).slice(0, PRACTICE_SIZE).map(({ id }) => id);
  }

  /** Thời gian còn lại của từ vừa quên (học lại theo giờ). */
  function relearnLeft(at, now) {
    if (at <= now) return { state: 'due', text: 'Đến giờ ôn lại', ms: 0 };
    const min = Math.ceil((at - now) / 60000);
    const h = Math.floor(min / 60);
    return { state: 'soon', text: h ? `Còn ${h} giờ${min % 60 ? ` ${min % 60} phút` : ''}` : `Còn ${min} phút`, ms: at - now };
  }

  function renderReviewBar() {
    const due = progress.dueIds().length;
    const go = byId('sc-review');
    go.disabled = !due;
    go.textContent = due ? `▶ Ôn từ đến hạn (${due})` : 'Không có từ đến hạn';
    const n = practiceIds().length;
    const extra = byId('sc-practice');
    extra.disabled = !n;
    extra.textContent = n ? `Ôn trước ${n} từ (không đổi lịch)` : 'Chưa có từ để ôn thêm';
    byId('sc-review-note').textContent = due
      ? 'Ôn từ đến hạn sẽ cập nhật lịch ôn theo cách bạn chấm.'
      : 'Hết từ đến hạn rồi. Bạn vẫn có thể ôn trước các từ sắp đến hạn; cách này không làm thay đổi lịch ôn.';
  }

  /** Các số trang cần hiện: trang đầu, cuối và quanh trang hiện tại; null là dấu "…". */
  function pageList(pages) {
    const want = new Set([0, pages - 1, page - 1, page, page + 1]);
    const out = [];
    for (let i = 0; i < pages; i++) {
      if (!want.has(i)) continue;
      if (out.length && out[out.length - 1] !== null && i - out[out.length - 1] > 1) out.push(null);
      out.push(i);
    }
    return out;
  }

  function renderPager(total) {
    const pages = Math.ceil(total / PAGE_SIZE);
    byId('sc-pager').hidden = pages <= 1;
    if (pages <= 1) return;
    byId('sc-prev').disabled = page === 0;
    byId('sc-next').disabled = page >= pages - 1;
    byId('sc-pages').innerHTML = pageList(pages).map((i) => (i === null
      ? '<button class="join-item btn btn-sm btn-disabled" tabindex="-1">…</button>'
      : `<button class="join-item btn btn-sm${i === page ? ' btn-active btn-primary' : ''}" data-page="${i}" aria-label="Trang ${i + 1}"${i === page ? ' aria-current="page"' : ''}>${i + 1}</button>`)).join('');
  }

  function render() {
    renderReviewBar();
    document.querySelectorAll('#sc-filter [data-filter]').forEach((tab) => {
      tab.classList.toggle('tab-active', tab.dataset.filter === filter);
      tab.setAttribute('aria-selected', String(tab.dataset.filter === filter));
    });
    const rows = filteredSchedule();
    const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    if (page > pages - 1) page = pages - 1;
    const from = page * PAGE_SIZE;
    const now = Date.now();
    byId('sc-count').textContent = rows.length > PAGE_SIZE
      ? `${rows.length} từ · ${from + 1}–${Math.min(rows.length, from + PAGE_SIZE)}`
      : `${rows.length} từ`;
    byId('sc-tb').innerHTML = rows.length
      ? rows.slice(from, from + PAGE_SIZE).map(({ id, card }, i) => {
        const isChar = progress.isKanjiId(id);
        const ch = isChar ? id.slice(2) : '';
        const hd = isChar && window.HANZI_ZH ? window.HANZI_ZH[ch] : null;
        const w = vocab.byId[id] || (hd ? { kanji: ch, reading: hd.py || '', meaning: `${hd.hv} · ${hd.vi}`, lesson: null } : null);
        if (!w) return '';
        const left = srs.isRelearning(card) ? relearnLeft(card.at, now) : timeUntil(card.due, now);
        return `<tr>
          <td class="opacity-60">${from + i + 1}</td>
          <td><span class="jp font-semibold">${esc(w.kanji || w.reading)}</span>${w.kanji ? `<div class="jp text-xs opacity-70">${esc(w.reading)}</div>` : ''}</td>
          <td>${esc(w.meaning)}</td>
          <td class="whitespace-nowrap">${isChar ? 'Chữ Hán' : esc(vocab.label(w.lesson))}</td>
          <td class="whitespace-nowrap">${shortDate(card.due)}</td>
          <td><span class="badge badge-sm ${BADGE[left.state]} whitespace-nowrap">${left.text}</span></td>
          <td class="hidden sm:table-cell whitespace-nowrap">${srs.intervalText(card)}</td>
        </tr>`;
      }).join('')
      : `<tr><td colspan="7" class="text-center opacity-70 py-6">${filter === 'due'
        ? 'Không có từ nào cần ôn lúc này.'
        : 'Chưa có từ nào trong lịch ôn. Hãy học từ mới trước.'}</td></tr>`;
    renderPager(rows.length);
  }

  /** Số từ đến hạn hiện trên mục "Ôn tập" ở menu (ẩn khi bằng 0). */
  function updateBadge() {
    const due = progress.dueIds().length;
    document.querySelectorAll('.nav-due').forEach((el) => {
      el.hidden = !due;
      el.textContent = due > 99 ? '99+' : String(due);
      el.parentElement.setAttribute('aria-label', due ? `Ôn tập, ${due} từ cần ôn` : 'Ôn tập');
    });
  }

  function goPage(n) {
    page = n;
    render();
    byId('sc-filter').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function init() {
    byId('sc-review').addEventListener('click', () => Minna.views.session.start('review'));
    byId('sc-practice').addEventListener('click', () => Minna.views.session.start('practice', practiceIds()));
    byId('sc-filter').addEventListener('click', (e) => {
      const tab = e.target.closest('[data-filter]');
      if (!tab) return;
      filter = tab.dataset.filter;
      page = 0;
      render();
    });
    byId('sc-prev').addEventListener('click', () => goPage(Math.max(0, page - 1)));
    byId('sc-next').addEventListener('click', () => goPage(page + 1));
    byId('sc-pages').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-page]');
      if (btn) goPage(Number(btn.dataset.page));
    });
    setInterval(() => {
      if (document.hidden) return;
      updateBadge();
      if (Minna.router.current === 'review') render();
    }, REFRESH_MS);
  }

  Minna.views.review = { init, render, updateBadge };
})(window.Minna);
