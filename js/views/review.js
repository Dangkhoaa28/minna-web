/**
 * Trang "Ôn tập": nút ôn từ đến hạn, ôn trước (không đổi lịch) và lịch ôn từng từ, chia trang.
 */
(function (Minna) {
  'use strict';

  const { byId, todayKey, addDays, shortDate, timeUntil, escapeHtml: esc } = Minna.core.utils;
  const { progress, vocab, srs } = Minna.core;

  const WEEK_DAYS = 7;
  const PAGE_SIZE = 30;
  const REFRESH_MS = 60 * 1000;
  const BADGE = { overdue: 'badge-error', due: 'badge-warning', soon: 'badge-info', later: 'badge-ghost' };
  let filter = 'all';
  let query = '';

  /** Bỏ dấu tiếng Việt, chữ thường, katakana → hiragana để tìm cho dễ. */
  const norm = (str) => String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase()
    .replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

  /** Từ (hoặc chữ Hán lẻ) ứng với một dòng lịch ôn, để hiện và để tìm. */
  function itemOfId(id) {
    if (vocab.byId[id]) return vocab.byId[id];
    if (progress.isKanjiId(id) && window.HANZI_ZH) {
      const hd = window.HANZI_ZH[id.slice(2)];
      if (hd) return { kanji: id.slice(2), reading: hd.py || '', meaning: `${hd.hv} · ${hd.vi}`, lesson: null };
    }
    return null;
  }

  /** Dòng có khớp ô tìm kiếm (theo chữ, cách đọc, romaji hoặc nghĩa) không. */
  function matches(id) {
    if (!query) return true;
    const w = itemOfId(id);
    if (!w) return false;
    const q = norm(query);
    const romaji = window.wanakana && w.reading && !/[a-z]/i.test(w.reading) ? window.wanakana.toRomaji(w.reading) : '';
    return [w.kanji, w.reading, w.meaning, romaji].some((x) => norm(x).includes(q));
  }
  let page = 0;

  function filteredSchedule() {
    const today = todayKey();
    const weekEnd = addDays(today, WEEK_DAYS);
    const all = progress.schedule();
    const now = Date.now();
    const found = query ? all.filter(({ id }) => matches(id)) : all;
    if (filter === 'due') return found.filter(({ card }) => srs.isDue(card, today, now));
    if (filter === 'week') return found.filter(({ card }) => card.due <= weekEnd);
    return found;
  }

  /** Thời gian còn lại tới một thời điểm chính xác (ms): còn N ngày → còn N giờ → còn N phút. */
  function leftUntil(at, now) {
    if (at <= now) return { state: 'due', text: 'Cần ôn ngay', ms: 0 };
    const min = Math.ceil((at - now) / 60000);
    const d = Math.floor(min / 1440);
    const h = Math.floor(min / 60);
    const text = d ? `Còn ${d} ngày` : h ? `Còn ${h} giờ` : `Còn ${min} phút`;
    return { state: at - now < 86400000 ? 'soon' : 'later', text, ms: at - now };
  }

  /** Lịch ôn của một thẻ: thẻ có giờ chính xác thì đếm tới giờ đó, thẻ cũ thì tính theo ngày. */
  function leftOf(card, now) {
    if (srs.isRelearning(card)) return relearnLeft(card.at, now);
    if (card.dt) return leftUntil(card.dt, now);
    return timeUntil(card.due, now);
  }

  /** Thời gian còn lại của từ vừa quên (học lại theo giờ). */
  function relearnLeft(at, now) {
    if (at <= now) return { state: 'due', text: 'Cần ôn ngay', ms: 0 };
    const min = Math.ceil((at - now) / 60000);
    const h = Math.floor(min / 60);
    return { state: 'soon', text: h ? `Còn ${h} giờ` : `Còn ${min} phút`, ms: at - now };
  }

  function renderReviewBar() {
    const due = progress.dueIds().length;
    const go = byId('sc-review');
    go.disabled = !due;
    go.textContent = due ? `▶ Ôn ngay (${due} từ)` : 'Chưa có từ cần ôn';
    byId('sc-review-note').textContent = due
      ? 'Lịch ôn của từng từ sẽ cập nhật theo cách bạn chấm.'
      : 'Hết từ cần ôn rồi. Từ nào tới lúc ôn sẽ hiện ở đây.';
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

  const isZh = Minna.core.lang && Minna.core.lang.getCode() === 'zh';

  /** Ô tự thêm từ và danh sách từ đã tự thêm (có nút xoá). */
  function renderCustom() {
    const words = progress.customWords();
    const box = byId('sc-mine');
    box.hidden = !words.length;
    byId('sc-mine-sum').textContent = `Từ bạn đã tự thêm (${words.length})`;
    byId('sc-mine-tb').innerHTML = words.map((w) => {
      const card = progress.cardOf(w.id);
      return `<tr>
        <td><span class="jp font-semibold">${esc(w.kanji || w.reading)}</span>${w.kanji && w.reading !== w.kanji ? `<div class="jp text-xs opacity-70">${esc(w.reading)}</div>` : ''}</td>
        <td>${esc(w.meaning)}</td>
        <td class="whitespace-nowrap">${card ? (() => { const l = leftOf(card, Date.now()); return `<span class="badge badge-sm ${BADGE[l.state]}">${l.text}</span>`; })() : ''}</td>
        <td class="text-right"><button type="button" class="btn btn-ghost btn-xs text-error" data-del-custom="${esc(w.id)}" aria-label="Xoá ${esc(w.kanji || w.reading)}">Xoá</button></td>
      </tr>`;
    }).join('');
  }

  function addCustom(e) {
    e.preventDefault();
    const k = byId('sc-add-k');
    const r = byId('sc-add-r');
    const m = byId('sc-add-m');
    const msg = byId('sc-add-msg');
    const word = progress.addCustomWord({ kanji: k.value, reading: r.value, meaning: m.value });
    if (!word) {
      msg.className = 'text-sm text-error';
      msg.textContent = 'Cần nhập nghĩa và ít nhất chữ viết hoặc cách đọc.';
      (m.value.trim() ? (k.value.trim() ? m : r) : m).focus();
      return;
    }
    msg.className = 'text-sm text-success';
    msg.textContent = `Đã thêm "${word.kanji || word.reading}" vào lịch ôn. Bấm "Ôn ngay" để ôn luôn.`;
    k.value = '';
    r.value = '';
    m.value = '';
    k.focus();
    updateBadge();
    render();
  }

  function render() {
    renderReviewBar();
    renderCustom();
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
        const topicObj = !isChar && w.lesson === null && Minna.core.topics ? Minna.core.topics.byWordId(id) : null;
        const srcLabel = isChar ? 'Chữ Hán' : (topicObj ? topicObj.name : vocab.label(w.lesson));
        const left = leftOf(card, now);
        return `<tr>
          <td class="opacity-60">${from + i + 1}</td>
          <td><span class="jp font-semibold">${esc(w.kanji || w.reading)}</span>${w.kanji ? `<div class="jp text-xs opacity-70">${esc(w.reading)}</div>` : ''}</td>
          <td>${esc(w.meaning)}</td>
          <td class="whitespace-nowrap">${esc(srcLabel)}</td>
          <td><span class="badge badge-sm ${BADGE[left.state]} whitespace-nowrap">${left.text}</span></td>
          <td class="hidden sm:table-cell whitespace-nowrap">${srs.intervalText(card)}</td>
        </tr>`;
      }).join('')
      : `<tr><td colspan="6" class="text-center opacity-70 py-6">${filter === 'due'
        ? 'Không có từ nào cần ôn lúc này.'
        : query ? `Không tìm thấy từ nào khớp "${esc(query)}".` : 'Chưa có từ nào trong lịch ôn. Hãy học từ mới trước.'}</td></tr>`;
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
    if (isZh) {
      byId('sc-add-k-lbl').textContent = 'Chữ Hán';
      byId('sc-add-r-lbl').textContent = 'Pinyin';
      byId('sc-add-k').placeholder = '猫';
      byId('sc-add-k').lang = 'zh';
      byId('sc-add-r').placeholder = 'māo';
      byId('sc-add-r').lang = 'zh';
    }
    // Tiếng Nhật: gõ romaji ở ô cách đọc tự đổi sang hiragana (neko → ねこ).
    if (!isZh && window.wanakana) window.wanakana.bind(byId('sc-add-r'), { IMEMode: true });
    byId('sc-add').addEventListener('submit', addCustom);
    byId('sc-search').addEventListener('input', (e) => {
      query = e.target.value.trim();
      page = 0;
      render();
    });
    byId('sc-mine-tb').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-del-custom]');
      if (!btn) return;
      progress.removeCustomWord(btn.dataset.delCustom);
      byId('sc-add-msg').textContent = '';
      updateBadge();
      render();
    });
    byId('sc-review').addEventListener('click', () => Minna.views.session.start('review'));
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
