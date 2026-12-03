/** Nút đổi ngôn ngữ Nhật / Trung trên thanh trên cùng. */
(function (Minna) {
  'use strict';

  const { lang, progress } = Minna.core;

  function render() {
    const box = document.getElementById('lang-switch');
    if (!box || !lang) return;
    const current = lang.getCode();
    if (current === 'zh') {
      document.title = 'Học tiếng Trung HSK · HSK 1';
      const brand = document.querySelector('header a[href="#today"]');
      if (brand) brand.innerHTML = 'Hán ngữ <span class="text-primary">HSK 1</span>';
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
