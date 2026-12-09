/** Nút đổi ngôn ngữ Nhật / Trung trên thanh trên cùng. */
(function (Minna) {
  'use strict';

  const { lang, progress } = Minna.core;

  function render() {
    const box = document.getElementById('lang-switch');
    if (!box || !lang) return;
    const current = lang.getCode();
    document.querySelectorAll('[data-lang-only]').forEach((el) => {
      el.hidden = !el.dataset.langOnly.split(/\s+/).includes(current);
    });
    if (current === 'zh') {
      const { vocab, learnflow } = Minna.core;
      const grp = (vocab && learnflow && vocab.groupOf) ? vocab.groupOf(learnflow.currentLesson()) : null;
      const lvName = (grp && grp.name) || 'HSK';
      document.title = `Hán ngữ · ${lvName}`;
      const brand = document.querySelector('header a[href="#today"]');
      if (brand) brand.innerHTML = `Hán ngữ <span class="text-primary">${lvName}</span>`;
      document.querySelectorAll('nav a[data-view="kanji"]').forEach((a) => {
        const lbl = a.querySelector('.dock-label');
        if (lbl) lbl.textContent = lang.t('kanjiNav');
        else a.textContent = lang.t('kanjiNav');
      });
      document.querySelectorAll('nav a[data-view="learn"]').forEach((a) => {
        const lbl = a.querySelector('.dock-label');
        if (lbl) lbl.textContent = lang.t('navLearn');
        else a.textContent = lang.t('navLearn');
      });
      document.querySelectorAll('nav a[data-view="grammar"]').forEach((a) => {
        const lbl = a.querySelector('.dock-label');
        if (lbl) lbl.textContent = lang.t('navGrammar');
        else a.textContent = lang.t('navGrammar');
      });
      const kHead = document.querySelector('#v-kanji h1');
      if (kHead) kHead.textContent = lang.t('kanjiHeading');
      const kDesc = document.querySelector('#v-kanji #k-browse > p');
      if (kDesc) kDesc.textContent = lang.t('kanjiDesc');
      const rDesc = document.querySelector('#v-radicals > p');
      if (rDesc) rDesc.textContent = lang.t('radicalsDesc');
      const sDesc = document.querySelector('#v-stats .card p.text-sm.opacity-70');
      if (sDesc) sDesc.textContent = lang.t('statsChartDesc');
    } else {
      document.querySelectorAll('nav a[data-view="kanji"]').forEach((a) => {
        const lbl = a.querySelector('.dock-label');
        if (lbl) lbl.textContent = lang.t('kanjiNav');
        else a.textContent = lang.t('kanjiNav');
      });
      document.querySelectorAll('nav a[data-view="learn"]').forEach((a) => {
        const lbl = a.querySelector('.dock-label');
        if (lbl) lbl.textContent = lang.t('navLearn');
        else a.textContent = lang.t('navLearn');
      });
      document.querySelectorAll('nav a[data-view="grammar"]').forEach((a) => {
        const lbl = a.querySelector('.dock-label');
        if (lbl) lbl.textContent = lang.t('navGrammar');
        else a.textContent = lang.t('navGrammar');
      });
    }
    box.innerHTML = ['ja', 'zh'].map((code) => {
      const pkg = lang.PACKAGES[code];
      const active = code === current;
      return `<button type="button" class="btn btn-xs sm:btn-sm join-item ${active ? 'btn-primary' : 'btn-ghost'}"
        data-lang="${code}" aria-pressed="${active}" title="Chuyển sang ${pkg.label}">
        <span aria-hidden="true">${pkg.flag}</span><span class="hidden sm:inline">${pkg.shortLabel}</span>
      </button>`;
    }).join('');
  }

  function init() {
    const box = document.getElementById('lang-switch');
    if (!box || !lang) return;
    render();
    box.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lang]');
      if (!btn) return;
      const next = btn.dataset.lang;
      if (next === lang.getCode()) return;
      // Lưu tiến độ đang học dở trước khi tải lại trang.
      if (progress && progress.flush) progress.flush();
      lang.setCode(next);
      location.reload();
    });
  }

  Minna.ui.langSwitch = { init, render };
})(window.Minna);
